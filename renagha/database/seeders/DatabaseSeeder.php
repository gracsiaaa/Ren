<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use RuntimeException;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $adminEmail = env('ADMIN_EMAIL', 'admin@renagha.test');
        $adminPassword = env('ADMIN_PASSWORD', 'ChangeMe123!');

        if (app()->environment('production') && (! env('ADMIN_EMAIL') || ! env('ADMIN_PASSWORD'))) {
            throw new RuntimeException('ADMIN_EMAIL dan ADMIN_PASSWORD wajib diatur sebelum seeding production.');
        }

        User::query()->updateOrCreate(
            ['email' => $adminEmail],
            [
                'name' => env('ADMIN_NAME', 'Renagha Administrator'),
                'password' => Hash::make($adminPassword),
                'role' => 'admin',
            ],
        );

        $this->call([
            GameSeeder::class,
            ProductSeeder::class,
        ]);
    }
}
