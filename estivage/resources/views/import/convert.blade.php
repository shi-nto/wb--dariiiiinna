<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Conversion XLSX pour importation</title>
    <!-- Styles -->
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <style>
        body {
            font-family: 'Nunito', sans-serif;
            padding: 20px;
        }
        .container {
            max-width: 800px;
            margin: 0 auto;
        }
        .card {
            margin-top: 20px;
            border-radius: 10px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        }
        .card-header {
            background-color: #f8f9fa;
            font-weight: bold;
            border-radius: 10px 10px 0 0 !important;
        }
        .btn-primary {
            background-color: #4a6cf7;
            border-color: #4a6cf7;
        }
        .btn-primary:hover {
            background-color: #3a5bd9;
            border-color: #3a5bd9;
        }
        .alert {
            margin-top: 20px;
            border-radius: 10px;
        }
        .steps {
            margin-top: 20px;
            margin-bottom: 20px;
        }
        .step {
            margin-bottom: 15px;
            padding-left: 20px;
            position: relative;
        }
        .step:before {
            content: "•";
            position: absolute;
            left: 0;
            color: #4a6cf7;
            font-size: 1.2em;
        }
        textarea {
            min-height: 200px;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1 class="text-center mb-4">Conversion du fichier Excel</h1>
        
        <div class="alert alert-info">
            <h5>Fichier à importer : {{ $filename }}</h5>
            <p>Comme nous ne pouvons pas traiter directement les fichiers XLSX, veuillez suivre l'une des méthodes ci-dessous pour importer vos données.</p>
        </div>
        
        <div class="card mb-4">
            <div class="card-header">
                Méthode 1 : Convertir le fichier XLSX en CSV
            </div>
            <div class="card-body">
                <div class="steps">
                    <div class="step">Ouvrez votre fichier Excel ({{ $filename }}).</div>
                    <div class="step">Cliquez sur <strong>Fichier > Enregistrer sous</strong>.</div>
                    <div class="step">Dans le menu déroulant "Type", sélectionnez <strong>CSV (séparateur : point-virgule) (*.csv)</strong>.</div>
                    <div class="step">Enregistrez le fichier.</div>
                    <div class="step">Importez le fichier CSV ci-dessous :</div>
                </div>
                
                <form action="{{ route('import.csv') }}" method="POST" enctype="multipart/form-data">
                    @csrf
                    <div class="mb-3">
                        <label for="file" class="form-label">Fichier CSV</label>
                        <input type="file" class="form-control" id="file" name="file" accept=".csv,.txt" required>
                    </div>
                    <button type="submit" class="btn btn-primary">Importer le fichier CSV</button>
                </form>
            </div>
        </div>
        
        <div class="card">
            <div class="card-header">
                Méthode 2 : Copier-coller les données
            </div>
            <div class="card-body">
                <div class="steps">
                    <div class="step">Ouvrez votre fichier Excel ({{ $filename }}).</div>
                    <div class="step">Sélectionnez les colonnes contenant le matricule, le nom et le prénom (dans cet ordre).</div>
                    <div class="step">Copiez les données (Ctrl+C).</div>
                    <div class="step">Collez les données dans le champ ci-dessous (Ctrl+V).</div>
                </div>
                
                <form action="{{ route('import.manual') }}" method="POST">
                    @csrf
                    <div class="mb-3">
                        <label for="data" class="form-label">Données (format : matricule,nom,prénom)</label>
                        <textarea class="form-control" id="data" name="data" placeholder="Exemple :
123456,Dupont,Jean
789012,Martin,Sophie
345678,Dubois,Pierre" required></textarea>
                        <div class="form-text">
                            Assurez-vous que les données sont au format : matricule,nom,prénom (une ligne par employé).
                        </div>
                    </div>
                    <button type="submit" class="btn btn-primary">Importer les données</button>
                </form>
            </div>
        </div>
        
        <div class="text-center mt-4">
            <a href="{{ route('import.form') }}" class="btn btn-secondary">Retour au formulaire d'importation</a>
        </div>
    </div>
</body>
</html>
