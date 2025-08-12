<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Employe;
use App\Models\TypeEmploye;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Hash;

class EmployeController extends Controller
{
    /**
     * Afficher la liste de tous les employés.
     *
     * @return \Illuminate\Http\JsonResponse
     */
    public function index(): JsonResponse
    {
        $employes = Employe::with('type')->get();
        return response()->json(['success' => true, 'data' => $employes]);
    }

    /**
     * Enregistrer un nouvel employé.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'nom' => 'required|string|max:100',
            'prenom' => 'required|string|max:100',
            'matricule' => 'nullable|string|max:255',
            'type_id' => 'required|integer|exists:types_employes,id',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        $employe = Employe::create([
            'nom' => $request->nom,
            'prenom' => $request->prenom,
            'matricule' => $request->matricule,
            'type_id' => $request->type_id,
            'a_beneficie' => 1
        ]);

        // Charger la relation type pour l'inclure dans la réponse
        $employe->load('type');

        return response()->json([
            'success' => true,
            'message' => 'Employé créé avec succès',
            'data' => $employe
        ], 201);
    }

    /**
     * Afficher les détails d'un employé spécifique.
     *
     * @param  int  $id
     * @return \Illuminate\Http\JsonResponse
     */
    public function show($id): JsonResponse
    {
        $employe = Employe::with('type')->find($id);
        
        if (!$employe) {
            return response()->json([
                'success' => false,
                'message' => 'Employé non trouvé'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $employe
        ]);
    }

    /**
     * Mettre à jour les informations d'un employé.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  int  $id
     * @return \Illuminate\Http\JsonResponse
     */
    public function update(Request $request, $id): JsonResponse
    {
        $employe = Employe::find($id);
        
        if (!$employe) {
            return response()->json([
                'success' => false,
                'message' => 'Employé non trouvé'
            ], 404);
        }

        $rules = [
            'matricule' => 'required|string|max:255',
            'nom' => 'nullable|string|max:100',
            'prenom' => 'nullable|string|max:100',
            'username' => 'nullable|string|max:100|unique:employes,username,' . $id,
            'password' => 'nullable|string|min:6',
        ];

        $validator = Validator::make($request->all(), $rules);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        $dataToUpdate = [
            'matricule' => $request->matricule,
        ];

        if ($request->filled('nom')) {
            $dataToUpdate['nom'] = $request->nom;
        }

        if ($request->filled('prenom')) {
            $dataToUpdate['prenom'] = $request->prenom;
        }

        if ($request->filled('username')) {
            $dataToUpdate['username'] = $request->username;
        }

        if ($request->filled('password')) {
            $dataToUpdate['password'] = Hash::make($request->password);
        }

        $employe->update($dataToUpdate);

        // Charger la relation type pour l'inclure dans la réponse
        $employe->load('type');

        return response()->json([
            'success' => true,
            'message' => 'Employé mis à jour avec succès',
            'data' => $employe
        ]);
    }

    /**
     * Supprimer un employé.
     *
     * @param  int  $id
     * @return \Illuminate\Http\JsonResponse
     */
    public function destroy($id): JsonResponse
    {
        try {
            $employe = Employe::with('choix')->find($id);
        
        if (!$employe) {
            return response()->json([
                'success' => false,
                'message' => 'Employé non trouvé'
            ], 404);
        }

            // Vérifier si l'employé a des choix
            if ($employe->choix) {
                return response()->json([
                    'success' => false,
                    'message' => 'Impossible de supprimer cet employé car il a déjà fait des choix. Veuillez d\'abord supprimer ses choix.'
                ], 422);
            }

        $employe->delete();

        return response()->json([
            'success' => true,
            'message' => 'Employé supprimé avec succès'
        ]);
            
        } catch (\Exception $e) {
            \Log::error('Erreur lors de la suppression de l\'employé: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Une erreur est survenue lors de la suppression de l\'employé',
                'error' => $e->getMessage()
            ], 500);
        }
    }
    
    /**
     * Récupérer la liste des types d'employés.
     *
     * @return \Illuminate\Http\JsonResponse
     */
    public function getTypes(): JsonResponse
    {
        $types = TypeEmploye::all();
        return response()->json(['success' => true, 'data' => $types]);
    }
}
