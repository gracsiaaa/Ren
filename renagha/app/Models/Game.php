<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class Game extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'slug',
        'publisher',
        'image_url',
        'user_id_label',
        'zone_id_label',
        'requires_zone_id',
        'instructions',
        'is_active',
        'is_popular',
    ];

    protected function casts(): array
    {
        return [
            'requires_zone_id' => 'boolean',
            'is_active' => 'boolean',
            'is_popular' => 'boolean',
        ];
    }

    protected static function booted(): void
    {
        static::creating(function (Game $game): void {
            if (blank($game->slug)) {
                $game->slug = static::generateUniqueSlug($game->name);
            }
        });
    }

    public function getRouteKeyName(): string
    {
        return 'slug';
    }

    public function products(): HasMany
    {
        return $this->hasMany(Product::class);
    }

    public function orders(): HasMany
    {
        return $this->hasMany(Order::class);
    }

    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    public function scopePopular($query)
    {
        return $query->where('is_popular', true);
    }

    private static function generateUniqueSlug(string $name): string
    {
        $base = Str::slug($name) ?: 'game';
        $slug = $base;
        $counter = 2;

        while (static::query()->where('slug', $slug)->exists()) {
            $slug = sprintf('%s-%d', $base, $counter);
            $counter++;
        }

        return $slug;
    }
}
