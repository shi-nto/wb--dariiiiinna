<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ChoixEmploye;
use App\Models\Employe;
use App\Models\Estivage;
use App\Models\Periode;
use App\Models\Place;
use App\Models\Affectation;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class ChoixEmployeController extends Controller
{
    /**
     * Récupérer tous les choix d'employés
     *
     * @param Request $request
     * @return JsonResponse
     */
    public function index(Request $request): JsonResponse
    {
        try {
            $perPage = $request->query('per_page', 5);
            $page = $request->query('page', 1);
            
            // Construire la requête de base avec les relations
            $query = ChoixEmploye::with([
                'employe.type',
                'place1',
                'place2',
                'place3',
                'periode1',
                'periode2',
                'periode3',
                'estivage'
            ]);
            
            // Appliquer les filtres
            if ($request->has('employe_id')) {
                $query->where('employe_id', $request->query('employe_id'));
            }
            
            if ($request->has('type_id')) {
                $query->whereHas('employe', function($q) use ($request) {
                    $q->where('type_id', $request->query('type_id'));
                });
                }
                
            if ($request->has('place_id')) {
                $placeId = $request->query('place_id');
                $query->where(function($q) use ($placeId) {
                    $q->where('place_1_id', $placeId)
                      ->orWhere('place_2_id', $placeId)
                      ->orWhere('place_3_id', $placeId);
                });
                }
                
            if ($request->has('periode_id')) {
                $periodeId = $request->query('periode_id');
                $query->where(function($q) use ($periodeId) {
                    $q->where('periode_1_id', $periodeId)
                      ->orWhere('periode_2_id', $periodeId)
                      ->orWhere('periode_3_id', $periodeId);
                });
                }
                
            // Paginer les résultats
            $choixEmployes = $query->paginate($perPage);
            
            return response()->json([
                'success' => true,
                'data' => $choixEmployes->items(),
                'meta' => [
                    'total' => $choixEmployes->total(),
                    'per_page' => $choixEmployes->perPage(),
                    'current_page' => $choixEmployes->currentPage(),
                    'last_page' => $choixEmployes->lastPage(),
                    'from' => $choixEmployes->firstItem(),
                    'to' => $choixEmployes->lastItem(),
                ]
            ]);
        } catch (\Exception $e) {
            Log::error('Erreur lors de la récupération des choix employés: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des choix des employés',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Créer un nouveau choix d'employé
     *
     * @param Request $request
     * @return JsonResponse
     */
    public function store(Request $request): JsonResponse
    {
        try {
            // Log détaillé des données reçues
            Log::info('Données reçues dans ChoixEmployeController.store', $request->all());
            
            // Valider les données reçues
            $validated = $request->validate([
                'employe_id' => 'required|exists:employes,id',
                'place_1_id' => 'required|exists:places,id',
                'place_2_id' => 'nullable|exists:places,id',
                'place_3_id' => 'nullable|exists:places,id',
                'periode_1_id' => 'required|exists:periodes,id',
                'periode_2_id' => 'required|exists:periodes,id',
                'periode_3_id' => 'required|exists:periodes,id',
                'estivage_1_id' => 'required|exists:estivages,id',
                'estivage_2_id' => 'nullable|exists:estivages,id',
                'estivage_3_id' => 'nullable|exists:estivages,id'
            ]);

            // Vérifier si l'employé a déjà fait ses choix
            $existingChoix = ChoixEmploye::where('employe_id', $validated['employe_id'])->first();
            if ($existingChoix) {
                return response()->json([
                    'success' => false,
                    'message' => 'Vous avez déjà soumis vos choix d\'estivage.',
                    'data' => $existingChoix
                ], 422);
            }

            // Vérifier uniquement les doublons de périodes
            $periodes = [
                $validated['periode_1_id'],
                $validated['periode_2_id'],
                $validated['periode_3_id']
            ];
            
            if (count($periodes) !== count(array_unique($periodes))) {
                return response()->json([
                    'success' => false,
                    'message' => 'Les périodes sélectionnées doivent être différentes',
                    'errors' => ['periodes' => ['Vous ne pouvez pas sélectionner la même période plusieurs fois']]
                ], 422);
            }

            // Vérifier si l'appartement spécifié est disponible
            $disponibilite = \App\Models\Disponibilite::where('appartement_id', $validated['place_1_id'])
                ->where('periode_id', $validated['periode_1_id'])
                ->first();

            if ($disponibilite && $disponibilite->est_disponible == 1) {
                return response()->json([
                    'success' => false,
                    'message' => 'L\'appartement sélectionné n\'est pas disponible pour cette période.'
                ], 422);
            }

            // Créer le choix d'employé
            $choixEmploye = ChoixEmploye::create($validated);

            return response()->json([
                'success' => true,
                'message' => 'Choix d\'employé créé avec succès',
                'data' => $choixEmploye
            ], 201);
        } catch (\Exception $e) {
            Log::error('Exception dans ChoixEmployeController.store', [
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la création du choix d\'employé',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Récupérer un choix d'employé spécifique
     *
     * @param int $id
     * @return JsonResponse
     */
    public function show($id): JsonResponse
    {
        try {
            $choixEmploye = ChoixEmploye::with([
                'employe.type',
                'place1',
                'place2',
                'place3',
                'periode1',
                'periode2',
                'periode3',
                'estivage'
            ])->findOrFail($id);

            return response()->json([
                'success' => true,
                'data' => $choixEmploye
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Choix d\'employé non trouvé'
            ], 404);
        }
    }

    /**
     * Récupérer le choix d'un employé spécifique par son ID
     *
     * @param int $employeId
     * @return JsonResponse
     */
    public function getByEmployeId($employeId): JsonResponse
    {
        try {
            $choixEmploye = ChoixEmploye::with([
                'employe.type',
                'place1',
                'place2',
                'place3',
                'periode1',
                'periode2',
                'periode3',
                'estivage'
            ])->where('employe_id', $employeId)->first();

            if (!$choixEmploye) {
                return response()->json([
                    'success' => false,
                    'message' => 'Aucun choix trouvé pour cet employé'
                ], 404);
            }

            return response()->json([
                'success' => true,
                'data' => $choixEmploye
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération du choix de l\'employé',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Mettre à jour un choix d'employé existant
     *
     * @param Request $request
     * @param int $id
     * @return JsonResponse
     */
    public function update(Request $request, int $id): JsonResponse
    {
        try {
            $choixEmploye = ChoixEmploye::findOrFail($id);

            // Valider les données reçues
            $validated = $request->validate([
                'employe_id' => 'required|exists:employes,id',
                'place_1_id' => 'required|exists:places,id',
                'place_2_id' => 'nullable|exists:places,id',
                'place_3_id' => 'nullable|exists:places,id',
                'periode_1_id' => 'required|exists:periodes,id',
                'periode_2_id' => 'required|exists:periodes,id',
                'periode_3_id' => 'required|exists:periodes,id',
                'estivage_id' => 'required|exists:estivages,id'
            ], [
                'place_2_id.exists' => 'La place 2 doit exister dans la base de données',
                'place_3_id.exists' => 'La place 3 doit exister dans la base de données'
            ]);

            // Vérifier que les places sont différentes
            if ($validated['place_1_id'] === $validated['place_2_id'] || 
                $validated['place_1_id'] === $validated['place_3_id'] || 
                $validated['place_2_id'] === $validated['place_3_id']) {
                return response()->json([
                    'success' => false,
                    'message' => 'Les places doivent être différentes'
                ], 422);
            }

            // Vérifier que les périodes sont différentes
            if ($validated['periode_1_id'] === $validated['periode_2_id'] || 
                $validated['periode_1_id'] === $validated['periode_3_id'] || 
                $validated['periode_2_id'] === $validated['periode_3_id']) {
                return response()->json([
                    'success' => false,
                    'message' => 'Les périodes doivent être différentes'
                ], 422);
            }

            // Utiliser une transaction pour s'assurer que toutes les opérations sont effectuées ou aucune
            DB::beginTransaction();
            
            // Mettre à jour le choix d'employé
            $choixEmploye->update($validated);
            
            // Valider la transaction
            DB::commit();
            
            return response()->json([
                'success' => true,
                'message' => 'Choix d\'employé mis à jour avec succès',
                'data' => $choixEmploye
            ]);
        } catch (ValidationException $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Erreur de validation',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Choix d\'employé non trouvé ou erreur lors de la mise à jour',
                'error' => $e->getMessage()
            ], 404);
        }
    }

    /**
     * Supprimer un choix d'employé
     *
     * @param int $id
     * @return JsonResponse
     */
    public function destroy(int $id): JsonResponse
    {
        try {
            // Commencer une transaction
            DB::beginTransaction();

            // Rechercher le choix avec ses relations
            $choixEmploye = ChoixEmploye::with(['employe'])->findOrFail($id);
            
            // Récupérer l'employe_id
            $employeId = $choixEmploye->employe_id;

            // Logger les informations avant la suppression
            Log::info('Début de la suppression du choix et de l\'affectation', [
                'choix_id' => $id,
                'employe_id' => $employeId
            ]);

            // Récupérer l'affectation avant de la supprimer pour avoir accès à ses données
            $affectation = Affectation::where('employe_id', $employeId)->first();

            if ($affectation) {
                // Mettre à jour la disponibilité de l'appartement à 0 (disponible)
                if ($affectation->appartement_id && $affectation->periode_id) {
                    $disponibilite = \App\Models\Disponibilite::firstOrNew([
                        'appartement_id' => $affectation->appartement_id,
                        'periode_id' => $affectation->periode_id
                    ]);
                    
                    $disponibilite->est_disponible = 0; // 0 = disponible
                    $disponibilite->save();
                }

                // Supprimer l'affectation
                $affectation->delete();
            }

            // Mettre à jour le champ a_beneficie de l'employé à 0
            $employe = Employe::find($employeId);
            if ($employe) {
                $employe->a_beneficie = 0;
                $employe->save();
            }

            // Supprimer le choix
            $choixEmploye->delete();

            // Valider la transaction
            DB::commit();

            // Logger le succès
            Log::info('Suppression réussie', [
                'choix_id' => $id,
                'employe_id' => $employeId,
                'affectation_supprimee' => $affectation ? 'Oui' : 'Non'
            ]);
            
            return response()->json([
                'success' => true,
                'message' => 'Choix d\'employé et affectation associée supprimés avec succès',
                'data' => [
                    'choix_id' => $id,
                    'employe_id' => $employeId,
                    'affectation_supprimee' => $affectation ? true : false
                ]
            ]);
        } catch (\Exception $e) {
            // En cas d'erreur, annuler la transaction
            DB::rollBack();

            // Logger l'erreur
            Log::error('Erreur lors de la suppression du choix et de l\'affectation', [
                'choix_id' => $id,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la suppression',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Supprimer tous les choix d'employés et leurs affectations associées
     *
     * @return JsonResponse
     */
    public function deleteAll(): JsonResponse
    {
        try {
            DB::beginTransaction();
            
            // Log du début de l'opération
            Log::info('Début de la suppression de tous les choix et affectations');
            
            // Compter le nombre d'enregistrements avant la suppression
            $choixCount = ChoixEmploye::count();
            $affectationsCount = \App\Models\Affectation::count();
            
            Log::info("Nombre de choix avant suppression: {$choixCount}");
            Log::info("Nombre d'affectations avant suppression: {$affectationsCount}");

            // Récupérer toutes les affectations pour avoir les informations des appartements
            $affectations = \App\Models\Affectation::all();
            
            // Collecter tous les couples appartement_id/periode_id
            $disponibilites = [];
            foreach ($affectations as $affectation) {
                if ($affectation->appartement_id && $affectation->periode_id) {
                    $disponibilites[] = [
                        'appartement_id' => $affectation->appartement_id,
                        'periode_id' => $affectation->periode_id
                    ];
                }
            }
            
            // Mettre à jour toutes les disponibilités concernées à 0
            foreach ($disponibilites as $dispo) {
                \App\Models\Disponibilite::updateOrCreate(
                    [
                        'appartement_id' => $dispo['appartement_id'],
                        'periode_id' => $dispo['periode_id']
                    ],
                    ['est_disponible' => 0]
                );
            }

            // Supprimer toutes les affectations
            \App\Models\Affectation::query()->delete();
            
            // Supprimer tous les choix d'employés
            ChoixEmploye::query()->delete();
            
            // Vérifier le nombre d'enregistrements après la suppression
            $choixCountAfter = ChoixEmploye::count();
            $affectationsCountAfter = \App\Models\Affectation::count();
            
            Log::info("Nombre de choix après suppression: {$choixCountAfter}");
            Log::info("Nombre d'affectations après suppression: {$affectationsCountAfter}");
            
            DB::commit();
            
            Log::info('Suppression terminée avec succès');
            
            return response()->json([
                'success' => true,
                'message' => 'Tous les choix et affectations ont été supprimés avec succès',
                'data' => [
                    'choix_supprimes' => $choixCount - $choixCountAfter,
                    'affectations_supprimees' => $affectationsCount - $affectationsCountAfter,
                    'disponibilites_mises_a_jour' => count($disponibilites)
                ]
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            
            Log::error('Erreur lors de la suppression des choix et affectations', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la suppression des choix et affectations',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}
