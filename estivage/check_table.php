<?php

// Charger les dépendances Laravel
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$app->make(\Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

// Vérifier si la table existe
if (Schema::hasTable('choix_employes')) {
    echo "La table 'choix_employes' existe.\n";
    
    // Récupérer les colonnes de la table
    $columns = Schema::getColumnListing('choix_employes');
    echo "Colonnes de la table 'choix_employes':\n";
    print_r($columns);
    
    // Vérifier si les colonnes nécessaires existent
    $requiredColumns = [
        'employe_id',
        'estivage_1_id',
        'estivage_2_id',
        'estivage_3_id',
        'periode_1_id',
        'periode_2_id',
        'periode_3_id'
    ];
    
    $missingColumns = array_diff($requiredColumns, $columns);
    if (count($missingColumns) > 0) {
        echo "Colonnes manquantes:\n";
        print_r($missingColumns);
    } else {
        echo "Toutes les colonnes requises sont présentes.\n";
    }
} else {
    echo "La table 'choix_employes' n'existe pas.\n";
    
    // Créer la table si elle n'existe pas
    echo "Création de la table 'choix_employes'...\n";
    Schema::create('choix_employes', function ($table) {
        $table->id();
        $table->foreignId('employe_id')->constrained('employes')->onDelete('cascade');
        $table->foreignId('estivage_1_id')->constrained('estivages')->onDelete('cascade');
        $table->foreignId('estivage_2_id')->constrained('estivages')->onDelete('cascade');
        $table->foreignId('estivage_3_id')->constrained('estivages')->onDelete('cascade');
        $table->foreignId('periode_1_id')->constrained('periodes')->onDelete('cascade');
        $table->foreignId('periode_2_id')->constrained('periodes')->onDelete('cascade');
        $table->foreignId('periode_3_id')->constrained('periodes')->onDelete('cascade');
        $table->timestamps();
    });
    
    if (Schema::hasTable('choix_employes')) {
        echo "La table 'choix_employes' a été créée avec succès.\n";
    } else {
        echo "Échec de la création de la table 'choix_employes'.\n";
    }
}

// Vérifier si les tables liées existent
echo "\nVérification des tables liées:\n";
$relatedTables = ['employes', 'estivages', 'periodes'];
foreach ($relatedTables as $table) {
    if (Schema::hasTable($table)) {
        echo "La table '$table' existe.\n";
    } else {
        echo "La table '$table' n'existe pas.\n";
    }
}

// Afficher les erreurs Laravel récentes
echo "\nErreurs récentes dans le journal Laravel:\n";
$logFile = __DIR__.'/storage/logs/laravel.log';
if (file_exists($logFile)) {
    $log = file_get_contents($logFile);
    $lines = explode("\n", $log);
    $lastLines = array_slice($lines, -20); // Afficher les 20 dernières lignes
    foreach ($lastLines as $line) {
        echo $line . "\n";
    }
} else {
    echo "Le fichier journal n'existe pas.\n";
}
