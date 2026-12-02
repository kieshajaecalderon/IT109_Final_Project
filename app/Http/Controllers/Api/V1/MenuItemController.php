<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Canteen;
use App\Models\MenuItem;
use App\Services\ImageUploadService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;
use Throwable;

class MenuItemController extends Controller
{
    private const CACHE_TTL = 600;

    /**
     * Display available menu items for a canteen.
     */
    public function index(Request $request, $canteenId)
    {
        $page = $request->integer('page', 1);

        $result = Cache::remember(
            "menu-items:index:canteen:{$canteenId}:page:{$page}",
            self::CACHE_TTL,
            function () use ($canteenId) {
                $canteen = Canteen::where('is_active', true)
                    ->findOrFail($canteenId);

                $menuItems = $canteen->menuItems()
                    ->where('is_available', true)
                    ->latest()
                    ->paginate(10)
                    ->toArray();

                return [
                    'canteen' => [
                        'id' => $canteen->id,
                        'name' => $canteen->name,
                    ],
                    'data' => $menuItems,
                ];
            }
        );

        return response()->json([
            'message' => 'Menu items retrieved successfully.',
            'canteen' => $result['canteen'],
            'data' => $result['data'],
        ]);
    }

    /**
     * Display a specific available menu item.
     */
    public function show($canteenId, $itemId)
    {
        $menuItem = Cache::remember(
            "menu-items:show:canteen:{$canteenId}:item:{$itemId}",
            self::CACHE_TTL,
            function () use ($canteenId, $itemId) {
                $canteen = Canteen::where('is_active', true)
                    ->findOrFail($canteenId);

                return $canteen->menuItems()
                    ->where('is_available', true)
                    ->findOrFail($itemId)
                    ->toArray();
            }
        );

        return response()->json([
            'message' => 'Menu item retrieved successfully.',
            'data' => $menuItem,
        ]);
    }

