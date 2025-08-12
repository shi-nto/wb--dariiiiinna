<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Periode;
use App\Models\ChoixEmploye;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Facades\DB;
use Illuminate\Database\QueryException;

class PeriodeController extends Controller
{
    /**
     * Récupérer toutes les périodes d'estivage
     *
     * @return JsonResponse
     */
    public function index(): JsonResponse
    {
        $periodes = Periode::all();
        
        return response()->json([
            'success' => true,
            'data' => $periodes
        ]);
    }

    /**
     * Créer une nouvelle période d'estivage
     *
     * @param Request $request
     * @return JsonResponse
     */
    public function store(Request $request): JsonResponse
    {
        try {
            $validated = $request->validate([
                'libelle' => 'required|string|max:50',
                'date_debut' => 'required|date',
                'date_fin' => 'required|date|after_or_equal:date_debut',
            ]);

            $periode = Periode::create($validated);

            return response()->json([
                'success' => true,
                'message' => 'Période créée avec succès',
                'data' => $periode
            ], 201);
        } catch (ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur de validation',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la création de la période',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Récupérer une période spécifique
     *
     * @param int $id
     * @return JsonResponse
     */
    public function show(int $id): JsonResponse
    {
        try {
            $periode = Periode::findOrFail($id);
            
            return response()->json([
                'success' => true,
                'data' => $periode
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Période non trouvée'
            ], 404);
        }
    }

    /**
     * Mettre à jour une période existante
     *
     * @param Request $request
     * @param int $id
     * @return JsonResponse
     */
    public function update(Request $request, int $id): JsonResponse
    {
        try {
            $periode = Periode::findOrFail($id);
            $validated = $request->validate([
                'libelle' => 'required|string|max:50',
                'date_debut' => 'required|date',
                'date_fin' => 'required|date|after_or_equal:date_debut',
            ]);

            $periode->update($validated);
            
            return response()->json([
                'success' => true,
                'message' => 'Période mise à jour avec succès',
                'data' => $periode
            ]);
        } catch (ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur de validation',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Période non trouvée ou erreur lors de la mise à jour',
                'error' => $e->getMessage()
            ], 404);
        }
    }

    /**
     * Supprimer une période
     *
     * @param int $id
     * @return JsonResponse
     */
    public function destroy(int $id): JsonResponse
    {
        try {
            // Commencer une transaction pour assurer l'intégrité des données
            DB::beginTransaction();
            
            // Vérifier si la période existe
            $periode = Periode::findOrFail($id);
            
            // Vérifier si des choix d'employés font référence à cette période
            $choixCount = ChoixEmploye::where('periode_1_id', $id)
                ->orWhere('periode_2_id', $id)
                ->orWhere('periode_3_id', $id)
                ->count();
            
            if ($choixCount > 0) {
                // Supprimer d'abord les références dans les choix d'employés
                ChoixEmploye::where('periode_1_id', $id)
                    ->orWhere('periode_2_id', $id)
                    ->orWhere('periode_3_id', $id)
                    ->update([
                        'periode_1_id' => DB::raw("CASE WHEN periode_1_id = $id THEN NULL ELSE periode_1_id END"),
                        'periode_2_id' => DB::raw("CASE WHEN periode_2_id = $id THEN NULL ELSE periode_2_id END"),
                        'periode_3_id' => DB::raw("CASE WHEN periode_3_id = $id THEN NULL ELSE periode_3_id END")
                    ]);
            }
            
            // Supprimer la période
            $periode->delete();
            
            // Valider la transaction
            DB::commit();
            
            return response()->json([
                'success' => true,
                'message' => 'Période supprimée avec succès'
            ]);
        } catch (QueryException $e) {
            // Annuler la transaction en cas d'erreur
            DB::rollBack();
            
            // Vérifier si l'erreur est liée à une contrainte de clé étrangère
            if ($e->getCode() == 23000) { // Code d'erreur MySQL pour violation de contrainte
                return response()->json([
                    'success' => false,
                    'message' => 'Impossible de supprimer cette période car elle est utilisée par des employés',
                    'error' => $e->getMessage()
                ], 409); // Conflict
            }
            
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la suppression de la période',
                'error' => $e->getMessage()
            ], 500);
        } catch (\Exception $e) {
            // Annuler la transaction en cas d'erreur
            DB::rollBack();
            
            return response()->json([
                'success' => false,
                'message' => 'Période non trouvée ou erreur lors de la suppression',
                'error' => $e->getMessage()
            ], 404);
        }
    }
}
