<?php

namespace Database\Factories;

use App\Models\Game;
use App\Models\Product;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Product> */
class ProductFactory extends Factory
{
    protected $model = Product::class;

    public function definition(): array
    {
        return [
            'game_id' => Game::factory(),
            'sku' => 'SKU-'.strtoupper(fake()->unique()->bothify('????####')),
            'name' => fake()->numberBetween(50, 1000).' Diamonds',
            'nominal' => fake()->numberBetween(50, 1000).' Diamonds',
            'price' => fake()->numberBetween(5000, 300000),
            'is_active' => true,
        ];
    }
}
