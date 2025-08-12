import './bootstrap';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';

// Importer l'application React depuis le dossier components/src
import App from './components/src/App';

// Montage de l'application React lorsque le DOM est chargé
document.addEventListener('DOMContentLoaded', () => {
    const appElement = document.getElementById('app');
    
    if (appElement) {
        const root = createRoot(appElement);
        root.render(
            <BrowserRouter>
                <App />
            </BrowserRouter>
        );
        console.log('Application React chargée avec succès!');
    } else {
        console.error("L'élément #app n'a pas été trouvé dans le DOM");
    }
});
