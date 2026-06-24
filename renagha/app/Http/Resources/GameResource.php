<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Str;

class GameResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'slug' => $this->slug,
            'publisher' => $this->publisher,
            'image_url' => $this->resolvedImageUrl(),
            'top_up_fields' => [
                'player_id_label' => $this->user_id_label ?: 'User ID',
                'requires_zone_id' => $this->requires_zone_id,
                'zone_id_label' => $this->zone_id_label,
            ],
            'instructions' => $this->instructions,
            'is_active' => $this->is_active,
            'is_popular' => $this->is_popular,
            'products_count' => $this->when(isset($this->products_count), $this->products_count),
            'orders_count' => $this->when(isset($this->orders_count), $this->orders_count),
            'products' => ProductResource::collection($this->whenLoaded('products')),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }

    private function resolvedImageUrl(): ?string
    {
        if (blank($this->image_url)) {
            return null;
        }

        $value = trim($this->image_url);
        $path = parse_url($value, PHP_URL_PATH);
        $path = $path ? ltrim($path, '/') : null;

        if ($path && Str::startsWith($path, ['storage/', 'images/'])) {
            return '/' . $path;
        }

        if (Str::startsWith($value, ['http://', 'https://'])) {
            return $value;
        }

        return '/' . ltrim($value, '/');
    }
}
