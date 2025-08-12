<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\TypeEmploye;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class TypeEmployeController extends Controller
{
    /**
     * Afficher la liste de tous les types d'employés.
     *
     * @return \Illuminate\Http\JsonResponse
     */
    public function index(): JsonResponse
    {
        $typesEmployes = TypeEmploye::all();
        return response()->json(['success' => true, 'data' => $typesEmployes]);
    }

    /**
     * Enregistrer un nouveau type d'employé.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'libelle' => 'required|string|max:100|unique:types_employes,libelle',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        $typeEmploye = TypeEmploye::create([
            'libelle' => $request->libelle,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Type d\'employé créé avec succès',
            'data' => $typeEmploye
        ], 201);
    }

    /**
     * Afficher les détails d'un type d'employé spécifique.
     *
     * @param  int  $id
     * @return \Illuminate\Http\JsonResponse
     */
    public function show($id): JsonResponse
    {
        $typeEmploye = TypeEmploye::find($id);
        
        if (!$typeEmploye) {
            return response()->json([
                'success' => false,
                'message' => 'Type d\'employé non trouvé'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $typeEmploye
        ]);
    }

    /**
     * Mettre à jour les informations d'un type d'employé.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  int  $id
     * @return \Illuminate\Http\JsonResponse
     */
    public function update(Request $request, $id): JsonResponse
    {
        $typeEmploye = TypeEmploye::find($id);
        
        if (!$typeEmploye) {
            return response()->json([
                'success' => false,
                'message' => 'Type d\'employé non trouvé'
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'libelle' => 'required|string|max:100|unique:types_employes,libelle,' . $id,
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        $typeEmploye->update([
            'libelle' => $request->libelle,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Type d\'employé mis à jour avec succès',
            'data' => $typeEmploye
        ]);
    }

    /**
     * Supprimer un type d'employé.
     *
     * @param  int  $id
     * @return \Illuminate\Http\JsonResponse
     */
    public function destroy($id): JsonResponse
    {
        $typeEmploye = TypeEmploye::find($id);
        
        if (!$typeEmploye) {
            return response()->json([
                'success' => false,
                'message' => 'Type d\'employé non trouvé'
            ], 404);
        }

        // Vérifier si le type est utilisé par des employés
        if ($typeEmploye->employes()->count() > 0) {
            return response()->json([
                'success' => false,
                'message' => 'Ce type d\'employé est utilisé par des employés et ne peut pas être supprimé'
            ], 400);
        }

        $typeEmploye->delete();

        return response()->json([
            'success' => true,
            'message' => 'Type d\'employé supprimé avec succès'
        ]);
    }
}
