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
        Schema::table('suppliers', function (Blueprint $table) {
            $table->string('email')->nullable()->after('phone');
            $table->enum('supplier_type', ['distributor', 'wholesaler', 'spare_parts', 'used_phone_dealer'])
                ->default('wholesaler')
                ->after('gst_number')
                ->index();
            $table->string('city')->nullable()->after('supplier_type');
            $table->text('notes')->nullable()->after('opening_balance');
            $table->boolean('is_active')->default(true)->after('notes')->index();
        });

        Schema::table('product_imei_units', function (Blueprint $table) {
            $table->string('purchase_invoice_no', 100)->nullable()->after('supplier_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('product_imei_units', function (Blueprint $table) {
            $table->dropColumn('purchase_invoice_no');
        });

        Schema::table('suppliers', function (Blueprint $table) {
            $table->dropColumn(['email', 'supplier_type', 'city', 'notes', 'is_active']);
        });
    }
};
