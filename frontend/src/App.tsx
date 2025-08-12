import { useEffect, useState, Suspense } from 'react';
import { Route, Routes, useLocation, Outlet, Navigate } from 'react-router-dom';

import Loader from './common/Loader';
import PageTitle from './components/PageTitle';
import SignIn from './pages/Authentication/SignIn';

import ECommerce from './pages/Dashboard/ECommerce';

import DefaultLayout from './layout/DefaultLayout';
import PublicLayout from './layout/PublicLayout';
import PeriodesPage from './pages/Periodes';
import EstivagesPage from './pages/Estivages';
import EmployesPage from './pages/Employes';
import TypesEmployesPage from './pages/TypesEmployes';
import GestionAdminsPage from './pages/GestionAdmins';
import ChoixEmployesPage from './pages/ChoixEmployes';
import { PlaceList, PlaceForm } from './pages/Places';
import { NotificationProvider } from './contexts/NotificationContext';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  const [loading, setLoading] = useState<boolean>(true);
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    setTimeout(() => setLoading(false), 1000);
  }, []);

  return loading ? (
    <Loader />
  ) : (
    <AuthProvider>
      <NotificationProvider>
            <Routes>
          {/* Root redirect */}
              <Route
            path="/"
            element={<Navigate to="/auth/signin" replace />}
              />
          
          {/* Authentication Routes */}
          <Route element={<PublicLayout><Outlet /></PublicLayout>}>
              <Route
                path="/auth/signin"
                element={
                  <>
                    <PageTitle title="Connexion | Estivage 2M" />
                    <SignIn />
                  </>
                }
              />
          </Route>

          {/* Protected Routes */}
          <Route element={<DefaultLayout><Outlet /></DefaultLayout>}>
            {/* Route pour les employés */}
            <Route
              path="/formulaire-choix"
              element={
                <ProtectedRoute>
                  <PageTitle title="Formulaire de choix | Estivage 2M" />
                  <ECommerce />
                </ProtectedRoute>
              }
            />

            {/* Routes pour les administrateurs */}
              <Route
              path="/choix-employes"
                element={
                <ProtectedRoute requiredRole="admin">
                  <PageTitle title="Gestion des affectations | Estivage 2M" />
                  <ChoixEmployesPage />
                </ProtectedRoute>
                }
              />
              <Route
                path="/periodes"
                element={
                <ProtectedRoute requiredRole="admin">
                    <PageTitle title="Periodes | Estivage 2M" />
                    <PeriodesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/estivages"
                element={
                <ProtectedRoute requiredRole="admin">
                    <PageTitle title="Estivages | Estivage 2M" />
                    <EstivagesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/employes"
                element={
                <ProtectedRoute requiredRole="admin">
                    <PageTitle title="Employés | Estivage 2M" />
                    <EmployesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/types-employes"
                element={
                <ProtectedRoute requiredRole="admin">
                    <PageTitle title="Types d'employés | Estivage 2M" />
                    <TypesEmployesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/gestion-admins"
                element={
                <ProtectedRoute requiredRole="admin">
                    <PageTitle title="Gestion des administrateurs | Estivage 2M" />
                    <GestionAdminsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/places"
                element={
                <ProtectedRoute requiredRole="admin">
                    <PageTitle title="Places | Estivage 2M" />
                    <Suspense fallback={<div className="flex items-center justify-center h-screen"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div></div>}>
                      <PlaceList />
                    </Suspense>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/places/create"
                element={
                <ProtectedRoute requiredRole="admin">
                    <PageTitle title="Ajouter une place | Estivage 2M" />
                    <Suspense fallback={<div className="flex items-center justify-center h-screen"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div></div>}>
                      <PlaceForm />
                    </Suspense>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/places/edit/:id"
                element={
                <ProtectedRoute requiredRole="admin">
                    <PageTitle title="Modifier une place | Estivage 2M" />
                    <Suspense fallback={<div className="flex items-center justify-center h-screen"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div></div>}>
                      <PlaceForm />
                    </Suspense>
                  </ProtectedRoute>
                }
              />
          </Route>
            </Routes>
      </NotificationProvider>
    </AuthProvider>
  );
}

export default App;
