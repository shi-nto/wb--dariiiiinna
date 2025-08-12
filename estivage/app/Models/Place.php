<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Place extends Model
{
    use HasFactory;

    /**
     * Les attributs qui sont mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'estivage_id',
        'nom',
        'prix',
        'nb_appartements',
        'nom_appartement',
    ];
    
    /**
     * Les attributs qui doivent être convertis.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'nb_appartements' => 'integer',
        'prix' => 'decimal:2',
    ];

    /**
     * Obtenir le lieu d'estivage auquel cette place appartient.
     */
    public function estivage(): BelongsTo
    {
        return $this->belongsTo(Estivage::class);
    }

    /**
     * Obtenir les appartements associés à cette place via l'estivage.
     */
    public function appartements()
    {
        return $this->hasMany(Appartement::class, 'place_id');
    }

    protected static function boot()
    {
        parent::boot();

        static::deleting(function ($place) {
            // Pour chaque appartement de cette place
            $place->appartements->each(function ($appartement) {
                // 1. Supprimer d'abord les disponibilités
                $appartement->disponibilites()->delete();
                
                // 2. Supprimer les affectations
                $appartement->affectations()->delete();
            });
            
            // 3. Enfin, supprimer les appartements
            $place->appartements()->delete();
        });
    }
}
