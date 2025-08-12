<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Place;
use App\Models\Estivage;
use App\Models\Appartement;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class EstivageController extends Controller
{
    /**
     * Récupérer tous les lieux d'estivage
     *
     * @return JsonResponse
     */
    public function index(): JsonResponse
    {
        $estivages = Estivage::with('places')->get();
        
        return response()->json([
            'success' => true,
            'data' => $estivages
        ]);
    }

    /**
     * Créer un nouveau lieu d'estivage
     *
     * @param Request $request
     * @return JsonResponse
     */
    public function store(Request $request): JsonResponse
    {
        try {
            $validated = $request->validate([
                'nom' => 'required|string|max:100',
            ]);

            // Utiliser une transaction pour s'assurer que toutes les opérations sont effectuées ou aucune
            DB::beginTransaction();

            // Créer le lieu d'estivage
            $estivage = Estivage::create($validated);

            // Valider la transaction
            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Lieu d\'estivage créé avec succès',
                'data' => $estivage
            ], 201);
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
                'message' => 'Erreur lors de la création du lieu d\'estivage',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Récupérer un lieu d'estivage spécifique
     *
     * @param int $id
     * @return JsonResponse
     */
    public function show(int $id): JsonResponse
    {
        try {
            $estivage = Estivage::with(['places.appartements', 'appartements'])->findOrFail($id);
            
            return response()->json([
                'success' => true,
                'data' => $estivage
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Lieu d\'estivage non trouvé'
            ], 404);
        }
    }
    

    /**
     * Mettre à jour un lieu d'estivage existant
     *
     * @param Request $request
     * @param int $id
     * @return JsonResponse
     */
    public function update(Request $request, int $id): JsonResponse
    {
        try {
            $estivage = Estivage::findOrFail($id);
            
            $validated = $request->validate([
                'nom' => 'required|string|max:100',
            ]);

            // Utiliser une transaction pour s'assurer que toutes les opérations sont effectuées ou aucune
            DB::beginTransaction();

            // Vérifier si le nombre d'appartements a changé
            $oldNbAppartements = $estivage->nb_appartements;
            
            // Mettre à jour le lieu d'estivage
            $estivage->update($validated);
            
            // Si le nombre d'appartements a changé, mettre à jour les appartements
            if ($oldNbAppartements != $estivage->nb_appartements) {
                $this->updateAppartements($estivage, $oldNbAppartements);
            }

            // Valider la transaction
            DB::commit();
            
            return response()->json([
                'success' => true,
                'message' => 'Lieu d\'estivage et appartements mis à jour avec succès',
                'data' => $estivage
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
                'message' => 'Lieu d\'estivage non trouvé ou erreur lors de la mise à jour',
                'error' => $e->getMessage()
            ], 404);
        }
    }

    /**
     * Supprimer un lieu d'estivage
     *
     * @param int $id
     * @return JsonResponse
     */
    public function destroy(int $id): JsonResponse
    {
        try {
            Log::info('Début de la suppression de l\'estivage', ['id' => $id]);
            
            // Utiliser une transaction pour s'assurer que toutes les opérations sont effectuées ou aucune
            DB::beginTransaction();
            
            $estivage = Estivage::findOrFail($id);
            Log::info('Estivage trouvé', ['id' => $estivage->id, 'nom' => $estivage->nom]);
            
            // La suppression de l'estivage va automatiquement déclencher la suppression
            // des places et des appartements grâce au boot() dans le modèle
            $estivage->delete();
            
            Log::info('Estivage supprimé avec succès', ['id' => $id]);
            
            // Valider la transaction
            DB::commit();
            
            return response()->json([
                'success' => true,
                'message' => 'Lieu d\'estivage et ses dépendances supprimés avec succès'
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Erreur lors de la suppression de l\'estivage', [
                'id' => $id,
                'error' => $e->getMessage()
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la suppression du lieu d\'estivage',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Supprimer tous les lieux d'estivage et leurs places associées
     *
     * @return JsonResponse
     */
    public function deleteAll(): JsonResponse
    {
        try {
            DB::beginTransaction();
            
            // Log du début de l'opération
            Log::info('Début de la suppression de tous les lieux d\'estivage');
            
            // Vérifier s'il y a des choix d'employés liés aux estivages
            $choixCount = \App\Models\ChoixEmploye::count();
            if ($choixCount > 0) {
                DB::rollBack();
                return response()->json([
                    'success' => false,
                    'message' => 'Impossible de supprimer les lieux d\'estivage car il existe des choix d\'employés. Veuillez d\'abord supprimer tous les choix.'
                ], 422);
            }

            // Vérifier s'il y a des affectations liées aux places
            $affectationsCount = \App\Models\Affectation::count();
            if ($affectationsCount > 0) {
                DB::rollBack();
                return response()->json([
                    'success' => false,
                    'message' => 'Impossible de supprimer les lieux d\'estivage car il existe des affectations. Veuillez d\'abord supprimer toutes les affectations.'
                ], 422);
            }
            
            // Compter le nombre d'enregistrements avant la suppression
            $estivagesCount = Estivage::count();
            $placesCount = Place::count();
            $appartementsCount = \App\Models\Appartement::count();
            
            Log::info("Nombre de lieux d'estivage avant suppression: {$estivagesCount}");
            Log::info("Nombre de places avant suppression: {$placesCount}");
            Log::info("Nombre d'appartements avant suppression: {$appartementsCount}");

            // 1. Supprimer d'abord les disponibilités des appartements
            \App\Models\Disponibilite::query()->delete();

            // 2. Supprimer tous les appartements
            \App\Models\Appartement::query()->delete();
            
            // 3. Supprimer toutes les places
            Place::query()->delete();
            
            // 4. Enfin, supprimer tous les lieux d'estivage
            Estivage::query()->delete();
            
            // Vérifier le nombre d'enregistrements après la suppression
            $estivagesCountAfter = Estivage::count();
            $placesCountAfter = Place::count();
            $appartementsCountAfter = \App\Models\Appartement::count();
            
            Log::info("Nombre de lieux d'estivage après suppression: {$estivagesCountAfter}");
            Log::info("Nombre de places après suppression: {$placesCountAfter}");
            Log::info("Nombre d'appartements après suppression: {$appartementsCountAfter}");
            
            DB::commit();
            
            Log::info('Suppression terminée avec succès');
            
            return response()->json([
                'success' => true,
                'message' => 'Tous les lieux d\'estivage et leurs dépendances ont été supprimés avec succès',
                'data' => [
                    'estivages_supprimes' => $estivagesCount - $estivagesCountAfter,
                    'places_supprimees' => $placesCount - $placesCountAfter,
                    'appartements_supprimes' => $appartementsCount - $appartementsCountAfter
                ]
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            
            Log::error('Erreur lors de la suppression des lieux d\'estivage', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la suppression des lieux d\'estivage: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Récupérer tous les appartements pour un lieu d'estivage spécifique
     *
     * @param int $estivageId
     * @return JsonResponse
     */
    public function getAppartements(int $placeId): JsonResponse
    {
        try {
            $place = Place::findOrFail($placeId);
            $appartements = $place->appartements()->get();
            
            return response()->json([
                'success' => true,
                'data' => $appartements
            ]);
        } catch (\Exception $e) {
            Log::error('Erreur lors de la récupération des appartements: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des appartements',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}
