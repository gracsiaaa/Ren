<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('games', function (Blueprint $table): void {
            $table->string('slug')->nullable()->unique()->after('name');
            $table->string('user_id_label')->default('User ID')->after('image_url');
            $table->string('zone_id_label')->nullable()->after('user_id_label');
            $table->boolean('requires_zone_id')->default(false)->after('zone_id_label');
            $table->text('instructions')->nullable()->after('requires_zone_id');
            $table->boolean('is_active')->default(true)->index()->after('instructions');
        });

        Schema::table('products', function (Blueprint $table): void {
            $table->string('sku')->nullable()->unique()->after('game_id');
            $table->string('nominal')->nullable()->after('name');
            $table->boolean('is_active')->default(true)->index()->after('price');
        });
    }

    public function down(): void
    {
        Schema::table('products', function (Blueprint $table): void {
            $table->dropUnique('products_sku_unique');
            $table->dropIndex('products_is_active_index');
            $table->dropColumn(['sku', 'nominal', 'is_active']);
        });

        Schema::table('games', function (Blueprint $table): void {
            $table->dropUnique('games_slug_unique');
            $table->dropIndex('games_is_active_index');
            $table->dropColumn([
                'slug',
                'user_id_label',
                'zone_id_label',
                'requires_zone_id',
                'instructions',
                'is_active',
            ]);
        });
    }
};
