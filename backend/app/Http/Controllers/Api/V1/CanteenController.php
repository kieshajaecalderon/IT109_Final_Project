<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Canteen;
use App\Services\ImageUploadService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\Log;

class CanteenController extends Controller
{
    private const CACHE_TTL = 600;

    /**
     * Display all active canteens.
     */

    public function index(Request $request)
    {
        $page = $request->integer('page', 1);

        $canteens = Cache::remember(
            "canteens:index:page:{$page}",
            self::CACHE_TTL,
            function () {
                return Canteen::with('category')
                    ->where('is_active', true)
                    ->latest()
                    ->paginate(10)
                    ->toArray();
            }
        );

        return response()->json([
            'message' => 'Canteens retrieved successfully.',
            'data' => $canteens,
        ]);
    }


    public function show($id)
    {
        $canteen = Cache::remember(
            "canteens:show:{$id}",
            self::CACHE_TTL,
            function () use ($id) {
                return Canteen::with([
                    'category',
                    'menuItems' => function ($query) {
                        $query->where('is_available', true);
                    },
                ])
                    ->where('is_active', true)
                    ->findOrFail($id)
                    ->toArray();
            }
        );

        return response()->json([
            'message' => 'Canteen retrieved successfully.',
            'data' => $canteen,
        ]);
    }

