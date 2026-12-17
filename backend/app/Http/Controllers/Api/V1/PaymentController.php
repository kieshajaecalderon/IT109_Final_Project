<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use App\Services\PaymentSyncService;
use App\Services\PaymentCancellationService;
use Illuminate\Http\Request;

class PaymentController extends Controller
{
    /**
     * Retrieve a payment belonging to the authenticated customer.
     */
    private function owned(
        Request $request,
        int $orderId
    ): Payment {
        return Payment::whereHas(
            'order',
            function ($query) use ($request) {
                $query->where(
                    'user_id',
                    $request->user()->id
                );
            }
        )
        ->where('order_id', $orderId)
        ->firstOrFail();
    }

    /**
     * Synchronize payment status directly with Xendit.
     */
    public function sync(
        Request $request,
        int $orderId,
        PaymentSyncService $syncService
    ) {
        $payment = $this->owned(
            $request,
            $orderId
        );

        abort_unless(
            $payment->xendit_session_id,
            404,
            'Payment session not found.'
        );

        $payment = $syncService->sync($payment);

        return response()->json([
            'message' => 'Payment synchronization completed.',
            'data' => $payment->makeHidden([
                'provider_response',
            ]),
        ]);
    }

    /**
     * Cancel an unpaid Xendit payment session.
     */
    public function cancel(
        Request $request,
        int $orderId,
        PaymentCancellationService $cancellation
    ) {
        $payment = $this->owned(
            $request,
            $orderId
        );

        $payment = $cancellation->cancel(
            $payment,
            (int) $request->user()->id
        );

        return response()->json([
            'message' => 'Payment session closed.',
            'data' => $payment->makeHidden([
                'provider_response',
            ]),
        ]);
    }
}
