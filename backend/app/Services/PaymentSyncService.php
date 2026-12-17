<?php

namespace App\Services;

use App\Models\Payment;
use App\Models\Order;
use App\Models\DeliveryJob;
use App\Models\OrderStatusHistory;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use RuntimeException;
use Throwable;

class PaymentSyncService
{
    public function __construct(
        private XenditService $xendit,
        private NotificationService $notifications
    ) {}

    public function sync(Payment $payment): Payment
    {
        $payment->refresh();

        if (
            $payment->status !== 'pending' ||
            !$payment->xendit_session_id
        ) {
            return $payment;
        }

        $remote = $this->xendit->getPaymentSession(
            $payment->xendit_session_id
        );

        return $this->applyRemoteStatus(
            $payment,
            $remote
        );
    }

    public function applyRemoteStatus(
        Payment $payment,
        array $remote,
        ?int $changedBy = null
    ): Payment {
        $status = strtoupper(
            $remote['status'] ?? ''
        );

        $statusMap = [
            'COMPLETED' => 'completed',
            'EXPIRED' => 'expired',
            'CANCELED' => 'cancelled',
            'CANCELLED' => 'cancelled',
        ];

        if (!isset($statusMap[$status])) {
            return $payment->fresh();
        }

        $localStatus = $statusMap[$status];

        // Verify the remote session ID.
        $remoteSessionId =
            $remote['payment_session_id']
            ?? $remote['id']
            ?? null;

        if (
            (string) $remoteSessionId !==
            (string) $payment->xendit_session_id
        ) {
            throw new RuntimeException(
                'Xendit session ID mismatch.'
            );
        }

        // Convert pesos to centavos.
        if (!is_numeric($remote['amount'] ?? null)) {
            throw new RuntimeException(
                'Invalid Xendit payment amount.'
            );
        }

        $remoteAmountCentavos = (int) round(
            ((float) $remote['amount']) * 100
        );

        if (
            $remoteAmountCentavos !==
            (int) $payment->amount_centavos
        ) {
            throw new RuntimeException(
                'Xendit amount mismatch.'
            );
        }

        if (
            strtoupper($remote['currency'] ?? '') !== 'PHP'
        ) {
            throw new RuntimeException(
                'Xendit currency mismatch.'
            );
        }

        if (
            (string) ($remote['reference_id'] ?? '') !==
            (string) $payment->order_id
        ) {
            throw new RuntimeException(
                'Xendit order reference mismatch.'
            );
        }

        $applied = DB::transaction(function () use (
            $payment,
            $remote,
            $localStatus,
            $changedBy
        ) {
            $lockedPayment = Payment::lockForUpdate()
                ->findOrFail($payment->id);

            if ($lockedPayment->status !== 'pending') {
                return false;
            }

            $order = Order::lockForUpdate()
                ->findOrFail($lockedPayment->order_id);

            if ($order->status->value !== 'pending_payment') {
                throw new RuntimeException(
                    'Payment and order statuses are inconsistent.'
                );
            }

            if ($localStatus === 'completed') {

                $lockedPayment->update([
                    'status' => 'completed',

                    'provider_payment_id' =>
                        $remote['payment_id'] ?? null,

                    'xendit_payment_id' =>
                        $remote['payment_id'] ?? null,

                    'provider_response' => $remote,

                    'paid_at' => now(),
                ]);

                $order->update([
                    'status' => 'paid',
                ]);

                OrderStatusHistory::create([
                    'order_id' => $order->id,
                    'changed_by' => null,
                    'status' => 'paid',
                    'remarks' =>
                        'Payment verified directly with Xendit.',
                ]);

                DeliveryJob::firstOrCreate(
                    ['order_id' => $order->id],
                    ['status' => 'pending']
                );

            } else {

                $lockedPayment->update([
                    'status' => $localStatus,
                    'provider_response' => $remote,
                ]);

                $order->update([
                    'status' => 'cancelled',
                ]);

                OrderStatusHistory::create([
                    'order_id' => $order->id,
                    'changed_by' => $changedBy,
                    'status' => 'cancelled',
                    'remarks' =>
                        $localStatus === 'expired'
                            ? 'Xendit payment session expired.'
                            : 'Xendit payment session cancelled.',
                ]);
            }

            return true;
        });

        // Send notification only after successful commit.
        if ($applied && $localStatus === 'completed') {
            try {
                $order = $payment->order()
                    ->with('user')
                    ->firstOrFail();

                if ($order->user && $order->user->email) {
                    $this->notifications->sendOrderUpdate(
                        $order->user->email,
                        'Canteen Hub: Payment confirmed',
                        'Your order ' . $order->order_number .
                        ' has been paid and sent to the canteen.'
                    );
                }

            } catch (Throwable $e) {
                Log::warning(
                    'Payment notification failed.',
                    [
                        'order_id' => $payment->order_id,
                        'exception' => get_class($e),
                    ]
                );
            }
        }

        if ($applied) {
            Log::info('Xendit payment synchronized.', [
                'payment_id' => $payment->id,
                'order_id' => $payment->order_id,
                'status' => $localStatus,
            ]);
        }

        return $payment->fresh();
    }
}
