<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\Product */
class ProductResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'game_id' => $this->game_id,
            'sku' => $this->sku,
            'name' => $this->name,
            'nominal' => $this->nominal,
            'price' => (float) $this->price,
            'is_active' => $this->is_active,
            'game' => GameResource::make($this->whenLoaded('game')),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
