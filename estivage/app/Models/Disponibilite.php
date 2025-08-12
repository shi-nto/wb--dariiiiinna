<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Disponibilite extends Model
{
    /**
     * La table associée au modèle.
     *
     * @var string
     */
    protected $table = 'disponibilites';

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
        'appartement_id',
        'periode_id',
        'est_disponible'
    ];

    /**
     * Les attributs qui doivent être convertis.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'est_disponible' => 'boolean',
    ];

    /**
     * Obtenir l'appartement associé à cette disponibilité.
     */
    public function appartement(): BelongsTo
    {
        return $this->belongsTo(Appartement::class);
    }

    /**
     * Obtenir la période associée à cette disponibilité.
     */
    public function periode(): BelongsTo
    {
        return $this->belongsTo(Periode::class);
    }
}
