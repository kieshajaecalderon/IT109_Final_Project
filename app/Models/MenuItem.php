<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MenuItem extends Model
{
    use HasFactory;

    protected $fillable = [
        'canteen_id',
        'name',
        'description',
        'image_url',
        'price_centavos',
        'is_available',
        'preparation_time_minutes',
    ];

    protected function casts(): array
    {
        return [
            'price_centavos' => 'integer',
            'is_available' => 'boolean',
            'preparation_time_minutes' => 'integer',
        ];
    }

    public function canteen(): BelongsTo
    {
        return $this->belongsTo(Canteen::class, 'canteen_id');
    }
}
