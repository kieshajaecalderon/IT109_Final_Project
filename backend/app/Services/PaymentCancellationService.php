<?php

namespace App\Services;

use App\Models\Payment;
use Throwable;

class PaymentCancellationService
{
    public function __construct(
        private XenditService $xendit,
        private PaymentSyncService $syncService
    ) {}

    public function cancel(
        Payment $payment,
        int $userId
    ): Payment {
        $payment->refresh();

        abort_unless(
            $payment->order()
                ->where('user_id', $userId)
                ->exists(),
            403,
            'You are not authorized to cancel this payment.'
        );

        // Allow repeated cancellation requests safely.
        if (
            in_array(
                $payment->status,
                ['cancelled', 'expired'],
                true
            )
        ) {
            return $payment;
        }

        abort_unless(
            $payment->status === 'pending',
            422,
            'Only pending payments can be cancelled.'
        );

        abort_unless(
            $payment->xendit_session_id,
            409,
            'Payment session is not yet available.'
        );

        $remote = $this->xendit->getPaymentSession(
            $payment->xendit_session_id
        );

        $status = strtoupper(
            $remote['status'] ?? ''
        );

        if ($status === 'COMPLETED') {

            $this->syncService->applyRemoteStatus(
                $payment,
                $remote
            );

            abort(
                409,
                'Payment has already been completed.'
            );
        }

        if (
            in_array(
                $status,
                ['EXPIRED', 'CANCELED', 'CANCELLED'],
                true
            )
        ) {
            return $this->syncService->applyRemoteStatus(
                $payment,
                $remote,
                $userId
            );
        }

        // Request cancellation from Xendit.
        try {
            $this->xendit->cancelPaymentSession(
                $payment->xendit_session_id
            );

        } catch (Throwable $e) {
            report($e);
        }

        // Verify the actual remote status.
        $remote = $this->xendit->getPaymentSession(
            $payment->xendit_session_id
        );

        $status = strtoupper(
            $remote['status'] ?? ''
        );

        if ($status === 'COMPLETED') {

            $this->syncService->applyRemoteStatus(
                $payment,
                $remote
            );

            abort(
                409,
                'Payment has already been completed.'
            );
        }

        abort_unless(
            in_array(
                $status,
                ['EXPIRED', 'CANCELED', 'CANCELLED'],
                true
            ),
            409,
            'Xendit has not confirmed payment cancellation.'
        );

        $payment = $this->syncService->applyRemoteStatus(
            $payment,
            $remote,
            $userId
        );

        abort_unless(
            in_array(
                $payment->status,
                ['cancelled', 'expired'],
                true
            ),
            409,
            'Payment status has already changed.'
        );

        return $payment;
    }
}
