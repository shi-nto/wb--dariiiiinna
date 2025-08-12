<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

// Route pour l'application React
Route::get('/react', function () {
    return view('react');
});

// Rediriger toutes les routes du tableau de bord vers l'application React
Route::get('/dashboard/{path?}', function () {
    return view('react');
})->where('path', '.*');

// Routes pour les autres sections du tableau de bord
Route::get('/tables', function () { return view('react'); });
Route::get('/billing', function () { return view('react'); });
Route::get('/rtl', function () { return view('react'); });
Route::get('/notifications', function () { return view('react'); });
Route::get('/profile', function () { return view('react'); });
Route::get('/authentication/{path?}', function () { return view('react'); })->where('path', '.*');

// Routes pour l'importation d'employés
Route::get('/import/employes', [\App\Http\Controllers\ImportController::class, 'showImportForm'])->name('import.form');
Route::post('/import/employes', [\App\Http\Controllers\ImportController::class, 'importEmployes'])->name('import.employes');
Route::post('/import/csv', [\App\Http\Controllers\ImportController::class, 'importCsv'])->name('import.csv');
Route::post('/import/manual', [\App\Http\Controllers\ImportController::class, 'importManual'])->name('import.manual');

// TODO: Dans la table affectation, afficher le nom_appartement dans la colonne des appartements



