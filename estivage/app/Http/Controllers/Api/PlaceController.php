<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Place;
use App\Models\Appartement;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;

class PlaceController extends Controller
{
    /**
     * Afficher une liste de toutes les places avec pagination.
     *
     * @return JsonResponse
     */
    public function index(): JsonResponse
    {
        try {
            // Vérifier si la table places existe et contient des données
            Log::info('Vérification de la table places');
            
            // Récupérer toutes les places avec leurs appartements
            $places = Place::with(['estivage', 'appartements'])->get();
            
            // Log pour débogage
            Log::info('Places récupérées:', [
                'count' => $places->count(),
                'places' => $places->toArray()
            ]);
            
            // Renvoyer une réponse simplifiée sans pagination
            return response()->json([
                'success' => true,
                'data' => $places,
                'current_page' => 1,
                'last_page' => 1,
                'total' => $places->count(),
                'per_page' => $places->count()
            ]);
        } catch (\Exception $e) {
            Log::error('Erreur lors de la récupération des places: ' . $e->getMessage());
            Log::error('Trace: ' . $e->getTraceAsString());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des places: ' . $e->getMessage(),
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Récupérer les places pour un lieu d'estivage spécifique.
     *
     * @param int $estivageId
     * @return JsonResponse
     */
    public function getByEstivage(int $estivageId): JsonResponse
    {
        try {
            $places = Place::where('estivage_id', $estivageId)->get();
            
            return response()->json([
                'success' => true,
                'data' => $places
            ]);
        } catch (\Exception $e) {
            Log::error('Erreur lors de la récupération des places pour l\'estivage: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des places pour l\'estivage',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Enregistrer une nouvelle place.
     *
     * @param Request $request
     * @return JsonResponse
     */
    public function store(Request $request): JsonResponse
    {
        try {
            // Log des données reçues pour débogage
            Log::info('Données reçues pour création de place:', $request->all());
            
            // Vérifier si la table places a les colonnes nécessaires
            $columns = \DB::getSchemaBuilder()->getColumnListing('places');
            Log::info('Colonnes de la table places:', $columns);
            
            // Valider les données de la requête
            $validator = \Illuminate\Support\Facades\Validator::make($request->all(), [
                'estivage_id' => 'required|exists:estivages,id',
                'nom' => 'required|string|max:255',
                'nom_appartement' => 'required|string|max:255',
                'nb_appartements' => 'required|integer|min:1',
                'prix' => 'required|numeric|min:0',
            ]);
            
            if ($validator->fails()) {
                Log::error('Validation échouée:', $validator->errors()->toArray());
                return response()->json([
                    'success' => false,
                    'message' => 'Erreur de validation',
                    'errors' => $validator->errors()
                ], 422);
            }
            
            $validated = $validator->validated();
            
            // Créer la place
            $place = new Place();
            $place->estivage_id = $validated['estivage_id'];
            $place->nom = $validated['nom'];
            $place->nom_appartement = $validated['nom_appartement'];
            
            // Vérifier si les colonnes existent avant d'assigner les valeurs
            if (in_array('prix', $columns)) {
                $place->prix = $validated['prix'];
            }
            
            if (in_array('nb_appartements', $columns)) {
                $place->nb_appartements = $validated['nb_appartements'];
            }
            
            $place->save();
            
            Log::info('Place créée avec succès:', ['id' => $place->id]);

            // Créer les appartements pour cette place
            $nbAppartements = $validated['nb_appartements'];
            
            try {
                for ($i = 1; $i <= $nbAppartements; $i++) {
                    // Créer un appartement avec l'ID de l'estivage et le numéro d'appartement
                    $appartement = Appartement::create([
                        'place_id' => $place->id,
                        'numero_appartement' => $i
                    ]);
                    
                    Log::info('Appartement créé:', [
                        'id' => $appartement->id,
                        'estivage_id' => $appartement->estivage_id,
                        'numero_appartement' => $appartement->numero_appartement
                    ]);
                }
                Log::info('Appartements créés avec succès pour la place ' . $place->id);
            } catch (\Exception $e) {
                Log::error('Erreur lors de la création des appartements: ' . $e->getMessage());
                Log::error('Trace: ' . $e->getTraceAsString());
                // Ne pas échouer complètement si la création des appartements échoue
            }

            // Ne pas charger la relation appartements car elle utilise place_id qui n'existe pas
            return response()->json([
                'success' => true,
                'message' => 'Place créée avec succès',
                'data' => $place
            ], 201);
        } catch (\Exception $e) {
            Log::error('Erreur lors de la création de la place: ' . $e->getMessage());
            Log::error('Trace: ' . $e->getTraceAsString());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la création de la place',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Afficher une place spécifique.
     *
     * @param int $id
     * @return JsonResponse
     */
    public function show(int $id): JsonResponse
    {
        try {
            Log::info('Récupération de la place avec ID: ' . $id);
            
            $place = Place::with(['estivage', 'appartements'])->findOrFail($id);
            Log::info('Place trouvée:', $place->toArray());
            
            // S'assurer que les appartements sont bien chargés
            $appartements = $place->appartements()->get();
            Log::info('Appartements trouvés:', ['count' => $appartements->count(), 'appartements' => $appartements->toArray()]);
            
            // Ajouter explicitement les appartements à la réponse
            $response = [
                'success' => true,
                'data' => array_merge($place->toArray(), [
                    'appartements' => $appartements
                ])
            ];
            
            Log::info('Réponse finale:', $response);
            
            return response()->json($response);
        } catch (\Exception $e) {
            Log::error('Erreur lors de la récupération de la place: ' . $e->getMessage());
            Log::error('Trace: ' . $e->getTraceAsString());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération de la place',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Mettre à jour une place spécifique.
     *
     * @param Request $request
     * @param int $id
     * @return JsonResponse
     */
    public function update(Request $request, int $id): JsonResponse
    {
        try {
            // Trouver la place
            $place = Place::findOrFail($id);
            
            Log::info('Mise à jour de la place:', [
                'id' => $id,
                'données reçues' => $request->all()
            ]);
            
            // Valider les données de la requête
            $validated = $request->validate([
                'nom' => 'required|string|max:255',
                'nom_appartement' => 'required|string|max:255',
                'prix' => 'required|numeric|min:0',
                'nb_appartements' => 'required|integer|min:1'
            ]);
            
            Log::info('Données validées:', $validated);
            
            // Utiliser une transaction pour s'assurer que toutes les opérations sont effectuées ou aucune
            DB::beginTransaction();

            try {
                // Mettre à jour la place avec toutes les données validées
                $place->update($validated);
                
                Log::info('Place mise à jour:', $place->toArray());

                // Gérer les appartements
                $currentCount = $place->appartements()->count();
                $newCount = $validated['nb_appartements'];
                
                Log::info('Gestion des appartements:', [
                    'nombre actuel' => $currentCount,
                    'nouveau nombre' => $newCount
                ]);

                if ($newCount > $currentCount) {
                    // Ajouter de nouveaux appartements
                    for ($i = $currentCount + 1; $i <= $newCount; $i++) {
                        Appartement::create([
                            'place_id' => $place->id,
                            'numero_appartement' => $i
                        ]);
                    }
                    Log::info('Appartements ajoutés:', [
                        'nombre ajouté' => $newCount - $currentCount
                    ]);
                } elseif ($newCount < $currentCount) {
                    // Supprimer les appartements excédentaires
                    $place->appartements()
                        ->orderByDesc('numero_appartement')
                        ->limit($currentCount - $newCount)
                        ->delete();
                    Log::info('Appartements supprimés:', [
                        'nombre supprimé' => $currentCount - $newCount
                    ]);
                }

                DB::commit();

                // Recharger la place avec ses relations pour la réponse
                $place = $place->fresh(['estivage', 'appartements']);
                
                Log::info('Données finales de la place:', $place->toArray());

            return response()->json([
                'success' => true,
                'message' => 'Place mise à jour avec succès',
                    'data' => $place
                ]);
            } catch (\Exception $e) {
                DB::rollBack();
                Log::error('Erreur lors de la mise à jour:', [
                    'message' => $e->getMessage(),
                    'trace' => $e->getTraceAsString()
            ]);
                throw $e;
            }
        } catch (\Exception $e) {
            Log::error('Erreur lors de la mise à jour de la place: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la mise à jour de la place',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Supprimer une place spécifique.
     *
     * @param int $id
     * @return JsonResponse
     */
    public function destroy(int $id): JsonResponse
    {
        try {
            // Utiliser une transaction pour s'assurer que toutes les opérations sont effectuées ou aucune
            DB::beginTransaction();

            $place = Place::findOrFail($id);
            
            // Supprimer d'abord tous les appartements associés
            $place->appartements()->delete();
            
            // Ensuite supprimer la place
            $place->delete();

            // Si tout s'est bien passé, valider la transaction
            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Place et appartements associés supprimés avec succès'
            ]);
        } catch (\Exception $e) {
            // En cas d'erreur, annuler la transaction
            DB::rollBack();
            
            Log::error('Erreur lors de la suppression de la place: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la suppression de la place',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Récupérer les appartements d'une place
     *
     * @param int $placeId
     * @return JsonResponse
     */
    public function getAppartements(int $placeId): JsonResponse
    {
        try {
            $place = Place::findOrFail($placeId);
            $appartements = $place->appartements()
                ->with('place') // Charger la relation place pour chaque appartement
                ->get();
            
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
