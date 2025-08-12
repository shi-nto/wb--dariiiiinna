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
        // Vérifier si la table places existe
        if (Schema::hasTable('places')) {
            Schema::table('places', function (Blueprint $table) {
                // Vérifier si les colonnes n'existent pas déjà
                if (!Schema::hasColumn('places', 'prix')) {
                    $table->decimal('prix', 10, 2)->nullable()->after('description');
                }
                if (!Schema::hasColumn('places', 'nb_appartements')) {
                    $table->integer('nb_appartements')->default(1)->after('prix');
                }
            });
        }

        // Vérifier si la table estivages existe et si les colonnes existent
        if (Schema::hasTable('estivages')) {
            Schema::table('estivages', function (Blueprint $table) {
                if (Schema::hasColumn('estivages', 'nb_appartements')) {
                    $table->dropColumn('nb_appartements');
                }
                if (Schema::hasColumn('estivages', 'prix')) {
                    $table->dropColumn('prix');
                }
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Remettre les colonnes nb_appartements et prix dans la table estivages
        Schema::table('estivages', function (Blueprint $table) {
            $table->integer('nb_appartements')->nullable();
            $table->decimal('prix', 10, 2)->nullable();
        });

        // Supprimer les colonnes de la table places
        Schema::table('places', function (Blueprint $table) {
            $table->dropColumn(['prix', 'nb_appartements']);
        });
    }
};
