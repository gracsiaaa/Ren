<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
public function up(): void
{
    Schema::create('games', function (Blueprint $table) {
        $table->id();
        $table->string('name'); // Menyimpan nama game (Contoh: Valorant, Growtopia)
        $table->string('publisher')->nullable(); // Menyimpan nama pembuatnya (nullable = boleh dikosongkan)
        $table->string('image_url')->nullable(); // Menyimpan nama file/link gambar untuk dimunculkan di React nanti
        $table->timestamps(); // Otomatis mencatat kapan data dibuat dan diupdate
    });
}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('games');
    }
};
