<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Affectation;
use App\Models\ChoixEmploye;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;
use App\Models\Employe;
use App\Models\Disponibilite;

class AffectationController extends Controller
{
    /**
     * Récupérer toutes les affectations
     *
     * @return JsonResponse
     */
    public function index(): JsonResponse
    {
        try {
            $affectations = Affectation::with(['employe', 'estivage', 'periode'])->get();
            
            return response()->json([
                'success' => true,
                'data' => $affectations
            ]);
        } catch (\Exception $e) {
            Log::error('Erreur lors de la récupération des affectations: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des affectations',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Créer une nouvelle affectation
     *
     * @param Request $request
     * @return JsonResponse
     */
    public function store(Request $request): JsonResponse
    {
        try {
            Log::info('Données reçues:', [
                'employe_id' => $request->employe_id,
                'place_id' => $request->place_id,
                'periode_id' => $request->periode_id,
                'appartement_id' => $request->appartement_id,
            ]);
            
            $validator = Validator::make($request->all(), [
                'employe_id' => 'required|exists:employes,id',
                'place_id' => 'required|exists:places,id',
                'periode_id' => 'required|exists:periodes,id',
                'appartement_id' => 'nullable|exists:appartements,id',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation échouée',
                    'errors' => $validator->errors()
                ], 422);
            }

            // Vérifier si l'employé a déjà une affectation
            $employe = \App\Models\Employe::find($request->employe_id);
            if ($employe->affectations()->exists()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Cet employé a déjà une affectation. Veuillez la supprimer avant d\'en créer une nouvelle.',
                    'affectation' => $employe->affectations()->first()->load(['employe', 'estivage', 'periode', 'appartement'])
                ], 422);
            }

            // Commencer une transaction
            DB::beginTransaction();

            try {
            $appartementId = $request->appartement_id;
            
            if (!$appartementId) {
                // Récupérer tous les appartements pour cette place
                $appartements = \App\Models\Appartement::whereHas('place', function($query) use ($request) {
                    $query->where('id', $request->place_id);
                })->get();
                
                if ($appartements->isEmpty()) {
                        DB::rollBack();
                    return response()->json([
                        'success' => false,
                        'message' => 'Aucun appartement n\'est disponible pour cette place.'
                    ], 422);
                }
                
                // Vérifier la disponibilité de chaque appartement pour cette période
                foreach ($appartements as $appartement) {
                    $disponibilite = \App\Models\Disponibilite::where('appartement_id', $appartement->id)
                        ->where('periode_id', $request->periode_id)
                        ->first();
                    
                    // Si aucune entrée dans disponibilites ou est_disponible = 0, l'appartement est disponible
                    if (!$disponibilite || $disponibilite->est_disponible == 0) {
                        $appartementId = $appartement->id;
                        break;
                    }
                }
                
                if (!$appartementId) {
                        DB::rollBack();
                    return response()->json([
                        'success' => false,
                        'message' => 'Aucun appartement n\'est disponible pour ce lieu d\'estivage et cette période.'
                    ], 422);
                }
            } else {
                // Vérifier si l'appartement spécifié est disponible
                $disponibilite = \App\Models\Disponibilite::where('appartement_id', $appartementId)
                    ->where('periode_id', $request->periode_id)
                    ->first();
                
                if ($disponibilite && $disponibilite->est_disponible == 1) {
                        DB::rollBack();
                    return response()->json([
                        'success' => false,
                        'message' => 'L\'appartement sélectionné n\'est pas disponible pour cette période.'
                    ], 422);
                }
            }
            
                // Créer l'affectation
            $data = $request->all();
            $data['appartement_id'] = $appartementId;
            $affectation = Affectation::create($data);
            
            // Marquer l'appartement comme occupé
            $disponibilite = \App\Models\Disponibilite::firstOrNew([
                'appartement_id' => $appartementId,
                'periode_id' => $request->periode_id
            ]);
            
            $disponibilite->est_disponible = 1; // 1 = occupé
            $disponibilite->save();
                
                // Mise à jour du champ a_beneficie de l'employé
                $employe->a_beneficie = 1;  // Mettre à 1 car il a bénéficié
                $employe->save();
            
            // Charger les relations pour la réponse
            $affectation->load(['employe', 'estivage', 'periode', 'appartement']);
                
                DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Affectation créée avec succès',
                'data' => $affectation
            ], 201);
            } catch (\Exception $e) {
                DB::rollBack();
                throw $e;
            }
        } catch (\Exception $e) {
            Log::error('Erreur lors de la création de l\'affectation: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la création de l\'affectation',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Récupérer une affectation spécifique
     *
     * @param int $id
     * @return JsonResponse
     */
    public function show(int $id): JsonResponse
    {
        try {
            $affectation = Affectation::with(['employe', 'estivage', 'periode'])->findOrFail($id);
            
            return response()->json([
                'success' => true,
                'data' => $affectation
            ]);
        } catch (\Exception $e) {
            Log::error('Erreur lors de la récupération de l\'affectation: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération de l\'affectation',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Récupérer l'affectation d'un employé
     *
     * @param int $employeId
     * @return JsonResponse
     */
    public function getByEmployeId(int $employeId): JsonResponse
    {
        try {
            Log::info('Recherche de l\'affectation pour l\'employé: ' . $employeId);
            
            $affectation = Affectation::with([
                'employe',
                'place.estivage',
                'periode',
                'appartement'
            ])
                ->where('employe_id', $employeId)
                ->first();
            
            Log::info('Affectation trouvée:', ['affectation' => $affectation]);
            
            return response()->json([
                'success' => true,
                'data' => $affectation
            ]);
        } catch (\Exception $e) {
            Log::error('Erreur lors de la récupération de l\'affectation: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération de l\'affectation',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Mettre à jour une affectation
     *
     * @param Request $request
     * @param int $id
     * @return JsonResponse
     */
    public function update(Request $request, int $id): JsonResponse
    {
        try {
            $validator = Validator::make($request->all(), [
                'employe_id' => 'sometimes|required|exists:employes,id',
                'estivage_id' => 'sometimes|required|exists:estivages,id',
                'periode_id' => 'sometimes|required|exists:periodes,id',
                'notes' => 'nullable|string',
                'statut' => 'nullable|string',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation échouée',
                    'errors' => $validator->errors()
                ], 422);
            }

            $affectation = Affectation::findOrFail($id);
            $affectation->update($request->all());
            
            // Charger les relations pour la réponse
            $affectation->load(['employe', 'estivage', 'periode']);

            return response()->json([
                'success' => true,
                'message' => 'Affectation mise à jour avec succès',
                'data' => $affectation
            ]);
        } catch (\Exception $e) {
            Log::error('Erreur lors de la mise à jour de l\'affectation: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la mise à jour de l\'affectation',
                'error' => $e->getMessage()
            ], 500);
        }
    }
    
    /**
     * Récupérer toutes les affectations groupées par appartement et période
     *
     * @return JsonResponse
     */
    public function getAffectationsTable(): JsonResponse
    {
        try {
            // Récupérer toutes les périodes
            $periodes = \App\Models\Periode::orderBy('date_debut')->get();
                
            // Récupérer tous les lieux d'estivage avec leurs places et appartements
            $estivages = \App\Models\Estivage::with(['places.appartements'])->get();
                
            // Récupérer toutes les affectations avec leurs relations
            $affectations = Affectation::with(['employe', 'place', 'periode', 'appartement'])->get();
                
            // Organiser les affectations par appartement et période
            $affectationsMap = [];
            foreach ($affectations as $affectation) {
                if ($affectation->appartement_id && $affectation->periode_id) {
                    $key = $affectation->appartement_id . '-' . $affectation->periode_id;
                    $affectationsMap[$key] = $affectation;
                }
            }
                
            return response()->json([
                'success' => true,
                'data' => [
                    'periodes' => $periodes,
                    'estivages' => $estivages,
                    'affectationsMap' => $affectationsMap
                ]
            ]);
        } catch (\Exception $e) {
            Log::error('Erreur lors de la récupération du tableau des affectations: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération du tableau des affectations',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Supprimer une affectation
     *
     * @param int $id
     * @return JsonResponse
     */
    public function destroy(int $id): JsonResponse
    {
        try {
            $affectation = Affectation::findOrFail($id);
            
            // Récupérer l'employé avant de supprimer l'affectation
            $employe = Employe::find($affectation->employe_id);

            // Mettre à jour la disponibilité de l'appartement
            if ($affectation->appartement_id && $affectation->periode_id) {
                $disponibilite = Disponibilite::firstOrNew([
                    'appartement_id' => $affectation->appartement_id,
                    'periode_id' => $affectation->periode_id
                ]);
                
                $disponibilite->est_disponible = 0; // 0 = disponible
                $disponibilite->save();
            }

            // Supprimer l'affectation
            $affectation->delete();

            // Mettre à jour le champ a_beneficie de l'employé
            if ($employe) {
                $employe->a_beneficie = 0;  // Remettre à 0 car l'affectation est supprimée
                $employe->save();
            }

            return response()->json([
                'success' => true,
                'message' => 'Affectation supprimée avec succès'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la suppression de l\'affectation',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Effectue une affectation automatique en respectant les priorités et les choix des employés
     *
     * @return JsonResponse
     */
    public function affectationAutomatique(): JsonResponse
    {
        try {
            DB::beginTransaction();
            
            // Récupérer tous les employés avec leurs choix, triés par priorité
            $employes = \App\Models\Employe::with(['type', 'choix'])
                ->whereDoesntHave('affectations')
                ->get()
                ->sortBy(function ($employe) {
                    // Définir l'ordre de priorité basé sur type_id
                    $priorites = [
                        1 => 1, // permanent
                        2 => 3, // non permanent
                        3 => 2, // retraite/decede
                        9 => 4  // autre type
                    ];

                    $typeId = $employe->type_id;
                    $beneficier = $employe->a_beneficie ? 0.5 : 0; // 0.5 pour bénéficier, 0 pour non bénéficier
                    
                    // Si le type n'est pas défini, utiliser la priorité la plus basse
                    return ($priorites[$typeId] ?? 5) + $beneficier;
                });

            $affectationsCrees = [];
            $employesNonAffectes = [];

            foreach ($employes as $employe) {
                Log::info("Traitement de l'employé: {$employe->nom} {$employe->prenom}");
                
                // Vérification supplémentaire qu'il n'a pas d'affectation
                if ($employe->affectations()->exists()) {
                    Log::info("L'employé a déjà une affectation, passage au suivant");
                    continue;
                }

                if (!$employe->choix) {
                    Log::info("Pas de choix enregistré pour l'employé");
                    $employesNonAffectes[] = [
                        'employe' => $employe,
                        'raison' => 'Pas de choix enregistré'
                    ];
                    continue;
                }

                $affecte = false;
                
                // 1. Lire les 3 choix de place de l'employé (dans l'ordre de préférence)
                $places = [
                    $employe->choix->place1,
                    $employe->choix->place2,
                    $employe->choix->place3
                ];

                // 2. Pour chaque place
                foreach ($places as $place) {
                    if (!$place) {
                        Log::info("Place non définie, passage à la suivante");
                        continue;
                    }

                    Log::info("Traitement de la place: {$place->nom}");
                    
                    // 3. Récupérer tous les appartements de cette place
                    $appartements = \App\Models\Appartement::where('place_id', $place->id)->get();
                    Log::info("Nombre d'appartements trouvés: " . $appartements->count());

                    // 4. Pour chaque période choisie (1ère → 2ème → 3ème)
                    $periodes = [
                        $employe->choix->periode1,
                        $employe->choix->periode2,
                        $employe->choix->periode3
                    ];

                    foreach ($periodes as $periode) {
                        if (!$periode) {
                            Log::info("Période non définie, passage à la suivante");
                            continue;
                        }

                        Log::info("Test de la période: {$periode->libelle}");

                        // 5. Pour chaque appartement de la place
                        foreach ($appartements as $appartement) {
                            Log::info("Vérification de l'appartement: {$appartement->id}");

                            // 6. Vérifier si cet appartement est disponible pour cette période
                            $disponibilite = \App\Models\Disponibilite::where('appartement_id', $appartement->id)
                                ->where('periode_id', $periode->id)
                                ->first();

                            if (!$disponibilite || $disponibilite->est_disponible == 0) {
                                Log::info("Appartement disponible, création de l'affectation");
                                
                                // 7. Si oui, l'associer à l'employé
                                $affectation = Affectation::create([
                                    'employe_id' => $employe->id,
                                    'place_id' => $place->id,
                                    'periode_id' => $periode->id,
                                    'appartement_id' => $appartement->id,
                                    'statut' => 'confirmé'
                                ]);

                                // Mettre à jour la disponibilité
                                if (!$disponibilite) {
                                    $disponibilite = new \App\Models\Disponibilite();
                                    $disponibilite->appartement_id = $appartement->id;
                                    $disponibilite->periode_id = $periode->id;
                                }
                                $disponibilite->est_disponible = 1;
                                $disponibilite->save();

                                // Mise à jour du champ a_beneficie
                                $employe->a_beneficie = 1;
                                $employe->save();

                                $affectationsCrees[] = $affectation->load(['employe', 'place', 'periode', 'appartement']);
                                $affecte = true;
                                Log::info("Affectation créée avec succès");
                                
                                // 8. STOP (sortir de toutes les boucles)
                                break 3;
                            } else {
                                Log::info("Appartement non disponible pour cette période");
                            }
                        }
                    }

                    // Si aucune affectation n'a été faite dans cette place, on passe à la place suivante
                    if ($affecte) {
                        break;
                    }
                }

                if (!$affecte) {
                    Log::info("Aucune affectation possible pour l'employé");
                    $employesNonAffectes[] = [
                        'employe' => $employe,
                        'raison' => 'Aucune disponibilité trouvée pour les choix'
                    ];
                }
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Affectation automatique terminée',
                'data' => [
                    'affectations_creees' => $affectationsCrees,
                    'employes_non_affectes' => $employesNonAffectes
                ]
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Erreur lors de l\'affectation automatique: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de l\'affectation automatique',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}
