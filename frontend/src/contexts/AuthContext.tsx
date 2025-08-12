import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import getApiBaseUrl from '../config/api';
import { useNavigate, useLocation } from 'react-router-dom';

// URL de base de l'API
const API_BASE_URL = getApiBaseUrl();

// Types pour notre contexte d'authentification
interface User {
  id: number;
  username?: string;
  matricule?: string;
  nom?: string;
  prenom?: string;
  isAdmin: boolean;
  role: string;
  type: 'admin' | 'employe';
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  loading: boolean;
  restoreAdminSession: () => void;
}

// Création du contexte
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Hook personnalisé pour utiliser le contexte
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth doit être utilisé à l\'intérieur d\'un AuthProvider');
  }
  return context;
};

// Provider du contexte
interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const navigate = useNavigate();
  const location = useLocation();

  // Vérifier si l'utilisateur est déjà connecté au chargement de l'application
  useEffect(() => {
    const checkAuth = async () => {
      try {
        // Vérifier d'abord sessionStorage pour l'admin
        const sessionUser = sessionStorage.getItem('adminUser');
        if (sessionUser) {
          const parsedUser = JSON.parse(sessionUser);
          setUser(parsedUser);
          setLoading(false);
          return;
        }

        // Sinon vérifier localStorage pour les employés
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
          const parsedUser = JSON.parse(storedUser);
          
          // Ne jamais restaurer la session admin depuis localStorage
          if (parsedUser.isAdmin) {
            localStorage.removeItem('user');
            setUser(null);
          } else if (window.location.pathname === '/') {
            // Si on est sur la page d'accueil, ne pas restaurer la session employé
            setUser(null);
          } else {
            // Dans les autres cas, restaurer la session employé
          setUser(parsedUser);
            // Rediriger l'employé vers le formulaire s'il n'y est pas déjà
            if (window.location.pathname !== '/formulaire-choix') {
              navigate('/formulaire-choix');
            }
          }
        } else {
          setUser(null);
        }
      } catch (error) {
        console.error('Erreur lors de la vérification de l\'authentification:', error);
        sessionStorage.removeItem('adminUser');
        localStorage.removeItem('user');
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, [navigate, location.pathname]);

  // Fonction pour restaurer la session admin
  const restoreAdminSession = () => {
    const sessionUser = sessionStorage.getItem('adminUser');
    if (sessionUser) {
      const parsedUser = JSON.parse(sessionUser);
      if (parsedUser.isAdmin) {
        setUser(parsedUser);
      }
    }
  };

  // Fonction de connexion
  const login = async (username: string, password: string): Promise<boolean> => {
    try {
      setLoading(true);
      console.log('Tentative de connexion avec:', { username });
      
        const response = await fetch(`${API_BASE_URL}/login`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ username, password }),
        });
        
      console.log('Statut de la réponse:', response.status);
        const data = await response.json();
      console.log('Réponse du serveur:', data);
        
        if (data.success) {
        const isAdminUser = data.user.type === 'admin';
        const userData: User = {
            id: data.user.id,
            username: data.user.username,
          matricule: data.user.matricule,
          nom: data.user.nom,
          prenom: data.user.prenom,
          isAdmin: isAdminUser,
          role: data.user.role,
          type: data.user.type
          };
          
        setUser(userData);
        
        // Si c'est un admin, utiliser UNIQUEMENT sessionStorage et rediriger vers la page des affectations
        if (isAdminUser) {
          sessionStorage.setItem('adminUser', JSON.stringify(userData));
          // S'assurer qu'il n'y a pas de données admin dans localStorage
          localStorage.removeItem('user');
          navigate('/choix-employes');
        } else {
          // Pour les employés, utiliser localStorage et rediriger vers le formulaire
          localStorage.setItem('user', JSON.stringify(userData));
          navigate('/formulaire-choix');
        }
          return true;
        }
        
      // Si data.success est false, on lance une erreur avec le message du serveur
      throw new Error(data.message || 'Identifiants incorrects');
      
    } catch (error) {
      console.error('Erreur détaillée:', error);
      // On propage l'erreur pour que le composant SignIn puisse l'afficher
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Fonction de déconnexion
  const logout = () => {
    setUser(null);
    sessionStorage.removeItem('adminUser');
    localStorage.removeItem('user');
    navigate('/');
  };

  // Modifier la valeur du contexte pour inclure restoreAdminSession
  const value = {
    user,
    isAuthenticated: !!user,
    isAdmin: user?.isAdmin || false,
    login,
    logout,
    loading,
    restoreAdminSession
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;
