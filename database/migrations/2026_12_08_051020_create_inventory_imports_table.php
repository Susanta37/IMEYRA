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
        Schema::create('inventory_imports', function (Blueprint $table) {
            $table->id();
            $table->foreignId('shop_id')->constrained('shops')->cascadeOnDelete();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->string('file_name');
            $table->unsignedInteger('products_created')->default(0);
            $table->unsignedInteger('imei_units_imported')->default(0);
            $table->unsignedInteger('sku_units_imported')->default(0);
            $table->unsignedInteger('rows_processed')->default(0);
            $table->enum('status', ['completed', 'failed'])->default('completed')->index();
            $table->timestamps();

            $table->index(['shop_id', 'status', 'created_at']);
            $table->index(['user_id', 'status', 'created_at']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('inventory_imports');
    }
};
