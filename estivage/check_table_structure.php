<?php

require __DIR__.'/vendor/autoload.php';

$app = require_once __DIR__.'/bootstrap/app.php';
$app->make(\Illuminate\Contracts\Console\Kernel::class)->bootstrap();

// Afficher les colonnes de la table employes
$columns = \Illuminate\Support\Facades\Schema::getColumnListing('employes');
echo "Colonnes de la table employes :\n";
print_r($columns);