    /**
     * Create a canteen.
     */
    public function store(Request $request, ImageUploadService $imageService)
    {
        $user = $request->user();

        if (!$user->hasRole('vendor') && !$user->hasRole('admin')) {
            return response()->json([
                'message' => 'You are not authorized to create a canteen.',
            ], 403);
        }

        $validated = $request->validate([
            'category_id' => [
                'required',
                'integer',
                Rule::exists('canteen_categories', 'id')
                    ->where('is_active', true),
            ],
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'logo_url' => ['nullable', 'url', 'max:2048'],
            'cover_image_url' => ['nullable', 'url', 'max:2048'],
            'logo_image' => ['sometimes', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'cover_image' => ['sometimes', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'contact_number' => ['nullable', 'string', 'max:20'],
            'email' => ['nullable', 'email', 'max:255'],
            'region_code' => ['nullable', 'string', 'max:20'],
            'region_name' => ['nullable', 'string', 'max:120'],
            'province_code' => ['nullable', 'string', 'max:20'],
            'province_name' => ['nullable', 'string', 'max:120'],
            'city_code' => ['nullable', 'string', 'max:20'],
            'city_name' => ['nullable', 'string', 'max:120'],
            'barangay_code' => ['nullable', 'string', 'max:20'],
            'barangay_name' => ['nullable', 'string', 'max:120'],
            'street_address' => ['nullable', 'string', 'max:255'],
        ]);

        $logoFile = $validated['logo_image'] ?? null;
        $coverFile = $validated['cover_image'] ?? null;
        unset($validated['logo_image'], $validated['cover_image']);

        $canteen = DB::transaction(function () use ($validated, $user) {
            $baseSlug = Str::slug($validated['name']);
            $slug = $baseSlug;
            $counter = 1;

            while (Canteen::where('slug', $slug)->exists()) {
                $slug = $baseSlug . '-' . $counter++;
            }

            $canteen = Canteen::create([
                ...$validated,
                'slug' => $slug,
                'is_active' => true,
            ]);

            $canteen->users()->create([
                'user_id' => $user->id,
                'position' => 'owner',
                'is_active' => true,
            ]);

            return $canteen;
        });

        try {
            $images = [];
            if ($logoFile) $images['logo_url'] = $imageService->upload($logoFile, 'canteens/'.$canteen->id.'/logos')['url'];
            if ($coverFile) $images['cover_image_url'] = $imageService->upload($coverFile, 'canteens/'.$canteen->id.'/covers')['url'];
            if ($images) $canteen->update($images);
        } catch (\Throwable $exception) {
            report($exception);
            $canteen->delete();
            return response()->json(['message' => 'Canteen image upload failed. Please retry.'], 502);
        }

        $this->clearCanteenCache();

        return response()->json([
            'message' => 'Canteen created successfully.',
            'data' => $canteen->load('category'),
        ], 201);
    }

    /**
     * Update a canteen.
     */
    public function update(Request $request, $id, ImageUploadService $imageService)
    {
        $canteen = Canteen::findOrFail($id);

        if (!$this->canManageCanteen($request, $canteen)) {
            return response()->json([
                'message' => 'You are not authorized to manage this canteen.',
            ], 403);
        }

        $validated = $request->validate([
            'category_id' => [
                'sometimes',
                'required',
                'integer',
                Rule::exists('canteen_categories', 'id')
                    ->where('is_active', true),
            ],
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'logo_url' => ['nullable', 'url', 'max:2048'],
            'cover_image_url' => ['nullable', 'url', 'max:2048'],
            'logo_image' => ['sometimes', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'cover_image' => ['sometimes', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'contact_number' => ['nullable', 'string', 'max:20'],
            'email' => ['nullable', 'email', 'max:255'],
            'region_code' => ['nullable', 'string', 'max:20'],
            'region_name' => ['nullable', 'string', 'max:120'],
            'province_code' => ['nullable', 'string', 'max:20'],
            'province_name' => ['nullable', 'string', 'max:120'],
            'city_code' => ['nullable', 'string', 'max:20'],
            'city_name' => ['nullable', 'string', 'max:120'],
            'barangay_code' => ['nullable', 'string', 'max:20'],
            'barangay_name' => ['nullable', 'string', 'max:120'],
            'street_address' => ['nullable', 'string', 'max:255'],
        ]);

        $oldLogo = $canteen->logo_url;
        $oldCover = $canteen->cover_image_url;
        $logoFile = $validated['logo_image'] ?? null;
        $coverFile = $validated['cover_image'] ?? null;
        unset($validated['logo_image'], $validated['cover_image']);

        if (isset($validated['name'])) {
            $baseSlug = Str::slug($validated['name']);
            $slug = $baseSlug;
            $counter = 1;

            while (
                Canteen::where('slug', $slug)
                    ->where('id', '!=', $canteen->id)
                    ->exists()
            ) {
                $slug = $baseSlug . '-' . $counter++;
            }

            $validated['slug'] = $slug;
        }

        $canteen->update($validated);
        $uploaded = [];
        try {
            if ($logoFile) $uploaded['logo_url'] = $imageService->upload($logoFile, 'canteens/'.$canteen->id.'/logos')['url'];
            if ($coverFile) $uploaded['cover_image_url'] = $imageService->upload($coverFile, 'canteens/'.$canteen->id.'/covers')['url'];
            if ($uploaded) $canteen->update($uploaded);
        } catch (\Throwable $exception) {
            report($exception);
            return response()->json(['message' => 'Canteen image upload failed. Existing canteen data was retained where possible.'], 502);
        }

        if (isset($uploaded['logo_url']) && $oldLogo) {
            $path = $this->getStoragePathFromUrl($oldLogo);
            if ($path) try { $imageService->delete($path); } catch (\Throwable $e) { Log::warning('Old canteen logo cleanup failed.'); }
        }
        if (isset($uploaded['cover_image_url']) && $oldCover) {
            $path = $this->getStoragePathFromUrl($oldCover);
            if ($path) try { $imageService->delete($path); } catch (\Throwable $e) { Log::warning('Old canteen cover cleanup failed.'); }
        }

        $this->clearCanteenCache($canteen->id);

        return response()->json([
            'message' => 'Canteen updated successfully.',
            'data' => $canteen->fresh()->load('category'),
        ]);
    }

    /**
     * Deactivate a canteen.
     */
    public function destroy(Request $request, $id)
    {
        $canteen = Canteen::findOrFail($id);

        if (!$this->canManageCanteen($request, $canteen)) {
            return response()->json([
                'message' => 'You are not authorized to manage this canteen.',
            ], 403);
        }

        $canteen->update([
            'is_active' => false,
        ]);

        $this->clearCanteenCache($canteen->id);

        return response()->json([
            'message' => 'Canteen deactivated successfully.',
        ]);
    }

    private function getStoragePathFromUrl(?string $url): ?string
    {
        if (!$url) return null;
        $base = rtrim((string) config('filesystems.disks.supabase.url'), '/');
        if (!$base || !str_starts_with($url, $base.'/')) return null;
        return ltrim(substr($url, strlen($base)), '/');
    }

    /**
     * Clear cached canteen listings and details.
     */
    private function clearCanteenCache(?int $canteenId = null): void
    {
        $page = 1;

        do {
            $key = "canteens:index:page:{$page}";

            Cache::forget($key);

            $page++;
        } while ($page <= 100);

        if ($canteenId !== null) {
            Cache::forget("canteens:show:{$canteenId}");
        }
    }

    /**
     * Check if the authenticated user can manage a canteen.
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
