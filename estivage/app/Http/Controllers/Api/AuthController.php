<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use App\Models\Admin;
use App\Models\Employe;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\DB;

class AuthController extends Controller
{
    /**
     * Authentification d'un utilisateur (admin ou employé)
     *
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\Response
     */
    public function login(Request $request)
    {
        try {
            Log::info('Tentative de connexion', ['username' => $request->username]);

            // Validation des données
            $validator = Validator::make($request->all(), [
                'username' => 'required|string',
                'password' => 'required|string',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation error',
                    'errors' => $validator->errors()
                ], 422);
            }

            // Recherche de l'administrateur par nom d'utilisateur
            $admin = Admin::where('username', $request->username)->first();

            // Si c'est un admin
            if ($admin && Hash::check($request->password, $admin->password)) {
                Log::info('Connexion admin réussie', ['admin_id' => $admin->id]);
            return response()->json([
                'success' => true,
                'message' => 'Authentification réussie',
                'user' => [
                    'id' => $admin->id,
                    'username' => $admin->username,
                        'role' => 'admin',
                        'type' => 'admin'
                    ]
                ]);
            }

            // Si ce n'est pas un admin, on cherche dans les employés par username uniquement
            $employe = Employe::where('username', $request->username)->first();

            // Si c'est un employé
            if ($employe && Hash::check($request->password, $employe->password)) {
                Log::info('Connexion employé réussie', ['employe_id' => $employe->id]);
                return response()->json([
                    'success' => true,
                    'message' => 'Authentification réussie',
                    'user' => [
                        'id' => $employe->id,
                        'matricule' => $employe->matricule,
                        'nom' => $employe->nom,
                        'prenom' => $employe->prenom,
                        'role' => 'employe',
                        'type' => 'employe'
                ]
            ]);
            }

            // Si l'utilisateur existe mais le mot de passe est incorrect
            if ($admin || $employe) {
                Log::warning('Tentative de connexion échouée - Mot de passe incorrect', [
                    'username' => $request->username
                ]);
                return response()->json([
                    'success' => false,
                    'message' => 'Mot de passe incorrect'
                ], 401);
            }

            // Si aucun utilisateur n'est trouvé
            Log::warning('Tentative de connexion échouée - Utilisateur non trouvé', [
                'username' => $request->username
            ]);
            return response()->json([
                'success' => false,
                'message' => 'Aucun compte trouvé avec ces identifiants'
            ], 401);

        } catch (\Exception $e) {
            Log::error('Erreur lors de l\'authentification', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Une erreur est survenue lors de l\'authentification',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Inscription d'un nouvel employé
     *
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\Response
     */
    public function register(Request $request)
    {
        try {
            Log::info('Tentative d\'inscription', $request->all());

            // Validation des données
            $validator = Validator::make($request->all(), [
                'matricule' => 'required|string|max:255',
                'nom' => 'required|string|max:255',
                'prenom' => 'required|string|max:255',
                'username' => 'required|string|max:255|unique:employes',
                'entite' => 'required|string|max:255',
                'type_id' => 'required|exists:types_employes,id',
                'password' => 'required|string|min:6|confirmed',
            ]);

            if ($validator->fails()) {
                Log::warning('Validation échouée', ['errors' => $validator->errors()]);
                return response()->json([
                    'success' => false,
                    'message' => 'Validation error',
                    'errors' => $validator->errors()
                ], 422);
            }

            // Vérifier si le matricule existe dans la table matricule
            $matriculeExiste = DB::table('matricule')
                ->where('matricule', $request->matricule)
                ->first();

            // Création de l'employé
            $employe = Employe::create([
                'matricule' => $request->matricule,
                'nom' => $request->nom,
                'prenom' => $request->prenom,
                'username' => $request->username,
                'entite' => $request->entite,
                'type_id' => $request->type_id,
                'password' => Hash::make($request->password),
                'a_beneficie' => $matriculeExiste ? 1 : 0,
            ]);

            // Si le matricule existait dans la table matricule, le supprimer
            if ($matriculeExiste) {
                DB::table('matricule')
                    ->where('matricule', $request->matricule)
                    ->delete();
                
                Log::info('Matricule supprimé de la table matricule', [
                    'matricule' => $request->matricule
                ]);
            }

            Log::info('Employé créé avec succès', [
                'employe_id' => $employe->id,
                'a_beneficie' => $employe->a_beneficie
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Inscription réussie',
                'data' => [
                    'id' => $employe->id,
                    'matricule' => $employe->matricule,
                    'nom' => $employe->nom,
                    'prenom' => $employe->prenom,
                    'a_beneficie' => $employe->a_beneficie
                ]
            ], 201);

        } catch (\Exception $e) {
            Log::error('Erreur lors de l\'inscription', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Une erreur est survenue lors de l\'inscription',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}
