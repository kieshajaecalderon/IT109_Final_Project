<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderStatusHistory;
use App\Models\DeliveryJob;
use App\Services\PaymentCancellationService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class OrderController extends Controller
{
    /**
     * Retrieve orders according to the authenticated user's role.
     */
    public function index(Request $request)
    {
        $user = $request->user();

        $query = Order::with([
            'items',
            'canteen',
            'payment',
            'address',
        ])->latest();

        if ($user->hasRole('admin')) {

            // Administrators can access all orders.

        } elseif ($user->hasRole('vendor')) {

            $canteenIds = $user->canteenMemberships()
                ->where('is_active', true)
                ->pluck('canteen_id');

            $query->whereIn(
                'canteen_id',
                $canteenIds
            );

        } else {

            $query->where(
                'user_id',
                $user->id
            );
        }

        return response()->json([
            'data' => $query->paginate(20),
        ]);
    }

    /**
     * Retrieve a specific order.
     */
    public function show(
        Request $request,
        int $id
    ) {
        $order = Order::with([
            'items',
            'canteen',
            'payment',
            'address',
            'deliveryJob',
        ])->findOrFail($id);

        $user = $request->user();

        $allowed =
            $user->hasRole('admin') ||

            (int) $order->user_id === (int) $user->id ||

            (
                $user->hasRole('vendor') &&
                $user->canteenMemberships()
                    ->where('canteen_id', $order->canteen_id)
                    ->where('is_active', true)
                    ->exists()
            ) ||

            (
                $user->hasRole('runner') &&
                $order->deliveryJob?->runner_id !== null &&
                (int) $order->deliveryJob->runner_id ===
                    (int) $user->id
            );

        abort_unless(
            $allowed,
            403,
            'You are not authorized to access this order.'
        );

        return response()->json([
            'data' => $order,
        ]);
    }

    /**
     * Cancel an order that is awaiting payment.
     */
    public function cancel(
        Request $request,
        int $id,
        PaymentCancellationService $cancellation
    ) {
        $order = Order::where(
            'user_id',
            $request->user()->id
        )
        ->with('payment')
        ->findOrFail($id);

        abort_unless(
            $order->payment,
            422,
            'No payment record found for this order.'
        );

        $cancellation->cancel(
            $order->payment,
            (int) $request->user()->id
        );

        return response()->json([
            'message' => 'Order cancelled.',
            'data' => $order->fresh(['payment']),
        ]);
    }

    /**
     * Update the food preparation status.
     */
    public function updateStatus(
        Request $request,
        int $id
    ) {
        $data = $request->validate([
            'status' => [
                'required',
                'in:preparing,ready_for_pickup',
            ],
        ]);

        $order = Order::with('canteen')
            ->findOrFail($id);

        $user = $request->user();

        $authorized =
            $user->hasRole('admin') ||

            (
                $user->hasRole('vendor') &&
                $user->canteenMemberships()
                    ->where('canteen_id', $order->canteen_id)
                    ->where('is_active', true)
                    ->whereIn('position', [
                        'owner',
                        'manager',
                    ])
                    ->exists()
            );

        abort_unless(
            $authorized,
            403,
            'You are not authorized to update this order.'
        );

        $updatedOrder = DB::transaction(
            function () use ($order, $data, $user) {

                $lockedOrder = Order::lockForUpdate()
                    ->findOrFail($order->id);

                $currentStatus = $lockedOrder->status->value;

                $allowedTransitions = [
                    'paid' => 'preparing',
                    'preparing' => 'ready_for_pickup',
                ];

                abort_unless(
                    ($allowedTransitions[$currentStatus] ?? null)
                        === $data['status'],
                    422,
                    'Invalid order status transition.'
                );

                $lockedOrder->update([
                    'status' => $data['status'],
                ]);

                OrderStatusHistory::create([
                    'order_id' => $lockedOrder->id,
                    'changed_by' => $user->id,
                    'status' => $data['status'],
                    'remarks' =>
                        'Status changed from ' . $currentStatus,
                ]);

                if ($data['status'] === 'ready_for_pickup') {

                    DeliveryJob::firstOrCreate(
                        ['order_id' => $lockedOrder->id],
                        ['status' => 'pending']
                    );
                }

                return $lockedOrder->fresh();
            }
        );

        return response()->json([
            'message' => 'Order status updated.',
            'data' => $updatedOrder,
        ]);
    }
}
