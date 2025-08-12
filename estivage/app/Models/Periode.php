<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Periode extends Model
{
    /**
     * La table associée au modèle.
     *
     * @var string
     */
    protected $table = 'periodes';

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
        'libelle',
        'date_debut',
        'date_fin'
    ];

    /**
     * Les attributs qui doivent être convertis.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'date_debut' => 'date',
        'date_fin' => 'date',
    ];

    /**
     * Obtenir les disponibilités associées à cette période.
     */
    public function disponibilites(): HasMany
    {
        return $this->hasMany(Disponibilite::class);
    }

    /**
     * Obtenir les choix d'employés pour cette période (premier choix).
     */
    public function choixPeriode1(): HasMany
    {
        return $this->hasMany(ChoixEmploye::class, 'periode_1_id');
    }

    /**
     * Obtenir les choix d'employés pour cette période (deuxième choix).
     */
    public function choixPeriode2(): HasMany
    {
        return $this->hasMany(ChoixEmploye::class, 'periode_2_id');
    }

    /**
     * Obtenir les choix d'employés pour cette période (troisième choix).
     */
    public function choixPeriode3(): HasMany
    {
        return $this->hasMany(ChoixEmploye::class, 'periode_3_id');
    }
}
