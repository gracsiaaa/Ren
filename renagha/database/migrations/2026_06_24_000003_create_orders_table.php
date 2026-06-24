<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table): void {
            $table->id();
            $table->string('order_number')->unique();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('game_id')->constrained()->restrictOnDelete();
            $table->foreignId('product_id')->constrained()->restrictOnDelete();

            $table->string('game_name');
            $table->string('product_name');
            $table->string('product_sku')->nullable();
            $table->string('product_nominal')->nullable();

            $table->string('player_id', 100);
            $table->string('zone_id', 100)->nullable();
            $table->string('customer_name', 100)->nullable();
            $table->string('customer_email')->nullable()->index();
            $table->string('customer_phone', 30)->nullable()->index();

            $table->string('payment_method', 30);
            $table->string('payment_reference')->nullable();
            $table->decimal('amount', 12, 2);
            $table->string('payment_status', 20)->default('unpaid')->index();
            $table->string('order_status', 20)->default('pending')->index();
            $table->text('failure_reason')->nullable();
            $table->timestamp('expires_at')->nullable()->index();
            $table->timestamp('paid_at')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};
