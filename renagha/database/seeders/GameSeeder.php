<?php

namespace Database\Seeders;

use App\Models\Game;
use Illuminate\Database\Seeder;

class GameSeeder extends Seeder
{
    public function run(): void
    {
        $games = [
            [
                'name' => 'Mobile Legends: Bang Bang', 'slug' => 'mobile-legends', 'publisher' => 'MOONTON Games',
                'image_url' => 'images/ml.jpeg', 'user_id_label' => 'User ID', 'zone_id_label' => 'Zone ID',
                'requires_zone_id' => true, 'instructions' => 'Masukkan User ID dan Zone ID sesuai profil akun Mobile Legends.',
                'is_active' => true, 'is_popular' => true,
            ],
            [
                'name' => 'Free Fire', 'slug' => 'free-fire', 'publisher' => 'Garena',
                'image_url' => 'images/ff.jpeg', 'user_id_label' => 'Player ID', 'zone_id_label' => null,
                'requires_zone_id' => false, 'instructions' => 'Masukkan Player ID Free Fire dengan benar.',
                'is_active' => true, 'is_popular' => true,
            ],
            [
                'name' => 'PUBG Mobile', 'slug' => 'pubg-mobile', 'publisher' => 'Level Infinite',
                'image_url' => 'images/pubgm.jpeg', 'user_id_label' => 'Character ID', 'zone_id_label' => null,
                'requires_zone_id' => false, 'instructions' => 'Masukkan Character ID PUBG Mobile.',
                'is_active' => true, 'is_popular' => true,
            ],
            [
                'name' => 'Valorant', 'slug' => 'valorant', 'publisher' => 'Riot Games',
                'image_url' => 'images/valo.jpeg', 'user_id_label' => 'Riot ID', 'zone_id_label' => null,
                'requires_zone_id' => false, 'instructions' => 'Masukkan Riot ID yang ingin dicatat pada pesanan.',
                'is_active' => true, 'is_popular' => true,
            ],
            [
                'name' => 'Genshin Impact', 'slug' => 'genshin-impact', 'publisher' => 'HoYoverse',
                'image_url' => 'images/gi.jpeg', 'user_id_label' => 'UID', 'zone_id_label' => null,
                'requires_zone_id' => false, 'instructions' => 'Masukkan UID Genshin Impact dengan benar.',
                'is_active' => true, 'is_popular' => false,
            ],
            [
                'name' => 'Honor of Kings', 'slug' => 'honor-of-kings', 'publisher' => 'Level Infinite',
                'image_url' => 'images/hok.jpeg', 'user_id_label' => 'Open ID', 'zone_id_label' => null,
                'requires_zone_id' => false, 'instructions' => 'Masukkan Open ID Honor of Kings.',
                'is_active' => true, 'is_popular' => false,
            ],
            [
                'name' => 'Roblox', 'slug' => 'roblox', 'publisher' => 'Roblox Corporation',
                'image_url' => 'images/roblox.jpeg', 'user_id_label' => 'Username', 'zone_id_label' => null,
                'requires_zone_id' => false, 'instructions' => 'Masukkan username Roblox yang benar.',
                'is_active' => true, 'is_popular' => false,
            ],
            [
                'name' => 'Call of Duty Mobile', 'slug' => 'call-of-duty-mobile', 'publisher' => 'Activision',
                'image_url' => 'images/codm.jpeg', 'user_id_label' => 'User ID', 'zone_id_label' => null,
                'requires_zone_id' => false, 'instructions' => 'Masukkan User ID Call of Duty Mobile.',
                'is_active' => true, 'is_popular' => false,
            ],
        ];

        foreach ($games as $game) {
            Game::query()->updateOrCreate(['slug' => $game['slug']], $game);
        }
    }
}
