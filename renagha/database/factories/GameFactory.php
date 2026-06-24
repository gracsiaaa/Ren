<?php

namespace Database\Factories;

use App\Models\Game;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/** @extends Factory<Game> */
class GameFactory extends Factory
{
    protected $model = Game::class;

    public function definition(): array
    {
        $name = fake()->unique()->words(2, true);

        return [
            'name' => $name,
            'slug' => Str::slug($name),
            'publisher' => fake()->company(),
            'image_url' => fake()->url(),
            'user_id_label' => 'User ID',
            'zone_id_label' => null,
            'requires_zone_id' => false,
            'instructions' => fake()->sentence(),
            'is_active' => true,
            'is_popular' => false,
        ];
    }
}
