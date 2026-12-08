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
        Schema::create('product_imei_units', function (Blueprint $table) {
            $table->id();
            $table->foreignId('shop_id')->constrained('shops')->cascadeOnDelete();
            $table->foreignId('product_id')->constrained('products')->cascadeOnDelete();
            $table->foreignId('supplier_id')->nullable()->constrained('suppliers')->nullOnDelete();
            $table->string('imei_1', 15)->unique();
            $table->string('imei_2', 15)->nullable();
            $table->string('serial_number', 64)->nullable();
            $table->string('color', 64)->nullable();
            $table->string('ram_storage', 64)->nullable();
            $table->enum('condition', ['brand_new', 'open_box', 'used_grade_a', 'used_grade_b'])
                ->default('brand_new');
            $table->decimal('purchase_price', 12, 2)->default(0);
            $table->decimal('selling_price', 12, 2)->default(0);
            $table->unsignedSmallInteger('warranty_months')->default(12);
            $table->enum('status', ['in_stock', 'sold', 'in_transfer', 'reserved', 'rma_defective'])
                ->default('in_stock')
                ->index();
            $table->date('purchased_at');
            $table->timestamps();

            $table->index(['shop_id', 'status', 'purchased_at']);
            $table->index(['product_id', 'status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('product_imei_units');
    }
};
