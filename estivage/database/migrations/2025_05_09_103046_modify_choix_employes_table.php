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
        Schema::table('choix_employes', function (Blueprint $table) {
            // Supprimer les colonnes existantes
            $table->dropForeign(['estivage_id']);
            $table->dropColumn('estivage_id');
            $table->dropForeign(['periode']);
            $table->dropColumn('periode');

            // Ajouter les nouvelles colonnes
            $table->foreignId('place_1_id')->constrained('places')->onDelete('cascade');
            $table->foreignId('place_2_id')->constrained('places')->onDelete('cascade');
            $table->foreignId('place_3_id')->constrained('places')->onDelete('cascade');
            $table->foreignId('periode_1_id')->constrained('periodes')->onDelete('cascade');
            $table->foreignId('periode_2_id')->constrained('periodes')->onDelete('cascade');
            $table->foreignId('periode_3_id')->constrained('periodes')->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('choix_employes', function (Blueprint $table) {
            // Supprimer les nouvelles colonnes
            $table->dropForeign(['place_1_id']);
            $table->dropColumn('place_1_id');
            $table->dropForeign(['place_2_id']);
            $table->dropColumn('place_2_id');
            $table->dropForeign(['place_3_id']);
            $table->dropColumn('place_3_id');
            $table->dropForeign(['periode_1_id']);
            $table->dropColumn('periode_1_id');
            $table->dropForeign(['periode_2_id']);
            $table->dropColumn('periode_2_id');
            $table->dropForeign(['periode_3_id']);
            $table->dropColumn('periode_3_id');

            // Restaurer les colonnes originales
            $table->foreignId('estivage_id')->constrained('estivages')->onDelete('cascade');
            $table->foreignId('periode')->constrained('periodes')->onDelete('cascade');
        });
    }
};
