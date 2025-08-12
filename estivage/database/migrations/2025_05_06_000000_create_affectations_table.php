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
        Schema::create('affectations', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('employe_id');
            $table->unsignedBigInteger('estivage_id');
            $table->unsignedBigInteger('periode_id');
            $table->text('notes')->nullable();
            $table->string('statut')->default('confirmé');
            $table->timestamps();
            
            // Ajout des clés étrangères avec vérification de l'existence des tables
            if (Schema::hasTable('employes')) {
                $table->foreign('employe_id')->references('id')->on('employes');
            }
            
            if (Schema::hasTable('estivages')) {
                $table->foreign('estivage_id')->references('id')->on('estivages');
            }
            
            if (Schema::hasTable('periodes')) {
                $table->foreign('periode_id')->references('id')->on('periodes');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('affectations');
    }
};
