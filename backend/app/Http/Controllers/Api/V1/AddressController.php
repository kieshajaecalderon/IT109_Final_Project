<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Address;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class AddressController extends Controller
{
    /**
     * Get all addresses belonging to the authenticated user.
     */
    public function index(Request $request): JsonResponse
    {
        $addresses = $request->user()
            ->addresses()
            ->orderByDesc('is_default')
            ->latest()
            ->get();

        return response()->json([
            'message' => 'Addresses retrieved successfully.',
            'data' => $addresses,
        ]);
    }

    /**
     * Create a new address.
     */
    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'label' => ['nullable', 'string', 'max:255'],
            'recipient_name' => ['required', 'string', 'max:255'],
            'phone_number' => [
                'required',
                'string',
                'max:20',
                'regex:/^[0-9+\-\s()]+$/',
            ],
            'region_code' => ['required', 'string', 'max:20'],
            'province_code' => ['nullable', 'string', 'max:20'],
            'city_code' => ['required', 'string', 'max:20'],
            'barangay_code' => ['required', 'string', 'max:20'],
            'street_address' => ['nullable', 'string', 'max:255'],
            'postal_code' => ['nullable', 'string', 'max:10'],
            'is_default' => ['sometimes', 'boolean'],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed.',
                'errors' => $validator->errors(),
            ], 422);
        }

        $data = $validator->validated();
        $user = $request->user();

        // Validate geographic codes using PSGC.
        try {
            $psgcErrors = $this->validatePsgcCodes($data);
        } catch (\RuntimeException $exception) {
            return response()->json([
                'message' => $exception->getMessage(),
            ], 503);
        }

        if (!empty($psgcErrors)) {
            return response()->json([
                'message' => 'Invalid address location.',
                'errors' => $psgcErrors,
            ], 422);
        }

        // Persist the human-readable names alongside the PSGC codes.
        $data = array_merge($data, $this->resolvePsgcNames($data));

        $address = DB::transaction(function () use ($user, $data) {
            $hasAddresses = $user->addresses()->exists();

            $makeDefault = !$hasAddresses ||
                ($data['is_default'] ?? false);

            if ($makeDefault) {
                $user->addresses()->update([
                    'is_default' => false,
                ]);
            }

            $data['is_default'] = $makeDefault;

            return $user->addresses()->create($data);
        });

        return response()->json([
            'message' => 'Address created successfully.',
            'data' => $address,
        ], 201);
    }

    /**
     * Get a specific address.
     */
    public function show(Request $request, int $id): JsonResponse
    {
        $address = $request->user()
            ->addresses()
            ->find($id);

        if (!$address) {
            return response()->json([
                'message' => 'Address not found.',
            ], 404);
        }

        return response()->json([
            'message' => 'Address retrieved successfully.',
            'data' => $address,
        ]);
    }

    /**
     * Update an existing address.
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $address = $request->user()
            ->addresses()
            ->find($id);

        if (!$address) {
            return response()->json([
                'message' => 'Address not found.',
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'label' => ['sometimes', 'nullable', 'string', 'max:255'],
            'recipient_name' => ['sometimes', 'required', 'string', 'max:255'],
            'phone_number' => [
                'sometimes',
                'required',
                'string',
                'max:20',
                'regex:/^[0-9+\-\s()]+$/',
            ],
            'region_code' => ['sometimes', 'required', 'string', 'max:20'],
            'province_code' => ['sometimes', 'nullable', 'string', 'max:20'],
            'city_code' => ['sometimes', 'required', 'string', 'max:20'],
            'barangay_code' => ['sometimes', 'required', 'string', 'max:20'],
            'street_address' => ['sometimes', 'nullable', 'string', 'max:255'],
            'postal_code' => ['sometimes', 'nullable', 'string', 'max:10'],
            'is_default' => ['sometimes', 'boolean'],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed.',
                'errors' => $validator->errors(),
            ], 422);
        }

        $data = $validator->validated();

        // Combine submitted location changes with existing values.
        $locationData = [
            'region_code' => $data['region_code'] ?? $address->region_code,
            'province_code' => array_key_exists('province_code', $data)
                ? $data['province_code']
                : $address->province_code,
            'city_code' => $data['city_code'] ?? $address->city_code,
            'barangay_code' => $data['barangay_code'] ?? $address->barangay_code,
        ];

        // Validate geographic codes using PSGC.
        try {
            $psgcErrors = $this->validatePsgcCodes($locationData);
        } catch (\RuntimeException $exception) {
            return response()->json([
                'message' => $exception->getMessage(),
            ], 503);
        }

        if (!empty($psgcErrors)) {
            return response()->json([
                'message' => 'Invalid address location.',
                'errors' => $psgcErrors,
            ], 422);
        }

        $data = array_merge($data, $this->resolvePsgcNames($locationData));

        DB::transaction(function () use ($request, $address, $data) {
            if (($data['is_default'] ?? false) === true) {
                $request->user()->addresses()->update([
                    'is_default' => false,
                ]);
            }

            $address->update($data);
        });

        return response()->json([
            'message' => 'Address updated successfully.',
            'data' => $address->fresh(),
        ]);
    }

    /**
     * Delete an address.
     */
    public function destroy(Request $request, int $id): JsonResponse
    {
        $address = $request->user()
            ->addresses()
            ->find($id);

        if (!$address) {
            return response()->json([
                'message' => 'Address not found.',
            ], 404);
        }

        DB::transaction(function () use ($request, $address) {
            $wasDefault = $address->is_default;

            $address->delete();

            if ($wasDefault) {
                $newDefault = $request->user()
                    ->addresses()
                    ->oldest()
                    ->first();

                if ($newDefault) {
                    $newDefault->update([
                        'is_default' => true,
                    ]);
                }
            }
        });

        return response()->json([
            'message' => 'Address deleted successfully.',
        ]);
    }

    /**
     * Set an address as the default address.
     */
    public function setDefault(Request $request, int $id): JsonResponse
    {
        $user = $request->user();

        $address = $user->addresses()->find($id);

        if (!$address) {
            return response()->json([
                'message' => 'Address not found.',
            ], 404);
        }

        DB::transaction(function () use ($user, $address) {
            $user->addresses()->update([
                'is_default' => false,
            ]);

            $user->addresses()
                ->where('id', $address->id)
                ->update([
                    'is_default' => true,
                ]);
        });

        return response()->json([
            'message' => 'Default address updated successfully.',
            'data' => $user->addresses()->findOrFail($id),
        ]);
    }

    /**
     * Resolve trusted display names from the PSGC API using the submitted codes.
     */
    private function resolvePsgcNames(array $data): array
    {
        $fetch = function (string $endpoint, string $cacheKey) {
            return Cache::remember($cacheKey, now()->addDays(7), function () use ($endpoint) {
                $response = Http::acceptJson()->timeout(15)->retry(2, 500)
                    ->get('https://psgc.cloud/api/v2/' . $endpoint);
                $response->throw();
                return $response->json('data') ?? [];
            });
        };

        $region = collect($fetch('regions', 'psgc_regions'))->firstWhere('code', $data['region_code']);
        $province = null;
        if (!empty($data['province_code'])) {
            $province = collect($fetch(
                "regions/{$data['region_code']}/provinces",
                "psgc_provinces_{$data['region_code']}"
            ))->firstWhere('code', $data['province_code']);
        }
        $cities = $province
            ? $fetch("provinces/{$data['province_code']}/cities-municipalities", "psgc_cities_{$data['province_code']}")
            : [];
        $city = collect($cities)->firstWhere('code', $data['city_code']);
        if (!$city) {
            // Some NCR/locality selections may not have a province in the address form.
            $city = collect($fetch('regions/'.$data['region_code'].'/cities-municipalities', 'psgc_region_cities_'.$data['region_code']))
                ->firstWhere('code', $data['city_code']);
        }
        $barangay = collect($fetch(
            "cities-municipalities/{$data['city_code']}/barangays",
            "psgc_barangays_{$data['city_code']}"
        ))->firstWhere('code', $data['barangay_code']);

        return [
            'region_name' => $region['name'] ?? null,
            'province_name' => $province['name'] ?? null,
            'city_name' => $city['name'] ?? null,
            'barangay_name' => $barangay['name'] ?? null,
        ];
    }

    /**
     * Validate address codes against the PSGC API.
     */
    private function validatePsgcCodes(array $data): array
    {
        $fetch = function (string $endpoint, string $cacheKey) {
            return Cache::remember(
                $cacheKey,
                now()->addDays(7),
                function () use ($endpoint) {
                    $response = Http::acceptJson()
                        ->timeout(15)
                        ->retry(2, 500)
                        ->get(
                            'https://psgc.cloud/api/v2/' . $endpoint
                        );

                    $response->throw();

                    return $response->json('data') ?? [];
                }
            );
        };

        try {
            // Validate region.
            $regions = $fetch(
                'regions',
                'psgc_regions'
            );

            $region = collect($regions)->firstWhere(
                'code',
                $data['region_code']
            );

            if (!$region) {
                return [
                    'region_code' => [
                        'The selected region is invalid.',
                    ],
                ];
            }

            // Validate province when provided.
            $province = null;

            if (!empty($data['province_code'])) {
                $provinces = $fetch(
                    "regions/{$data['region_code']}/provinces",
                    "psgc_provinces_{$data['region_code']}"
                );

                $province = collect($provinces)->firstWhere(
                    'code',
                    $data['province_code']
                );

                if (!$province) {
                    return [
                        'province_code' => [
                            'The selected province does not belong to the selected region.',
                        ],
                    ];
                }
            }

            // Validate barangay against the selected city.
            $barangays = $fetch(
                "cities-municipalities/{$data['city_code']}/barangays",
                "psgc_barangays_{$data['city_code']}"
            );

            $barangay = collect($barangays)->firstWhere(
                'code',
                $data['barangay_code']
            );

            if (!$barangay) {
                return [
                    'barangay_code' => [
                        'The selected barangay does not belong to the selected city or municipality.',
                    ],
                ];
            }

            // Verify the barangay belongs to the selected region.
            if ($barangay['region'] !== $region['name']) {
                return [
                    'city_code' => [
                        'The selected city does not belong to the selected region.',
                    ],
                ];
            }

            // Verify the barangay belongs to the selected province.
            if (
                $province &&
                $barangay['province'] !== $province['name']
            ) {
                return [
                    'city_code' => [
                        'The selected city does not belong to the selected province.',
                    ],
                ];
            }

            return [];

        } catch (\Throwable $exception) {
            Log::error('PSGC address validation failed.', [
                'error' => $exception->getMessage(),
            ]);

            throw new \RuntimeException(
                'Unable to validate the address at this time.'
            );
        }
    }
}
