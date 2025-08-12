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
        Schema::table('affectations', function (Blueprint $table) {
            $table->unsignedInteger('appartement_id')->nullable()->after('periode_id');
            
            // Vérifier si la table appartements existe avant d'ajouter la contrainte
            if (Schema::hasTable('appartements')) {
                $table->foreign('appartement_id')
                      ->references('id')
                      ->on('appartements')
                      ->onDelete('set null');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('affectations', function (Blueprint $table) {
            // Supprimer la contrainte de clé étrangère si elle existe
            if (Schema::hasTable('appartements')) {
                $table->dropForeign(['appartement_id']);
            }
            $table->dropColumn('appartement_id');
        });
    }
};
