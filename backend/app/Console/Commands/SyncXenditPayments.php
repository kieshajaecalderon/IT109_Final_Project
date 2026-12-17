<?php

namespace App\Console\Commands;

use App\Models\Payment;
use App\Services\PaymentSyncService;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;
use Throwable;

class SyncXenditPayments extends Command
{
    protected $signature = 'xendit:sync-payments';

    protected $description =
        'Automatically synchronize pending Xendit payments';

    public function handle(
        PaymentSyncService $syncService
    ): int {
        $processed = 0;
        $failed = 0;

        Payment::query()
            ->where('provider', 'xendit')
            ->where('status', 'pending')
            ->whereNotNull('xendit_session_id')
            ->chunkById(50, function ($payments) use (
                $syncService,
                &$processed,
                &$failed
            ) {
                foreach ($payments as $payment) {
                    try {
                        $updated = $syncService->sync($payment);

                        $processed++;

                        $this->line(
                            'Payment #' . $payment->id .
                            ': ' . $updated->status
                        );

                    } catch (Throwable $e) {
                        $failed++;

                        Log::error(
                            'Automatic Xendit synchronization failed.',
                            [
                                'payment_id' => $payment->id,
                                'order_id' => $payment->order_id,
                                'exception' => get_class($e),
                                'message' => $e->getMessage(),
                            ]
                        );

                        $this->error(
                            'Unable to synchronize payment #' .
                            $payment->id
                        );
                    }
                }
            });

        $this->info(
            'Xendit synchronization finished. ' .
            'Checked: ' . $processed .
            ' | Failed: ' . $failed
        );

        return $failed > 0
            ? self::FAILURE
            : self::SUCCESS;
    }
}
