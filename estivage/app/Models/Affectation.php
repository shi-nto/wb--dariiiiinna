<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Affectation extends Model
{
    use HasFactory;

    protected $fillable = [
        'employe_id',
        'place_id',
        'periode_id',
        'appartement_id',
    ];

    /**
     * Relation avec l'employé
     */
    public function employe()
    {
        return $this->belongsTo(Employe::class);
    }

    /**
     * Relation avec l'estivage
     */
    public function estivage(): BelongsTo
    {
        return $this->belongsTo(Estivage::class);
    }

    /**
     * Relation avec la période
     */
    public function periode()
    {
        return $this->belongsTo(Periode::class);
    }
    
    /**
     * Relation avec l'appartement
     */
    public function appartement()
    {
        return $this->belongsTo(Appartement::class);
    }

    /**
     * Relation avec le lieu
     */
    public function place()
    {
        return $this->belongsTo(Place::class);
    }
}
