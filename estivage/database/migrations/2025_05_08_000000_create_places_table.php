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
        Schema::create('places', function (Blueprint $table) {
            $table->id();
            $table->foreignId('estivage_id')->constrained()->onDelete('cascade');
            $table->string('nom');
            $table->text('description')->nullable();
            $table->timestamps();
        });

        // Modifier la table appartements pour ajouter la référence à place_id
        Schema::table('appartements', function (Blueprint $table) {
            // Ajouter la colonne place_id
            $table->foreignId('place_id')->nullable()->after('estivage_id');
            
            // Ajouter la contrainte de clé étrangère
            $table->foreign('place_id')->references('id')->on('places')->onDelete('set null');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Supprimer la contrainte de clé étrangère et la colonne place_id de la table appartements
        Schema::table('appartements', function (Blueprint $table) {
            $table->dropForeign(['place_id']);
            $table->dropColumn('place_id');
        });

        // Supprimer la table places
        Schema::dropIfExists('places');
    }
};
