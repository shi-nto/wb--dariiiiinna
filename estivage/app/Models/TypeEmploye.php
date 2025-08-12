<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TypeEmploye extends Model
{
    use HasFactory;

    /**
     * La table associée au modèle.
     *
     * @var string
     */
    protected $table = 'types_employes';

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
        'libelle'
    ];

    /**
     * Obtenir les employés associés à ce type.
     */
    public function employes()
    {
        return $this->hasMany(Employe::class, 'type_id');
    }
}
