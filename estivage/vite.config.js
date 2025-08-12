import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
    plugins: [
        laravel({
            input: ['resources/css/app.css', 'resources/js/app.jsx'],
            refresh: true,
        }),
        react({
            // Configuration explicite du plugin React
            include: ['**/*.jsx', '**/*.tsx'],
            babel: {
                plugins: ['@babel/plugin-transform-react-jsx']
            }
        }),
    ],
    resolve: {
        extensions: ['.js', '.jsx', '.ts', '.tsx'],
        alias: {
            // Alias pour les imports du tableau de bord Material
            'assets': path.resolve(__dirname, 'resources/js/components/src/assets'),
            'components': path.resolve(__dirname, 'resources/js/components/src/components'),
            'context': path.resolve(__dirname, 'resources/js/components/src/context'),
            'examples': path.resolve(__dirname, 'resources/js/components/src/examples'),
            'layouts': path.resolve(__dirname, 'resources/js/components/src/layouts'),
            
            // Alias pour TailAdmin
            '@': path.resolve(__dirname, 'resources/js/tailadmin'),
            '@css': path.resolve(__dirname, 'resources/js/tailadmin/css'),
            '@fonts': path.resolve(__dirname, 'resources/js/tailadmin/fonts'),
            '@images': path.resolve(__dirname, 'resources/js/tailadmin/images'),
            '@components': path.resolve(__dirname, 'resources/js/tailadmin/components'),
            '@pages': path.resolve(__dirname, 'resources/js/tailadmin/pages'),
            '@layout': path.resolve(__dirname, 'resources/js/tailadmin/layout')
        }
    }
});
