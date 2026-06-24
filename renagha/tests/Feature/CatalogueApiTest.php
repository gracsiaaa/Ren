<?php

namespace Tests\Feature;

use App\Models\Game;
use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CatalogueApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_catalogue_only_returns_active_games_and_products(): void
    {
        $activeGame = Game::factory()->create([
            'name' => 'Mobile Legends',
            'slug' => 'mobile-legends',
            'is_active' => true,
        ]);
        Product::factory()->create([
            'game_id' => $activeGame->id,
            'is_active' => true,
            'price' => 20000,
        ]);

        Game::factory()->create([
            'name' => 'Hidden Game',
            'slug' => 'hidden-game',
            'is_active' => false,
        ]);

        $this->getJson('/api/games')
            ->assertOk()
            ->assertJsonPath('status', 'success')
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.slug', 'mobile-legends');
    }

    public function test_guest_can_create_valid_order(): void
    {
        $game = Game::factory()->create([
            'name' => 'Mobile Legends',
            'slug' => 'mobile-legends',
            'requires_zone_id' => true,
            'is_active' => true,
        ]);
        $product = Product::factory()->create([
            'game_id' => $game->id,
            'name' => '86 Diamonds',
            'price' => 20000,
            'is_active' => true,
        ]);

        $this->postJson('/api/orders', [
            'game_id' => $game->id,
            'product_id' => $product->id,
            'player_id' => '12345678',
            'zone_id' => '1234',
            'customer_email' => 'customer@example.test',
            'payment_method' => 'manual_transfer',
        ])
            ->assertCreated()
            ->assertJsonPath('status', 'success')
            ->assertJsonPath('data.payment_status', 'unpaid')
            ->assertJsonPath('data.order_status', 'pending');
    }
}
