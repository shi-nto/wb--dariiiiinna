<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

class AddPrixAndNbAppartementsToPlacesTableManual extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        // Utiliser des requêtes SQL brutes pour éviter les problèmes avec le Schema Builder
        DB::statement('ALTER TABLE places ADD COLUMN prix DECIMAL(10, 2) NULL AFTER description');
        DB::statement('ALTER TABLE places ADD COLUMN nb_appartements INT NOT NULL DEFAULT 1 AFTER prix');
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        if (Schema::hasColumn('places', 'prix')) {
            Schema::table('places', function (Blueprint $table) {
                $table->dropColumn('prix');
            });
        }
        
        if (Schema::hasColumn('places', 'nb_appartements')) {
            Schema::table('places', function (Blueprint $table) {
                $table->dropColumn('nb_appartements');
            });
        }
    }
}