    /**
     * Create a menu item with an optional image.
     */
    public function store(
        Request $request,
        $canteenId,
        ImageUploadService $imageService
    ) {
        $canteen = Canteen::findOrFail($canteenId);

        if (!$this->canManageCanteen($request, $canteen)) {
            return response()->json([
                'message' => 'You are not authorized to manage this canteen.',
            ], 403);
        }

        if (!$canteen->is_active) {
            return response()->json([
                'message' => 'Cannot add menu items to an inactive canteen.',
            ], 422);
        }

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'image_url' => ['nullable', 'url', 'max:2048'],
            'image' => [
                'sometimes',
                'file',
                'image',
                'mimes:jpg,jpeg,png,webp',
                'max:5120',
            ],
            'price_centavos' => ['required', 'integer', 'min:1'],
            'is_available' => ['sometimes', 'boolean'],
            'preparation_time_minutes' => [
                'nullable',
                'integer',
                'min:1',
                'max:1440',
            ],
        ]);

        unset($validated['image']);

        $uploadedImage = null;

        try {
            if ($request->hasFile('image')) {
                $uploadedImage = $imageService->upload(
                    $request->file('image'),
                    'menu-items/' . $canteen->id
                );

                $validated['image_url'] = $uploadedImage['url'];
            }

            $menuItem = $canteen->menuItems()->create($validated);

        } catch (Throwable $exception) {
            if ($uploadedImage) {
                try {
                    $imageService->delete($uploadedImage['path']);
                } catch (Throwable $cleanupException) {
                    Log::warning('Failed to clean up uploaded menu image.', [
                        'path' => $uploadedImage['path'],
                        'error' => $cleanupException->getMessage(),
                    ]);
                }
            }

            throw $exception;
        }

        $this->clearMenuItemCache($canteen->id);

        return response()->json([
            'message' => 'Menu item created successfully.',
            'data' => $menuItem,
        ], 201);
    }

    /**
     * Update a menu item and optionally replace its image.
     */
    public function update(
        Request $request,
        $canteenId,
        $itemId,
        ImageUploadService $imageService
    ) {
        $canteen = Canteen::findOrFail($canteenId);

        if (!$this->canManageCanteen($request, $canteen)) {
            return response()->json([
                'message' => 'You are not authorized to manage this canteen.',
            ], 403);
        }

        $menuItem = $canteen->menuItems()->findOrFail($itemId);

        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'image_url' => ['nullable', 'url', 'max:2048'],
            'image' => [
                'sometimes',
                'file',
                'image',
                'mimes:jpg,jpeg,png,webp',
                'max:5120',
            ],
            'remove_image' => ['sometimes', 'boolean'],
            'price_centavos' => [
                'sometimes',
                'required',
                'integer',
                'min:1',
            ],
            'is_available' => ['sometimes', 'boolean'],
            'preparation_time_minutes' => [
                'nullable',
                'integer',
                'min:1',
                'max:1440',
            ],
        ]);

        if (
            $request->hasFile('image') &&
            $request->boolean('remove_image')
        ) {
            return response()->json([
                'message' => 'You cannot upload and remove an image at the same time.',
            ], 422);
        }

        unset($validated['image'], $validated['remove_image']);

        $oldImageUrl = $menuItem->image_url;
        $uploadedImage = null;

        try {
            if ($request->hasFile('image')) {
                $uploadedImage = $imageService->upload(
                    $request->file('image'),
                    'menu-items/' . $canteen->id
                );

                $validated['image_url'] = $uploadedImage['url'];

            } elseif ($request->boolean('remove_image')) {
                $validated['image_url'] = null;
            }

            $menuItem->update($validated);

        } catch (Throwable $exception) {
            if ($uploadedImage) {
                try {
                    $imageService->delete($uploadedImage['path']);
                } catch (Throwable $cleanupException) {
                    Log::warning('Failed to clean up replacement menu image.', [
                        'path' => $uploadedImage['path'],
                        'error' => $cleanupException->getMessage(),
                    ]);
                }
            }

            throw $exception;
        }

        $updatedMenuItem = $menuItem->fresh();

        // Invalidate cached menu data after a successful update.
        $this->clearMenuItemCache($canteen->id, $menuItem->id);

        // Delete the old image only after the database update succeeds.
        if (
            $oldImageUrl &&
            $oldImageUrl !== $updatedMenuItem->image_url
        ) {
            $oldPath = $this->getStoragePathFromUrl($oldImageUrl);

            if ($oldPath) {
                try {
                    $imageService->delete($oldPath);
                } catch (Throwable $exception) {
                    Log::warning('Failed to delete old menu image.', [
                        'path' => $oldPath,
                        'error' => $exception->getMessage(),
                    ]);
                }
            }
        }

        return response()->json([
            'message' => 'Menu item updated successfully.',
            'data' => $updatedMenuItem,
        ]);
    }

    /**
     * Deactivate a menu item instead of physically deleting it.
     */
    public function destroy(Request $request, $canteenId, $itemId)
    {
        $canteen = Canteen::findOrFail($canteenId);

        if (!$this->canManageCanteen($request, $canteen)) {
            return response()->json([
                'message' => 'You are not authorized to manage this canteen.',
            ], 403);
        }

        $menuItem = $canteen->menuItems()->findOrFail($itemId);

        $menuItem->update([
            'is_available' => false,
        ]);

        $this->clearMenuItemCache($canteen->id, $menuItem->id);

        return response()->json([
            'message' => 'Menu item deactivated successfully.',
            'data' => $menuItem->fresh(),
        ]);
    }

    /**
     * Clear cached menu listings, item details,
     * and the related canteen details.
     */
    private function clearMenuItemCache(
        int $canteenId,
        ?int $itemId = null
    ): void {
        for ($page = 1; $page <= 100; $page++) {
            Cache::forget(
                "menu-items:index:canteen:{$canteenId}:page:{$page}"
            );
        }

        if ($itemId !== null) {
            Cache::forget(
                "menu-items:show:canteen:{$canteenId}:item:{$itemId}"
            );
        }

        Cache::forget("canteens:show:{$canteenId}");
    }

    /**
     * Extract the Supabase object path from our public image URL.
     */
    private function getStoragePathFromUrl(?string $url): ?string
    {
        if (!$url) {
            return null;
        }

        $publicUrl = rtrim(
            (string) config('filesystems.disks.supabase.url'),
            '/'
        );

        if (!$publicUrl || !str_starts_with($url, $publicUrl . '/')) {
            return null;
        }

        return ltrim(
            substr($url, strlen($publicUrl)),
            '/'
        );
    }

    /**
     * Check whether the authenticated user can manage a canteen.
     */
    private function canManageCanteen(
        Request $request,
        Canteen $canteen
    ): bool {
        $user = $request->user();

        if ($user->hasRole('admin')) {
            return true;
        }

        return $user->canteenMemberships()
            ->where('canteen_id', $canteen->id)
            ->where('is_active', true)
            ->whereIn('position', ['owner', 'manager'])
            ->exists();
    }
}
