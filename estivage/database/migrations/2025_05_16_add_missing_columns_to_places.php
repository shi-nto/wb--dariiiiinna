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
        Schema::table('places', function (Blueprint $table) {
            $table->integer('nb_appartements')->default(1)->after('nom');
            $table->string('nom_appartement')->after('nb_appartements');
            $table->decimal('prix', 10, 2)->default(0.00)->after('nom_appartement');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('places', function (Blueprint $table) {
            $table->dropColumn(['nb_appartements', 'nom_appartement', 'prix']);
        });
    }
}; 