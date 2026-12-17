<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Canteen extends Model
{
    use HasFactory;

    protected $fillable = [
        'category_id',
        'name',
        'slug',
        'description',
        'logo_url',
        'cover_image_url',
        'contact_number',
        'email',
        'region_code',
        'region_name',
        'province_code',
        'province_name',
        'city_code',
        'city_name',
        'barangay_code',
        'barangay_name',
        'street_address',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
        ];
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(CanteenCategory::class, 'category_id');
    }

    public function menuItems(): HasMany
    {
        return $this->hasMany(MenuItem::class, 'canteen_id');
    }

    public function users(): HasMany
    {
        return $this->hasMany(CanteenUser::class, 'canteen_id');
    }
}
