<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('plans', function (Blueprint $table) {
            $table->unsignedInteger('monthly_import_limit')->nullable()->default(1)->after('max_shops');
        });

        DB::table('plans')
            ->where('slug', 'multi-branch-enterprise')
            ->update(['monthly_import_limit' => null]);

        DB::table('plans')
            ->where('slug', '!=', 'multi-branch-enterprise')
            ->update(['monthly_import_limit' => 1]);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('plans', function (Blueprint $table) {
            $table->dropColumn('monthly_import_limit');
        });
    }
};
