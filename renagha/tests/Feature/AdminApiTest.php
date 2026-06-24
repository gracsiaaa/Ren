<?php

namespace Tests\Feature;

use App\Models\Game;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AdminApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_create_game(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        Sanctum::actingAs($admin);

        $this->postJson('/api/admin/games', [
            'name' => 'Genshin Impact',
            'slug' => 'genshin-impact',
            'publisher' => 'HoYoverse',
            'user_id_label' => 'UID',
            'requires_zone_id' => false,
            'is_active' => true,
        ])
            ->assertCreated()
            ->assertJsonPath('data.slug', 'genshin-impact');
    }

    public function test_order_cannot_be_completed_before_payment_is_paid(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $game = Game::factory()->create(['slug' => 'mobile-legends']);
        $product = Product::factory()->create(['game_id' => $game->id]);
        $order = \App\Models\Order::query()->create([
            'order_number' => 'TOP-20260624-ABCDEFGH',
            'game_id' => $game->id,
            'product_id' => $product->id,
            'game_name' => $game->name,
            'product_name' => $product->name,
            'product_sku' => $product->sku,
            'player_id' => '123456',
            'payment_method' => 'manual_transfer',
            'amount' => $product->price,
            'payment_status' => 'unpaid',
            'order_status' => 'processing',
        ]);

        Sanctum::actingAs($admin);

        $this->patchJson("/api/admin/orders/{$order->order_number}/status", [
            'order_status' => 'success',
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('order_status');
    }
}
