import './bootstrap';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter as Router } from 'react-router-dom';

// Import des styles TailAdmin
import './tailadmin/css/style.css';
import './tailadmin/css/satoshi.css';
import 'jsvectormap/dist/jsvectormap.min.css';
import 'flatpickr/dist/flatpickr.min.css';

// Import de l'application TailAdmin
import App from './tailadmin/App';

// Montage de l'application React lorsque le DOM est chargé
document.addEventListener('DOMContentLoaded', () => {
    const appElement = document.getElementById('app');
    
    if (appElement) {
        const root = createRoot(appElement);
        root.render(
            <React.StrictMode>
                <Router>
                    <App />
                </Router>
            </React.StrictMode>
        );
        console.log('Application TailAdmin chargée avec succès!');
    } else {
        console.error("L'élément #app n'a pas été trouvé dans le DOM");
    }
});
