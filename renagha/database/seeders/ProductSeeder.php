<?php

namespace Database\Seeders;

use App\Models\Game;
use App\Models\Product;
use Illuminate\Database\Seeder;

class ProductSeeder extends Seeder
{
    public function run(): void
    {
        $productsByGame = [
            'mobile-legends' => [['86 Diamonds', 20000], ['172 Diamonds', 40000], ['257 Diamonds', 60000]],
            'free-fire' => [['70 Diamonds', 10000], ['140 Diamonds', 20000], ['355 Diamonds', 50000]],
            'pubg-mobile' => [['60 UC', 15000], ['325 UC', 75000], ['660 UC', 150000]],
            'valorant' => [['125 VP', 16000], ['420 VP', 50000], ['700 VP', 80000]],
            'genshin-impact' => [['60 Genesis Crystals', 16000], ['330 Genesis Crystals', 79000], ['Blessing of the Welkin Moon', 79000]],
            'honor-of-kings' => [['80 Tokens', 16000], ['240 Tokens', 45000], ['400 Tokens', 75000]],
            'roblox' => [['80 Robux', 18000], ['400 Robux', 72000], ['800 Robux', 140000]],
            'call-of-duty-mobile' => [['63 CP', 15000], ['321 CP', 75000], ['645 CP', 145000]],
        ];

        foreach ($productsByGame as $slug => $items) {
            $game = Game::query()->where('slug', $slug)->firstOrFail();

            foreach ($items as [$nominal, $price]) {
                $sku = strtoupper($game->slug).'-'.str($nominal)->slug('-')->upper();

                Product::query()->updateOrCreate(
                    ['sku' => $sku],
                    [
                        'game_id' => $game->id,
                        'name' => $nominal,
                        'nominal' => $nominal,
                        'price' => $price,
                        'is_active' => true,
                    ],
                );
            }
        }
    }
}
