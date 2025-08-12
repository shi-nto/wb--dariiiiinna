<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\ApiController;
use App\Http\Controllers\Api\EmployeController;
use App\Http\Controllers\Api\TypeEmployeController;
use App\Http\Controllers\Api\ChoixEmployeController;
use App\Http\Controllers\Api\AffectationController;
use App\Http\Controllers\Api\PlaceController;
use App\Http\Controllers\Api\AuthController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| is assigned the "api" middleware group. Enjoy building your API!
|
*/

Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});

// Routes d'authentification
Route::post('/login', [AuthController::class, 'login']);
Route::post('/register', [AuthController::class, 'register']);

// Routes API pour l'application React
Route::get('/info', [ApiController::class, 'index']);
Route::get('/dashboard', [ApiController::class, 'dashboard']);
Route::get('/employees', [ApiController::class, 'getEmployees']);

// Routes pour la gestion des employés
Route::apiResource('employes', EmployeController::class);
Route::get('/types-employes', [EmployeController::class, 'getTypes']);

// Routes pour la gestion des types d'employés
Route::apiResource('types-employes', TypeEmployeController::class);

// Routes pour la gestion des périodes d'estivage
Route::apiResource('periodes', \App\Http\Controllers\Api\PeriodeController::class);

// Routes pour la gestion des lieux d'estivage
Route::apiResource('estivages', \App\Http\Controllers\Api\EstivageController::class);

// Routes pour la gestion des administrateurs
Route::apiResource('admins', \App\Http\Controllers\Api\AdminController::class);

// Routes pour les choix des employés
Route::delete('/choix-employes/delete/all', [ChoixEmployeController::class, 'deleteAll']);
Route::apiResource('choix-employes', ChoixEmployeController::class);
Route::get('/employe/{employeId}/choix', [ChoixEmployeController::class, 'getByEmployeId']);

// Routes pour les affectations
Route::apiResource('affectations', AffectationController::class);
Route::get('/employes/{employeId}/affectation', [AffectationController::class, 'getByEmployeId']);
Route::get('/affectations-table', [AffectationController::class, 'getAffectationsTable']);
Route::post('/affectations/automatique', [AffectationController::class, 'affectationAutomatique']);

// Routes pour les places
Route::apiResource('places', \App\Http\Controllers\Api\PlaceController::class);
Route::get('/estivages/{estivageId}/places', [\App\Http\Controllers\Api\PlaceController::class, 'getByEstivage']);

// Route pour supprimer tous les lieux d'estivage
Route::delete('/estivages/delete/all', [\App\Http\Controllers\Api\EstivageController::class, 'deleteAll']);

// Routes pour les appartements
Route::get('/estivages/{estivageId}/appartements', [\App\Http\Controllers\Api\EstivageController::class, 'getAppartements']);

// Route pour les appartements d'une place
Route::get('/places/{placeId}/appartements', [PlaceController::class, 'getAppartements']);
