<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\Order */
class OrderResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $isAdmin = $request->user()?->isAdmin() ?? false;

        return [
            'order_number' => $this->order_number,
            'game' => [
                'id' => $this->game_id,
                'name' => $this->game_name,
                'slug' => $this->whenLoaded('game', fn () => $this->game?->slug),
            ],
            'product' => [
                'id' => $this->product_id,
                'sku' => $this->product_sku,
                'name' => $this->product_name,
                'nominal' => $this->product_nominal,
            ],
            'player' => [
                'player_id' => $this->player_id,
                'zone_id' => $this->zone_id,
            ],
            'amount' => (float) $this->amount,
            'payment_method' => $this->payment_method,
            'payment_reference' => $this->when($isAdmin, $this->payment_reference),
            'payment_status' => $this->payment_status,
            'order_status' => $this->order_status,
            'failure_reason' => $this->failure_reason,
            'expires_at' => $this->expires_at?->toISOString(),
            'paid_at' => $this->paid_at?->toISOString(),
            'completed_at' => $this->completed_at?->toISOString(),
            'customer' => $this->when($isAdmin, [
                'id' => $this->user_id,
                'name' => $this->customer_name,
                'email' => $this->customer_email,
                'phone' => $this->customer_phone,
            ]),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
