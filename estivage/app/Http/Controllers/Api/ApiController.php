<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class ApiController extends Controller
{
    /**
     * Renvoie les données de base pour l'application React
     *
     * @return JsonResponse
     */
    public function index(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'message' => 'API Laravel connectée avec succès',
            'data' => [
                'appName' => 'Estivage',
                'version' => '1.0.0',
                'apiVersion' => '1.0.0',
            ]
        ]);
    }

    /**
     * Exemple de données pour le tableau de bord
     *
     * @return JsonResponse
     */
    public function dashboard(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => [
                'stats' => [
                    [
                        'title' => 'Total Utilisateurs',
                        'value' => '3,456',
                        'percentage' => 12.5,
                    ],
                    [
                        'title' => 'Visites',
                        'value' => '45,678',
                        'percentage' => 8.2,
                    ],
                    [
                        'title' => 'Réservations',
                        'value' => '2,345',
                        'percentage' => 4.8,
                    ],
                    [
                        'title' => 'Taux d\'occupation',
                        'value' => '78%',
                        'percentage' => 2.5,
                    ],
                ],
                'recentActivities' => [
                    [
                        'id' => 1,
                        'user' => 'John Doe',
                        'action' => 'a réservé un séjour',
                        'date' => '2025-04-20',
                    ],
                    [
                        'id' => 2,
                        'user' => 'Jane Smith',
                        'action' => 'a annulé sa réservation',
                        'date' => '2025-04-19',
                    ],
                    [
                        'id' => 3,
                        'user' => 'Robert Johnson',
                        'action' => 'a modifié sa réservation',
                        'date' => '2025-04-18',
                    ],
                ],
            ]
        ]);
    }

    /**
     * Récupère la liste des employés
     *
     * @return JsonResponse
     */
    public function getEmployees(): JsonResponse
    {
        $employees = \App\Models\Employe::select('id', 'matricule', 'nom', 'prenom')->get();
        
        return response()->json([
            'success' => true,
            'data' => $employees
        ]);
    }
}
