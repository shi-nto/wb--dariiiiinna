<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ChoixEmploye extends Model
{
    /**
     * La table associée au modèle.
     *
     * @var string
     */
    protected $table = 'choix_employes';

    /**
     * Indique si les horodatages du modèle doivent être utilisés.
     * Désactivé car la table n'a pas de colonne updated_at.
     *
     * @var bool
     */
    public $timestamps = true;

    /**
     * Les attributs qui sont assignables en masse.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'employe_id',
        'place_1_id',
        'place_2_id',
        'place_3_id',
        'periode_1_id',
        'periode_2_id',
        'periode_3_id',
        'estivage_1_id',
        'estivage_2_id',
        'estivage_3_id'
    ];

    /**
     * Les règles de validation pour les attributs du modèle.
     *
     * @return array<string, string>
     */
    public function rules()
    {
        return [
            'employe_id' => 'required|exists:employes,id',
            'place_1_id' => 'required|exists:places,id',
            'place_2_id' => 'nullable|exists:places,id',
            'place_3_id' => 'nullable|exists:places,id',
            'periode_1_id' => 'required|exists:periodes,id',
            'periode_2_id' => 'required|exists:periodes,id',
            'periode_3_id' => 'required|exists:periodes,id',
            'estivage_id' => 'required|exists:estivages,id'
        ];
    }

    /**
     * Les attributs qui doivent être convertis.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'created_at' => 'datetime',
    ];

    /**
     * Obtenir l'employé associé à ce choix.
     */
    public function employe(): BelongsTo
    {
        return $this->belongsTo(Employe::class);
    }

    /**
     * Obtenir le premier choix de lieu d'estivage.
     */
    public function place1(): BelongsTo
    {
        return $this->belongsTo(Place::class, 'place_1_id');
    }

    /**
     * Obtenir le deuxième choix de lieu.
     */
    public function place2(): BelongsTo
    {
        return $this->belongsTo(Place::class, 'place_2_id');
    }

    /**
     * Obtenir le troisième choix de lieu.
     */
    public function place3(): BelongsTo
    {
        return $this->belongsTo(Place::class, 'place_3_id');
    }

    /**
     * Obtenir l'estivage associé à ce choix.
     */
    public function estivage(): BelongsTo
    {
        return $this->belongsTo(Estivage::class, 'estivage_id');
    }

    /**
     * Obtenir le premier choix de période.
     */
    public function periode1(): BelongsTo
    {
        return $this->belongsTo(Periode::class, 'periode_1_id');
    }

    /**
     * Obtenir le deuxième choix de période.
     */
    public function periode2(): BelongsTo
    {
        return $this->belongsTo(Periode::class, 'periode_2_id');
    }

    /**
     * Obtenir le troisième choix de période.
     */
    public function periode3(): BelongsTo
    {
        return $this->belongsTo(Periode::class, 'periode_3_id');
    }
}
