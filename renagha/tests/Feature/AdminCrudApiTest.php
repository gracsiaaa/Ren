<?php

namespace Tests\Feature;

use App\Models\Game;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AdminCrudApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_manage_game_and_product_catalogue(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        Sanctum::actingAs($admin);

        $game = $this->postJson('/api/admin/games', [
            'name' => 'Roblox',
            'slug' => 'roblox',
            'publisher' => 'Roblox Corporation',
            'user_id_label' => 'Username',
            'requires_zone_id' => false,
            'is_active' => true,
            'is_popular' => true,
        ])->assertCreated()->json('data');

        $this->patchJson('/api/admin/games/roblox', [
            'instructions' => 'Masukkan username yang benar.',
            'is_popular' => false,
        ])->assertOk()->assertJsonPath('data.is_popular', false);

        $product = $this->postJson('/api/admin/products', [
            'game_id' => $game['id'],
            'sku' => 'ROBLOX-80',
            'name' => '80 Robux',
            'nominal' => '80 Robux',
            'price' => 18000,
            'is_active' => true,
        ])->assertCreated()->json('data');

        $this->patchJson('/api/admin/products/'.$product['id'], [
            'price' => 19000,
            'is_active' => false,
        ])->assertOk()->assertJsonPath('data.is_active', false);

        $this->deleteJson('/api/admin/products/'.$product['id'])->assertOk();
        $this->deleteJson('/api/admin/games/roblox')->assertOk();
    }

    public function test_admin_dashboard_returns_catalogue_and_order_summary(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $game = Game::factory()->create();
        Product::factory()->create(['game_id' => $game->id]);
        Sanctum::actingAs($admin);

        $this->getJson('/api/admin/dashboard')
            ->assertOk()
            ->assertJsonPath('status', 'success')
            ->assertJsonPath('data.summary.games', 1)
            ->assertJsonPath('data.summary.products', 1);
    }
}
