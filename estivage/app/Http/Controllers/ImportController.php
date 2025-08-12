<?php

namespace App\Http\Controllers;

use App\Imports\EmployesImport;
use Illuminate\Http\Request;

class ImportController extends Controller
{
    /**
     * Affiche le formulaire d'importation
     */
    public function showImportForm()
    {
        return view('import.form');
    }

    /**
     * Importe les employés depuis un fichier
     */
    public function importEmployes(Request $request)
    {
        $request->validate([
            'file' => 'required|file|mimes:xlsx,xls,csv|max:2048',
        ]);

        $file = $request->file('file');
        $filePath = $file->getRealPath();
        $extension = $file->getClientOriginalExtension();
        
        $importer = new EmployesImport();
        
        try {
            $count = $importer->import($filePath);
            
            return redirect()->route('import.form')
                ->with('success', $count . ' employés ont été importés avec succès.');
        } catch (\Exception $e) {
            return redirect()->route('import.form')
                ->with('error', 'Erreur lors de l\'importation: ' . $e->getMessage());
        }
    }
}
