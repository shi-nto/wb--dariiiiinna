<?php

// Charger l'environnement Laravel
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use Illuminate\Support\Facades\DB;

echo "Début de la restauration des matricules...\n";

// Compter le nombre d'employés avec matricule NULL
$countNull = DB::table('employes')->whereNull('matricule')->count();
echo "Nombre d'employés avec matricule NULL: $countNull\n";

// Mettre à jour les matricules NULL avec un matricule généré basé sur l'ID
$employes = DB::table('employes')->whereNull('matricule')->get();
$updated = 0;

foreach ($employes as $employe) {
    $matricule = 'EMP' . str_pad($employe->id, 5, '0', STR_PAD_LEFT);
    $result = DB::table('employes')
        ->where('id', $employe->id)
        ->update(['matricule' => $matricule]);
    
    if ($result) {
        $updated++;
        echo "Employé ID {$employe->id}: Matricule mis à jour vers $matricule\n";
    }
}

echo "Restauration terminée. $updated matricules ont été restaurés.\n";

// Vérifier s'il reste des matricules NULL
$remainingNull = DB::table('employes')->whereNull('matricule')->count();
echo "Nombre d'employés avec matricule NULL après restauration: $remainingNull\n";
