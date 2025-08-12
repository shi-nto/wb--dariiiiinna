<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // Mettre à jour les matricules NULL avec un matricule généré basé sur l'ID
        $employes = DB::table('employes')->whereNull('matricule')->get();
        foreach ($employes as $employe) {
            $matricule = 'EMP' . str_pad($employe->id, 5, '0', STR_PAD_LEFT);
            DB::table('employes')
                ->where('id', $employe->id)
                ->update(['matricule' => $matricule]);
        }

        // Modifier la colonne pour qu'elle ne soit plus nullable
        Schema::table('employes', function (Blueprint $table) {
            $table->string('matricule')->nullable(false)->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('employes', function (Blueprint $table) {
            $table->string('matricule')->nullable()->change();
        });
    }
};
