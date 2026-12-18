<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Address;
use App\Models\Cart;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Payment;
use App\Models\OrderStatusHistory;
use App\Services\XenditService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Illuminate\Support\Carbon;
use RuntimeException;
use Throwable;

class CheckoutController extends Controller
{
    public function store(
        Request $request,
        XenditService $xendit
    ) {
        $data = $request->validate([
            'cart_id' => [
                'required',
                'integer',
                'exists:carts,id',
            ],
            'address_id' => [
                'required',
                'integer',
                'exists:address,id',
            ],
            'notes' => [
                'nullable',
                'string',
                'max:1000',
            ],
        ]);

        $user = $request->user();

        $lock = Cache::lock(
            'checkout:' . $user->id . ':' . $data['cart_id'],
            120
        );

        if (!$lock->get()) {
            return response()->json([
                'message' => 'Checkout is already being processed.',
            ], 409);
        }

        try {
            return $this->processCheckout(
                $data,
                $user,
                $xendit
            );
        } finally {
            $lock->release();
        }
    }

    private function processCheckout(
        array $data,
        $user,
        XenditService $xendit
    ) {
        $cart = Cart::with([
            'items.menuItem',
            'canteen',
        ])
            ->where('user_id', $user->id)
            ->findOrFail($data['cart_id']);

        /*
         * IMPORTANT:
         * Check for an existing pending order BEFORE
         * checking whether the cart is empty.
         *
         * This allows recovery when an order was already
         * created but its Xendit session was not.
         */
        $order = Order::where('user_id', $user->id)
            ->where('canteen_id', $cart->canteen_id)
            ->where('status', 'pending_payment')
            ->whereHas('payment', function ($query) {
                $query->where('status', 'pending');
            })
            ->with([
                'payment',
                'items',
            ])
            ->latest()
            ->first();

        $isExistingOrder = $order !== null;

        /*
         * RECOVER EXISTING ORDER
         */
        if ($isExistingOrder) {
            if (!$order->payment) {
                return response()->json([
                    'message' => 'The existing order has no payment record. Please contact support.',
                    'data' => [
                        'order_id' => $order->id,
                        'order_number' => $order->order_number,
                    ],
                ], 409);
            }

            $payment = $order->payment;

            /*
             * If a checkout URL was already saved,
             * reuse it. Never create another session.
             */
            if ($payment->xendit_session_id && $payment->checkout_url) {
                return response()->json([
                    'message' => 'Existing checkout session recovered.',
                    'data' => [
                        'order' => $order,
                        'checkout_url' => $payment->checkout_url,
                    ],
                ], 200);
            }

            /*
             * If the session ID exists but its URL was
             * not saved, retrieve the existing session.
             */
            if ($payment->xendit_session_id) {
                try {
                    $session = $xendit->getPaymentSession(
                        $payment->xendit_session_id
                    );

                    $checkoutUrl =
                        $session['payment_link_url']
                        ?? $session['checkout_url']
                        ?? null;

                    if (!$checkoutUrl) {
                        return response()->json([
                            'message' => 'The existing Xendit session has no checkout URL. No new session was created.',
                            'data' => [
                                'order_id' => $order->id,
                                'order_number' => $order->order_number,
                            ],
                        ], 409);
                    }

                    $payment->update([
                        'checkout_url' => $checkoutUrl,
                        'expires_at' => isset($session['expires_at'])
                            ? Carbon::parse($session['expires_at'])
                            : null,
                        'provider_response' => [
                            'session_creation_state' => 'created',
                            'xendit_response' => $session,
                        ],
                    ]);

                    return response()->json([
                        'message' => 'Existing checkout session recovered.',
                        'data' => [
                            'order' => $order->fresh([
                                'items',
                                'payment',
                            ]),
                            'checkout_url' => $checkoutUrl,
                        ],
                    ], 200);

                } catch (Throwable $e) {
                    Log::error('Existing Xendit session retrieval failed.', [
                        'order_id' => $order->id,
                        'exception' => get_class($e),
                        'message' => $e->getMessage(),
                    ]);

                    return response()->json([
                        'message' => 'Unable to retrieve the existing Xendit session. No new session was created.',
                        'data' => [
                            'order_id' => $order->id,
                            'order_number' => $order->order_number,
                        ],
                    ], 502);
                }
            }

            /*
             * A previous request may have reached Xendit
             * even if our application did not receive its
             * response.
             *
             * Only retry automatically if the previous
             * attempt was definitely rejected with 4xx.
             */
            $providerResponse = $payment->provider_response ?? [];

            $creationState =
                $providerResponse['session_creation_state'] ?? null;

            if (
                $creationState === 'started'
                || (
                    $providerResponse !== []
                    && $creationState !== 'rejected'
                )
            ) {
                return response()->json([
                    'message' => 'A previous Xendit session request has an uncertain result. No duplicate session was created. Please check the payment status.',
                    'data' => [
                        'order_id' => $order->id,
                        'order_number' => $order->order_number,
                    ],
                ], 409);
            }
        }

        /*
         * CREATE A NEW ORDER ONLY WHEN NO PENDING
         * ORDER EXISTS.
         */
        if (!$isExistingOrder) {
            abort_if(
                $cart->items->isEmpty(),
                422,
                'Your cart is empty.'
            );

            $address = Address::where(
                'user_id',
                $user->id
            )->findOrFail($data['address_id']);

            foreach ($cart->items as $line) {
                abort_if(
                    !$line->menuItem
                    || !$line->menuItem->is_available
                    || (int) $line->quantity < 1,
                    422,
                    'A cart item is no longer available.'
                );
            }

            $subtotal = $cart->items->sum(
                fn ($line) =>
                    $line->quantity
                    * $line->menuItem->price_centavos
            );

            // Agreed delivery fee: PHP 10.00.
            $fee = 1000;

            $total = $subtotal + $fee;

            $order = DB::transaction(function () use (
                $cart,
                $address,
                $user,
                $subtotal,
                $fee,
                $total,
                $data
            ) {
                $order = Order::create([
                    'user_id' => $user->id,
                    'canteen_id' => $cart->canteen_id,
                    'address_id' => $address->id,
                    'order_number' =>
                        'CH-' . strtoupper(Str::random(10)),
                    'status' => 'pending_payment',
                    'subtotal_centavos' => $subtotal,
                    'delivery_fee_centavos' => $fee,
                    'total_centavos' => $total,
                    'notes' => $data['notes'] ?? null,
                ]);

                foreach ($cart->items as $line) {
                    $price = $line->menuItem->price_centavos;

                    OrderItem::create([
                        'order_id' => $order->id,
                        'menu_item_id' => $line->menu_item_id,
                        'item_name' => $line->menuItem->name,
                        'quantity' => $line->quantity,
                        'unit_price_centavos' => $price,
                        'subtotal_centavos' =>
                            $price * $line->quantity,
                    ]);
                }

                Payment::create([
                    'order_id' => $order->id,
                    'provider' => 'xendit',
                    'amount_centavos' => $total,
                    'currency' => 'PHP',
                    'status' => 'pending',
                ]);

                OrderStatusHistory::create([
                    'order_id' => $order->id,
                    'changed_by' => $user->id,
                    'status' => 'pending_payment',
                    'remarks' =>
                        'Order created and awaiting payment.',
                ]);

                return $order->load([
                    'items',
                    'payment',
                ]);
            });
        }

        /*
         * BUILD THE XENDIT REQUEST FROM THE SAVED ORDER.
         * Do not recalculate existing order amounts from
         * the current cart.
         */
        $order->loadMissing([
            'items',
            'payment',
        ]);

        $items = $order->items->map(function ($item) {
            return [
                'reference_id' => (string) $item->menu_item_id,
                'name' => $item->item_name,
                'type' => 'PHYSICAL_PRODUCT',
                'category' => 'FOOD',
                'net_unit_amount' => round(
                    $item->unit_price_centavos / 100,
                    2
                ),
                'quantity' => $item->quantity,
            ];
        })->values()->all();

        if ((int) $order->delivery_fee_centavos > 0) {
            $items[] = [
                'reference_id' => 'delivery-fee',
                'name' => 'Delivery Fee',
                'type' => 'FEE',
                'category' => 'DELIVERY',
                'net_unit_amount' => round(
                    $order->delivery_fee_centavos / 100,
                    2
                ),
                'quantity' => 1,
            ];
        }

        $frontendUrl = rtrim(
            config(
                'services.xendit.frontend_url',
                'https://canteenhub-eta.vercel.app'
            ),
            '/'
        );

        $payload = [
            'reference_id' => (string) $order->id,
            'session_type' => 'PAY',
            'mode' => 'PAYMENT_LINK',
            'amount' => round(
                $order->total_centavos / 100,
                2
            ),
            'currency' => 'PHP',
            'country' => 'PH',
            'locale' => 'en',
            'description' =>
                'Canteen Hub order ' . $order->order_number,
            'customer' => [
                'reference_id' => 'CH-CUST-' . $user->id . '-' . (string) \Illuminate\Support\Str::uuid(),
                'type' => 'INDIVIDUAL',
                'email' => $user->email,
                'individual_detail' => [
                    'given_names' => substr(
                        preg_replace(
                            '/[^A-Za-z0-9]/',
                            '',
                            (string) $user->name
                        ) ?: 'Customer',
                        0,
                        50
                    ),
                ],
            ],
            'items' => $items,
            'success_return_url' =>
                $frontendUrl . '/payment/status?result=success',
            'cancel_return_url' =>
                $frontendUrl . '/payment/status?result=cancelled',
        ];

        /*
         * SAVE THE ATTEMPT MARKER BEFORE CALLING XENDIT.
         * This prevents an automatic duplicate request
         * if the connection fails after Xendit receives it.
         */
        $order->payment->update([
            'provider_response' => [
                'session_creation_state' => 'started',
                'attempted_at' => now()->toIso8601String(),
            ],
        ]);

        try {
            $session = $xendit->createPaymentSession($payload);

        } catch (Throwable $e) {
            $message = $e->getMessage();

            preg_match(
                '/HTTP status:\s*(\d{3})/',
                $message,
                $matches
            );

            $httpStatus = isset($matches[1])
                ? (int) $matches[1]
                : null;

            /*
             * A definite 4xx response means Xendit rejected
             * the request. A timeout, network error, or 5xx
             * response is treated as uncertain.
             */
            $definitelyRejected =
                $httpStatus !== null
                && $httpStatus >= 400
                && $httpStatus < 500;

            $order->payment->update([
                'provider_response' => [
                    'session_creation_state' =>
                        $definitelyRejected ? 'rejected' : 'started',
                    'attempted_at' => now()->toIso8601String(),
                    'http_status' => $httpStatus,
                    'error' => $message,
                ],
            ]);

            Log::error('Checkout session creation failed.', [
                'order_id' => $order->id,
                'user_id' => $user->id,
                'http_status' => $httpStatus,
                'definitely_rejected' => $definitelyRejected,
                'exception' => get_class($e),
                'message' => $message,
            ]);

            return response()->json([
                'message' => $definitelyRejected
                    ? 'Xendit rejected the payment session request. The existing order has been preserved.'
                    : 'The payment session result is uncertain. No automatic retry was performed. Please check the existing order.',
                'data' => [
                    'order_id' => $order->id,
                    'order_number' => $order->order_number,
                ],
            ], 502);
        }

        $sessionId =
            $session['payment_session_id'] ?? null;

        $checkoutUrl =
            $session['payment_link_url']
            ?? $session['checkout_url']
            ?? null;

        /*
         * If Xendit returned a session ID, save it even
         * when the checkout URL is missing. This allows
         * recovery by retrieving that same session later.
         */
        if ($sessionId) {
            $order->payment->update([
                'xendit_session_id' => $sessionId,
                'provider_response' => [
                    'session_creation_state' => 'created',
                    'xendit_response' => $session,
                ],
            ]);
        }

        if (!$sessionId || !$checkoutUrl) {
            $order->payment->update([
                'provider_response' => [
                    'session_creation_state' => 'started',
                    'xendit_response' => $session,
                    'message' =>
                        'Xendit returned incomplete session information.',
                ],
            ]);

            Log::error('Xendit returned incomplete session information.', [
                'order_id' => $order->id,
                'has_session_id' => (bool) $sessionId,
                'has_checkout_url' => (bool) $checkoutUrl,
            ]);

            return response()->json([
                'message' => 'Xendit returned incomplete session information. The order has been preserved and no duplicate session will be created.',
                'data' => [
                    'order_id' => $order->id,
                    'order_number' => $order->order_number,
                ],
            ], 502);
        }

        /*
         * SAVE THE SESSION AND CLEAN UP THE CART ONLY
         * AFTER A COMPLETE SESSION RESPONSE.
         */
        DB::transaction(function () use (
            $order,
            $cart,
            $session,
            $sessionId,
            $checkoutUrl
        ) {
            $order->payment->update([
                'xendit_session_id' => $sessionId,
                'checkout_url' => $checkoutUrl,
                'expires_at' => isset($session['expires_at'])
                    ? Carbon::parse($session['expires_at'])
                    : null,
                'provider_response' => [
                    'session_creation_state' => 'created',
                    'xendit_response' => $session,
                ],
            ]);

            /*
             * Delete cart lines only if the cart still
             * exactly matches the saved order quantities.
             * If the customer changed the cart, preserve it.
             */
            $cart->load('items');

            $cartQuantities = $cart->items
                ->groupBy('menu_item_id')
                ->map(fn ($lines) => (int) $lines->sum('quantity'))
                ->all();

            $orderQuantities = $order->items
                ->groupBy('menu_item_id')
                ->map(fn ($lines) => (int) $lines->sum('quantity'))
                ->all();

            ksort($cartQuantities);
            ksort($orderQuantities);

            if ($cartQuantities === $orderQuantities) {
                $cart->items()->delete();
            }
        });

        return response()->json([
            'message' => $isExistingOrder
                ? 'Existing order payment session recovered.'
                : 'Checkout session created. Complete payment on Xendit.',
            'data' => [
                'order' => $order->fresh([
                    'items',
                    'payment',
                ]),
                'checkout_url' => $checkoutUrl,
            ],
        ], $isExistingOrder ? 200 : 201);
    }

    public function paymentStatus(
        Request $request,
        int $orderId
    ) {
        $order = Order::with('payment')
            ->where(
                'user_id',
                $request->user()->id
            )
            ->findOrFail($orderId);

        return response()->json([
            'data' => $order->payment,
        ]);
    }
}
