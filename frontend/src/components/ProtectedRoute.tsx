import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: 'admin' | 'employe';
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children, 
  requiredRole 
}) => {
  const { user, isAuthenticated, loading } = useAuth();
  const location = useLocation();

  // Attendre que la vérification d'authentification soit terminée
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Si l'utilisateur n'est pas authentifié, rediriger vers la page de connexion
  if (!isAuthenticated) {
    return <Navigate to="/auth/signin" state={{ from: location }} replace />;
  }

  // Si un rôle spécifique est requis, vérifier si l'utilisateur a ce rôle
  if (requiredRole && user?.type !== requiredRole) {
    // Si l'utilisateur est un employé, le rediriger vers le formulaire de choix
    if (user?.type === 'employe') {
      return <Navigate to="/formulaire-choix" replace />;
    }
    // Si l'utilisateur est un admin, le rediriger vers la page des affectations
    if (user?.type === 'admin') {
      return <Navigate to="/choix-employes" replace />;
    }
    // Dans tous les autres cas, rediriger vers la page de connexion
    return <Navigate to="/auth/signin" replace />;
  }

  // Si l'utilisateur est authentifié et a le rôle requis, afficher le contenu
  return <>{children}</>;
};

export default ProtectedRoute;
