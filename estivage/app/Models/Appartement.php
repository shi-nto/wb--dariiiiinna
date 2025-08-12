<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Appartement extends Model
{
    /**
     * La table associée au modèle.
     *
     * @var string
     */
    protected $table = 'appartements';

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
        'place_id',
        'numero_appartement'
    ];

    /**
     * Obtenir le lieu d'estivage auquel appartient cet appartement.
     */
    public function place()
    {
        return $this->belongsTo(Place::class);
    }

    /**
     * Obtenir les disponibilités de cet appartement.
     */
    public function disponibilites(): HasMany
    {
        return $this->hasMany(Disponibilite::class);
    }

    /**
     * Obtenir les affectations pour cet appartement.
     */
    public function affectations(): HasMany
    {
        return $this->hasMany(Affectation::class);
    }
}
