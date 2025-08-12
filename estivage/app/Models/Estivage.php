<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Estivage extends Model
{
    /**
     * La table associée au modèle.
     *
     * @var string
     */
    protected $table = 'estivages';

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
        'nom'
    ];

    /**
     * Les attributs qui doivent être convertis.
     *
     * @var array<string, string>
     */
    protected $casts = [];

    /**
     * Boot the model.
     */
    protected static function boot()
    {
        parent::boot();

        static::deleting(function ($estivage) {
            // Supprimer d'abord toutes les places associées
            $estivage->places->each(function ($place) {
                // La suppression de la place va déclencher la suppression
                // des affectations puis des appartements grâce au boot() dans Place.php
                $place->delete();
            });
        });
    }

    /**
     * Obtenir les places associées à ce lieu d'estivage.
     */
    public function places(): HasMany
    {
        return $this->hasMany(Place::class);
    }

    /**
     * Obtenir les appartements associés à ce lieu d'estivage.
     */
    public function appartements(): HasMany
    {
        return $this->hasMany(Appartement::class);
    }

    /**
     * Obtenir les choix d'employés pour ce lieu d'estivage (premier choix).
     */
    public function choixEstivage1(): HasMany
    {
        return $this->hasMany(ChoixEmploye::class, 'estivage_1_id');
    }

    /**
     * Obtenir les choix d'employés pour ce lieu d'estivage (deuxième choix).
     */
    public function choixEstivage2(): HasMany
    {
        return $this->hasMany(ChoixEmploye::class, 'estivage_2_id');
    }

    /**
     * Obtenir les choix d'employés pour ce lieu d'estivage (troisième choix).
     */
    public function choixEstivage3(): HasMany
    {
        return $this->hasMany(ChoixEmploye::class, 'estivage_3_id');
    }
}
