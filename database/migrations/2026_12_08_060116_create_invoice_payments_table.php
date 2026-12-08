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
        Schema::create('invoice_payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('invoice_id')->constrained('invoices')->cascadeOnDelete();
            $table->enum('payment_method', ['cash', 'upi', 'card', 'emi_finance', 'bank_transfer'])->index();
            $table->decimal('amount', 12, 2);
            $table->string('reference_no', 100)->nullable();
            $table->string('finance_provider', 80)->nullable();
            $table->unsignedSmallInteger('emi_tenure_months')->nullable();
            $table->timestamps();

            $table->index(['invoice_id', 'payment_method']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('invoice_payments');
    }
};
