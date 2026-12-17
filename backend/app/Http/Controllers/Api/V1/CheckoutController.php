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

        // Prevent simultaneous checkout requests.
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

        abort_if(
            $cart->items->isEmpty(),
            422,
            'Your cart is empty.'
        );

        $address = Address::where(
            'user_id',
            $user->id
        )->findOrFail($data['address_id']);

        // Block another checkout while an unresolved
        // payment exists for this customer and canteen.
        $existingOrder = Order::where(
            'user_id',
            $user->id
        )
        ->where('canteen_id', $cart->canteen_id)
        ->where('status', 'pending_payment')
        ->whereHas('payment', function ($query) {
            $query->where('status', 'pending');
        })
        ->with('payment')
        ->latest()
        ->first();

        if ($existingOrder) {
            return response()->json([
                'message' =>
                    'You already have an order awaiting payment.',
                'data' => [
                    'order' => $existingOrder,
                    'checkout_url' =>
                        $existingOrder->payment?->checkout_url,
                ],
            ], 409);
        }

        foreach ($cart->items as $line) {
            abort_if(
                !$line->menuItem ||
                !$line->menuItem->is_available ||
                (int) $line->quantity < 1,
                422,
                'A cart item is no longer available.'
            );
        }

        // Internal monetary values are in centavos.
        $subtotal = $cart->items->sum(
            fn ($line) =>
                $line->quantity *
                $line->menuItem->price_centavos
        );

        // Delivery fee controlled by the backend.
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

                $price =
                    $line->menuItem->price_centavos;

                OrderItem::create([
                    'order_id' => $order->id,

                    'menu_item_id' =>
                        $line->menu_item_id,

                    'item_name' =>
                        $line->menuItem->name,

                    'quantity' =>
                        $line->quantity,

                    'unit_price_centavos' =>
                        $price,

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

        try {
            // Convert item prices to pesos for Xendit.
            $items = $order->items->map(
                function ($item) {
                    return [
                        'reference_id' =>
                            (string) $item->menu_item_id,

                        'name' => $item->item_name,

                        'type' => 'PHYSICAL_PRODUCT',

                        'category' => 'FOOD',

                        'net_unit_amount' => round(
                            $item->unit_price_centavos / 100,
                            2
                        ),

                        'quantity' => $item->quantity,
                    ];
                }
            )->values()->all();

            $session = $xendit->createPaymentSession([
                'reference_id' => (string) $order->id,

                'session_type' => 'PAY',

                'mode' => 'PAYMENT_LINK',

                'amount' => round($total / 100, 2),

                'currency' => 'PHP',

                'country' => 'PH',

                'locale' => 'en',

                'description' =>
                    'Canteen Hub order ' .
                    $order->order_number,

                'customer' => [
                    'reference_id' =>
                        'customer-' .
                        $user->id .
                        '-' .
                        $order->id,

                    'type' => 'INDIVIDUAL',

                    'email' => $user->email,

                    'individual_detail' => [
                        'given_names' =>
                            mb_substr($user->name, 0, 80),

                        'surname' => 'Customer',
                    ],
                ],

                'items' => $items,
            ]);

            $sessionId =
                $session['payment_session_id'] ?? null;

            $checkoutUrl =
                $session['payment_link_url']
                ?? $session['checkout_url']
                ?? null;

            // Preserve the session ID immediately when available.
            if ($sessionId) {
                $order->payment->update([
                    'xendit_session_id' => $sessionId,
                    'provider_response' => $session,
                ]);
            }

            if (!$sessionId || !$checkoutUrl) {
                throw new RuntimeException(
                    'Xendit returned incomplete session information.'
                );
            }

            DB::transaction(function () use (
                $order,
                $cart,
                $session,
                $checkoutUrl
            ) {
                $order->payment->update([
                    'checkout_url' => $checkoutUrl,

                    'expires_at' =>
                        isset($session['expires_at'])
                            ? Carbon::parse(
                                $session['expires_at']
                            )
                            : null,

                    'provider_response' => $session,
                ]);

                // Remove only unchanged cart lines
                // included in this checkout.
                foreach ($cart->items as $line) {
                    $cart->items()
                        ->where('id', $line->id)
                        ->where('quantity', $line->quantity)
                        ->where(
                            'menu_item_id',
                            $line->menu_item_id
                        )
                        ->delete();
                }
            });

            return response()->json([
                'message' =>
                    'Checkout session created. Complete payment on Xendit.',

                'data' => [
                    'order' => $order->fresh([
                        'items',
                        'payment',
                    ]),

                    'checkout_url' => $checkoutUrl,
                ],
            ], 201);

        } catch (Throwable $e) {

            report($e);

            // Preserve the local records because Xendit
            // may have created a remote session even if
            // the HTTP request or local update failed.
            Log::error('Checkout session creation failed.', [
                'order_id' => $order->id,
                'user_id' => $user->id,
                'exception' => get_class($e),
            ]);

            return response()->json([
                'message' =>
                    'Unable to confirm checkout creation. Check your existing order before retrying.',

                'data' => [
                    'order_id' => $order->id,
                    'order_number' => $order->order_number,
                ],
            ], 502);
        }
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
