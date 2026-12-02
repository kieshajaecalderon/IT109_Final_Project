<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class PsgcController extends Controller
{
    private const BASE_URL = 'https://psgc.cloud/api/v2';

    /**
     * Get all Philippine regions.
     */
    public function regions(): JsonResponse
    {
        return $this->fetchLocations(
            'regions',
            'psgc_regions'
        );
    }

    /**
     * Get provinces belonging to a region.
     */
    public function provinces(string $regionCode): JsonResponse
    {
        return $this->fetchLocations(
            "regions/{$regionCode}/provinces",
            "psgc_provinces_{$regionCode}"
        );
    }

    /**
     * Get cities and municipalities belonging to a province.
     */
    public function cities(string $provinceCode): JsonResponse
    {
        return $this->fetchLocations(
            "provinces/{$provinceCode}/cities-municipalities",
            "psgc_cities_{$provinceCode}"
        );
    }

    /**
     * Get barangays belonging to a city or municipality.
     */
    public function barangays(string $cityCode): JsonResponse
    {
        return $this->fetchLocations(
            "cities-municipalities/{$cityCode}/barangays",
            "psgc_barangays_{$cityCode}"
        );
    }

    /**
     * Fetch geographic data and cache successful responses.
     */
    private function fetchLocations(
        string $endpoint,
        string $cacheKey
    ): JsonResponse {
        try {
            $data = Cache::remember(
                $cacheKey,
                now()->addDays(7),
                function () use ($endpoint) {
                    $response = Http::acceptJson()
                        ->timeout(15)
                        ->retry(2, 500)
                        ->get(self::BASE_URL . '/' . $endpoint);

                    $response->throw();

                    return $response->json('data');
                }
            );

            return response()->json([
                'message' => 'Geographic data retrieved successfully.',
                'data' => $data,
            ]);
        } catch (\Throwable $exception) {
            Log::error('PSGC API request failed.', [
                'endpoint' => $endpoint,
                'error' => $exception->getMessage(),
            ]);

            return response()->json([
                'message' => 'Unable to retrieve geographic data. Please try again later.',
            ], 502);
        }
    }
}
