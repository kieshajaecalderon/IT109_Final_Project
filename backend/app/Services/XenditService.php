<?php

namespace App\Services;

use Illuminate\Http\Client\PendingRequest;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use RuntimeException;

class XenditService
{
    private function client(): PendingRequest
    {
        $key = config('services.xendit.secret_key');

        if (!$key) {
            throw new RuntimeException(
                'XENDIT_SECRET_KEY is not configured.'
            );
        }

        return Http::withBasicAuth($key, '')
            ->acceptJson()
            ->asJson()
            ->connectTimeout(10)
            ->timeout(25)
            ->baseUrl(
                rtrim(
                    config(
                        'services.xendit.base_url',
                        'https://api.xendit.co'
                    ),
                    '/'
                )
            );
    }

    private function handleResponse(
        Response $response,
        string $operation
    ): array {
        if (!$response->successful()) {

            Log::error('Xendit API request failed.', [
                'operation' => $operation,
                'http_status' => $response->status(),
                'error_code' => $response->json('error_code'),
                'message' => $response->json('message'),
                'errors' => $response->json('errors'),
                'response_body' => $response->body(),
            ]);

            throw new RuntimeException(
                'Xendit ' . $operation .
                ' failed. HTTP status: ' .
                $response->status()
            );
        }

        $data = $response->json();

        if (!is_array($data)) {
            throw new RuntimeException(
                'Xendit returned an invalid response.'
            );
        }

        return $data;
    }

    public function createPaymentSession(
        array $payload
    ): array {
        $response = $this->client()->post(
            '/sessions',
            $payload
        );

        return $this->handleResponse(
            $response,
            'session creation'
        );
    }

    public function getPaymentSession(
        string $sessionId
    ): array {
        $response = $this->client()->get(
            '/sessions/' . rawurlencode($sessionId)
        );

        return $this->handleResponse(
            $response,
            'session verification'
        );
    }

    public function cancelPaymentSession(
        string $sessionId
    ): array {
        $response = $this->client()->post(
            '/sessions/' .
            rawurlencode($sessionId) .
            '/cancel'
        );

        return $this->handleResponse(
            $response,
            'session cancellation'
        );
    }

    public function verifyWebhookToken(
        ?string $provided
    ): bool {
        $expected = (string) config(
            'services.xendit.callback_token'
        );

        return $provided !== null
            && $expected !== ''
            && hash_equals($expected, $provided);
    }
}
