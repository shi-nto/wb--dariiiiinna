<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

class CheckAndAddColumnsToPlaces extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        // Vérifier si la colonne prix existe
        $prixExists = DB::select("
            SELECT COLUMN_NAME 
            FROM INFORMATION_SCHEMA.COLUMNS 
            WHERE TABLE_NAME = 'places' 
            AND COLUMN_NAME = 'prix'
        ");
        
        // Vérifier si la colonne nb_appartements existe
        $nbAppartementsExists = DB::select("
            SELECT COLUMN_NAME 
            FROM INFORMATION_SCHEMA.COLUMNS 
            WHERE TABLE_NAME = 'places' 
            AND COLUMN_NAME = 'nb_appartements'
        ");
        
        // Ajouter la colonne prix si elle n'existe pas
        if (empty($prixExists)) {
            DB::statement('ALTER TABLE places ADD COLUMN prix DECIMAL(10, 2) NULL');
        }
        
        // Ajouter la colonne nb_appartements si elle n'existe pas
        if (empty($nbAppartementsExists)) {
            DB::statement('ALTER TABLE places ADD COLUMN nb_appartements INT NOT NULL DEFAULT 1');
        }
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        // Ne rien faire en cas de rollback
    }
}
