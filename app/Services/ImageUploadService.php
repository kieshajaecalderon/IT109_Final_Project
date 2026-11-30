<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use RuntimeException;

class ImageUploadService
{
    /**
     * Upload an image to Supabase Storage.
     */
    public function upload(
        UploadedFile $file,
        string $folder
    ): array {
        $allowedMimeTypes = [
            'image/jpeg',
            'image/png',
            'image/webp',
        ];

        if (!in_array($file->getMimeType(), $allowedMimeTypes, true)) {
            throw new RuntimeException('Unsupported image format.');
        }

        if ($file->getSize() > 5 * 1024 * 1024) {
            throw new RuntimeException('Image must not exceed 5 MB.');
        }

        $extension = strtolower($file->extension());

        $filename = Str::uuid() . '.' . $extension;

        $path = trim($folder, '/') . '/' . $filename;

        $disk = Storage::disk('supabase');

        $uploaded = $disk->putFileAs(
            trim($folder, '/'),
            $file,
            $filename,
            'public'
        );

        if (!$uploaded) {
            throw new RuntimeException('Image upload failed.');
        }

        return [
            'path' => $path,
            'url' => $disk->url($path),
        ];
    }

    /**
     * Delete an image from Supabase Storage.
     */
    public function delete(?string $path): bool
    {
        if (!$path) {
            return true;
        }

        return Storage::disk('supabase')->delete($path);
    }
}
