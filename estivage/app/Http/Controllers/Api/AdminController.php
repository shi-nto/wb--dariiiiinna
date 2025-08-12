<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Admin;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class AdminController extends Controller
{
    /**
     * Afficher la liste des administrateurs
     *
     * @return \Illuminate\Http\JsonResponse
     */
    public function index()
    {
        try {
            $admins = Admin::all();
            
            // Ajouter un attribut pour indiquer si l'administrateur est protégé
            $admins = $admins->map(function ($admin) {
                $admin->is_protected = ($admin->username === 'admin');
                return $admin;
            });
            
            return response()->json([
                'success' => true,
                'data' => $admins
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des administrateurs',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Enregistrer un nouvel administrateur
     *
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'username' => 'required|string|unique:admins',
            'password' => 'required|string|min:6',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur de validation',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            // Utiliser DB::table au lieu du modèle pour éviter les timestamps
            $admin = DB::table('admins')->insert([
                'username' => $request->username,
                'password' => Hash::make($request->password),
                'role' => $request->role ?? 'admin'
            ]);

            // Récupérer l'admin créé pour la réponse
            $createdAdmin = DB::table('admins')
                ->where('username', $request->username)
                ->first();

        return response()->json([
            'success' => true,
            'message' => 'Administrateur créé avec succès',
                'data' => $createdAdmin
        ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la création de l\'administrateur',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Afficher un administrateur spécifique
     *
     * @param  int  $id
     * @return \Illuminate\Http\JsonResponse
     */
    public function show($id)
    {
        $admin = Admin::find($id);
        
        if (!$admin) {
            return response()->json([
                'success' => false,
                'message' => 'Administrateur non trouvé'
            ], 404);
        }

        // Ajouter un attribut pour indiquer si l'administrateur est protégé
        $admin->is_protected = ($admin->username === 'admin');

        return response()->json([
            'success' => true,
            'data' => $admin
        ]);
    }

    /**
     * Mettre à jour un administrateur
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  int  $id
     * @return \Illuminate\Http\JsonResponse
     */
    public function update(Request $request, $id)
    {
        try {
        $admin = Admin::find($id);
        
        if (!$admin) {
            return response()->json([
                'success' => false,
                'message' => 'Administrateur non trouvé'
            ], 404);
        }

        // Vérifier si c'est l'admin principal (username = admin)
        if ($admin->username === 'admin') {
            // Vérifier si l'utilisateur connecté est l'admin principal
            $currentUser = Auth::guard('api')->user();
            if (!$currentUser || $currentUser->id !== $admin->id) {
                return response()->json([
                    'success' => false,
                    'message' => 'Vous n\'avez pas les droits pour modifier le super administrateur',
                    'protected' => true
                ], 403);
            }
        }

        $rules = [
            'username' => 'required|string|unique:admins,username,' . $id,
        ];

        // Ajouter la validation du mot de passe uniquement s'il est fourni
        if ($request->has('password') && !empty($request->password)) {
                $rules['password'] = 'required|string|min:6';
        }

        $validator = Validator::make($request->all(), $rules);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur de validation',
                'errors' => $validator->errors()
            ], 422);
        }

            // Mettre à jour le nom d'utilisateur
        $admin->username = $request->username;
        
        // Mettre à jour le mot de passe uniquement s'il est fourni
        if ($request->has('password') && !empty($request->password)) {
            $admin->password = Hash::make($request->password);
        }
        
        // Mettre à jour le rôle s'il est fourni
        if ($request->has('role') && !empty($request->role)) {
            // Si c'est l'admin principal, ne pas permettre de changer le rôle
            if ($admin->username === 'admin' && $request->role !== 'admin') {
                return response()->json([
                    'success' => false,
                    'message' => 'Le rôle du super administrateur ne peut pas être modifié',
                    'protected' => true
                ], 403);
            }
            $admin->role = $request->role;
        }
        
        $admin->save();

        return response()->json([
            'success' => true,
            'message' => 'Administrateur mis à jour avec succès',
            'data' => $admin
        ]);
        } catch (\Exception $e) {
            \Log::error('Erreur lors de la mise à jour de l\'administrateur: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la mise à jour de l\'administrateur',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Supprimer un administrateur
     *
     * @param  int  $id
     * @return \Illuminate\Http\JsonResponse
     */
    public function destroy($id)
    {
        $admin = Admin::find($id);
        
        if (!$admin) {
            return response()->json([
                'success' => false,
                'message' => 'Administrateur non trouvé'
            ], 404);
        }

        // Empêcher la suppression de l'admin principal
        if ($admin->username === 'admin') {
            return response()->json([
                'success' => false,
                'message' => 'Le super administrateur ne peut pas être supprimé',
                'protected' => true,
                'code' => 'ADMIN_PROTECTED'
            ], 403);
        }

        $admin->delete();

        return response()->json([
            'success' => true,
            'message' => 'Administrateur supprimé avec succès'
        ]);
    }
}
