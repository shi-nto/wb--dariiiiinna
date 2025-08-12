<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasOne;
use App\Models\TypeEmploye;
use App\Models\ChoixEmploye;
use App\Models\Affectation;

class Employe extends Model
{
    use HasFactory;

    /**
     * La table associée au modèle.
     *
     * @var string
     */
    protected $table = 'employes';

    /**
     * Indique si les horodatages du modèle doivent être utilisés.
     *
     * @var bool
     */
    public $timestamps = false;

    /**
     * Les attributs qui sont assignables en masse.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'matricule',
        'nom',
        'prenom',
        'username',
        'entite',
        'type_id',
        'password',
        'a_beneficie'
    ];
    
    /**
     * Obtenir le type de l'employé.
     */
    public function type()
    {
        return $this->belongsTo(TypeEmploye::class, 'type_id');
    }

    /**
     * Obtenir les choix de l'employé.
     */
    public function choix(): HasOne
    {
        return $this->hasOne(ChoixEmploye::class, 'employe_id');
    }

    /**
     * Obtenir les affectations de l'employé.
     */
    public function affectations()
    {
        return $this->hasOne(Affectation::class);
    }
}
