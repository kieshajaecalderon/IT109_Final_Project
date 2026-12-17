<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use App\Models\WebhookEvent;
use App\Services\XenditService;
use App\Services\PaymentSyncService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Throwable;

class XenditWebhookController extends Controller
{
    public function __invoke(
        Request $request,
        XenditService $xendit,
        PaymentSyncService $syncService
    ) {
        // Verify callback token.
        abort_unless(
            $xendit->verifyWebhookToken(
                $request->header('x-callback-token')
            ),
            401,
            'Invalid Xendit callback token.'
        );

        $payload = $request->validate([
            'event' => ['required', 'string'],
            'data' => ['required', 'array'],
        ]);

        $eventType = $payload['event'];

        $supportedEvents = [
            'payment_session.completed',
            'payment_session.expired',
        ];

        if (!in_array(
            $eventType,
            $supportedEvents,
            true
        )) {
            return response()->json([
                'received' => true,
                'ignored' => true,
            ]);
        }

        $sessionId =
            $payload['data']['payment_session_id']
            ?? $payload['data']['id']
            ?? null;

        abort_unless(
            is_string($sessionId) && $sessionId !== '',
            422,
            'Missing or invalid payment session ID.'
        );

        $payment = Payment::where(
            'xendit_session_id',
            $sessionId
        )->where(
            'provider',
            'xendit'
        )->first();

        if (!$payment) {

            Log::warning(
                'Xendit webhook payment not found.',
                [
                    'session_id' => $sessionId,
                    'event' => $eventType,
                ]
            );

            return response()->json([
                'received' => true,
                'message' => 'Corresponding payment not found.',
            ], 404);
        }

        $eventId = $eventType . ':' . $sessionId;

        $event = WebhookEvent::firstOrCreate(
            ['event_id' => $eventId],
            [
                'provider' => 'xendit',
                'event_type' => $eventType,
                'payload' => $payload,
                'is_processed' => false,
            ]
        );

        if ($event->is_processed) {
            return response()->json([
                'received' => true,
                'duplicate' => true,
            ]);
        }

        try {
            // Retrieve trusted payment information.
            $remote = $xendit->getPaymentSession(
                $sessionId
            );

            $expectedStatus =
                $eventType === 'payment_session.completed'
                    ? 'COMPLETED'
                    : 'EXPIRED';

            if (
                strtoupper($remote['status'] ?? '') !==
                $expectedStatus
            ) {
                throw new \RuntimeException(
                    'Xendit payment status mismatch.'
                );
            }

            // Reuse centralized payment processing.
            $payment = $syncService->applyRemoteStatus(
                $payment,
                $remote
            );

            $expectedLocalStatus =
                $expectedStatus === 'COMPLETED'
                    ? 'completed'
                    : 'expired';

            if ($payment->status !== $expectedLocalStatus) {
                throw new \RuntimeException(
                    'Local payment status mismatch.'
                );
            }

            $event->update([
                'is_processed' => true,
                'processed_at' => now(),
                'processing_error' => null,
            ]);

            Log::info('Xendit webhook processed.', [
                'event' => $eventType,
                'session_id' => $sessionId,
                'payment_status' => $payment->status,
            ]);

            return response()->json([
                'received' => true,
                'processed' => true,
            ]);

        } catch (Throwable $e) {

            WebhookEvent::whereKey($event->id)
                ->where('is_processed', false)
                ->update([
                    'processing_error' =>
                        'Payment verification or synchronization failed.',
                ]);

            report($e);

            return response()->json([
                'received' => true,
                'processed' => false,
                'message' => 'Webhook processing failed.',
            ], 500);
        }
    }
}
