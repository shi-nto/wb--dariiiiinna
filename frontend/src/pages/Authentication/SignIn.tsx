import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import getApiBaseUrl from '../../config/api';
import Logo2M from '../../images/2M_Logo.svg.png';

interface TypeEmploye {
  id: number;
  libelle: string;
}

const API_BASE_URL = getApiBaseUrl();

const SignIn: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [matricule, setMatricule] = useState('');
  const [nom, setNom] = useState('');
  const [prenom, setPrenom] = useState('');
  const [entite, setEntite] = useState('');
  const [typeId, setTypeId] = useState('');
  const [typesEmployes, setTypesEmployes] = useState<TypeEmploye[]>([]);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingTypes, setIsLoadingTypes] = useState(false);
  const { login: authLogin, user, isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.type === 'admin') {
        navigate('/choix-employes', { replace: true });
      } else {
        navigate('/formulaire-choix', { replace: true });
      }
    }
  }, [isAuthenticated, user, navigate]);

  useEffect(() => {
    if (!isLogin) {
      loadTypesEmployes();
    }
  }, [isLogin]);

  const loadTypesEmployes = async () => {
    setIsLoadingTypes(true);
    const apiUrl = `${API_BASE_URL}/types-employes`;
    console.log('Appel API vers:', apiUrl);
    try {
      const response = await fetch(apiUrl);
      if (!response.ok) {
        console.log('Réponse complète:', response);
        throw new Error(`Erreur HTTP: ${response.status}`);
      }
      const data = await response.json();
      console.log('Types employés reçus:', data);
      if (data.success) {
        setTypesEmployes(data.data);
      } else {
        setError('Erreur lors du chargement des types d\'employés');
      }
    } catch (err) {
      console.error('Erreur lors du chargement des types d\'employés:', err);
      setError('Erreur lors du chargement des types d\'employés');
    } finally {
      setIsLoadingTypes(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      if (isLogin) {
        if (!username.trim() || !password.trim()) {
          setError('Veuillez remplir tous les champs');
          return;
        }

        try {
          await authLogin(username, password);
          // Si on arrive ici, c'est que la connexion a réussi
          // La redirection est gérée par le AuthContext
        } catch (err) {
          // Afficher le message d'erreur du serveur
          setError(err instanceof Error ? err.message : 'Une erreur est survenue lors de la connexion');
        }
      } else {
        // Validation pour la création de compte
        if (!matricule.trim() || !nom.trim() || !prenom.trim() || !username.trim() || !entite.trim() || !typeId || !password.trim() || !confirmPassword.trim()) {
          setError('Veuillez remplir tous les champs obligatoires');
          return;
        }

        if (password !== confirmPassword) {
          setError('Les mots de passe ne correspondent pas');
          return;
        }

        // Logique d'inscription
        const response = await fetch(`${API_BASE_URL}/register`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            matricule,
            nom,
            prenom,
            username,
            entite,
            type_id: parseInt(typeId),
            password,
            password_confirmation: confirmPassword,
          }),
        });

        const data = await response.json();
        if (data.success) {
          setError('');
          setIsLogin(true);
          // Message de succès optionnel
          alert('Compte créé avec succès. Vous pouvez maintenant vous connecter.');
        } else {
          setError(data.message || 'Erreur lors de la création du compte');
        }
      }
    } catch (err) {
      setError('Une erreur est survenue');
      console.error('Erreur:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    setError('');
    setUsername('');
    setPassword('');
    setConfirmPassword('');
    setMatricule('');
    setNom('');
    setPrenom('');
    setEntite('');
    setTypeId('');
  };

  return (
    <div className="relative overflow-hidden">
      <div className="w-full p-4 sm:p-8 bg-white rounded-lg shadow-sm">
        {/* Logo et Titre */}
        <div className="mb-8 flex flex-col items-center">
          <div className="flex items-center gap-4 mb-4">
            <img src={Logo2M} alt="Logo 2M" className="h-16" />
            <div className="text-3xl font-bold text-black">
             
              <span className="text-gray-600"> Estivage</span>
            </div>
          </div>
          <p className="text-gray-500 text-center">Portail de gestion des séjours de vacances</p>
        </div>

        {/* Titre du formulaire */}
        <h2 className="mb-6 text-xl font-semibold text-black text-center">
          {isLogin ? 'Connexion à votre compte' : 'Création de compte'}
        </h2>

        {/* Message d'erreur */}
        {error && (
          <div className="mb-4 bg-danger/10 backdrop-blur-sm border border-danger/20 px-3 py-2 rounded-lg text-danger text-sm animate-shake">
            <p>{error}</p>
          </div>
        )}
        
        {/* Formulaire */}
        <form onSubmit={handleSubmit} className="space-y-2.5">
          {isLogin ? (
            // Formulaire de connexion
            <>
              <div className="form-group">
                <label className="mb-1.5 block font-medium text-black text-sm">
                  Nom d'utilisateur
                </label>
                <div className="relative group">
                  <input
                    type="text"
                    placeholder="Entrez votre nom d'utilisateur"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full rounded-lg border border-stroke bg-white py-2 pl-4 pr-6 text-black outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all duration-200 group-hover:border-primary/70"
                  />
                  <div className="absolute inset-0 rounded-lg bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none"></div>
                </div>
              </div>

              <div className="form-group">
                <label className="mb-1.5 block font-medium text-black text-sm">
                  Mot de passe
                </label>
                <div className="relative group">
                  <input
                    type="password"
                    placeholder="Entrez votre mot de passe"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-lg border border-stroke bg-white py-2 pl-4 pr-6 text-black outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all duration-200 group-hover:border-primary/70"
                  />
                  <div className="absolute inset-0 rounded-lg bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none"></div>
                </div>
              </div>
            </>
          ) : (
            // Formulaire de création de compte
            <>
              <div className="space-y-2.5">
                {[
                  { label: 'Matricule', value: matricule, setter: setMatricule },
                  { label: 'Nom', value: nom, setter: setNom },
                  { label: 'Prénom', value: prenom, setter: setPrenom },
                  { label: 'Nom d\'utilisateur', value: username, setter: setUsername },
                  { label: 'Entité', value: entite, setter: setEntite }
                ].map((field) => (
                  <div key={field.label} className="form-group">
                    <label className="mb-1.5 block font-medium text-black text-sm">
                      {field.label} <span className="text-meta-1">*</span>
                    </label>
                    <div className="relative group">
                      <input
                        type="text"
                        placeholder={field.label}
                        value={field.value}
                        onChange={(e) => field.setter(e.target.value)}
                        className="w-full rounded-lg border border-stroke bg-white py-2 pl-4 pr-6 text-black outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all duration-200 group-hover:border-primary/70"
                        required
                      />
                      <div className="absolute inset-0 rounded-lg bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none"></div>
                    </div>
                  </div>
                ))}

                <div className="form-group">
                  <label className="mb-1.5 block font-medium text-black text-sm">
                    Type d'employé <span className="text-meta-1">*</span>
                  </label>
                  {isLoadingTypes ? (
                    <div className="flex items-center space-x-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-primary border-t-transparent"></div>
                      <span className="text-sm text-black/70">Chargement...</span>
                    </div>
                  ) : (
                    <div className="relative group">
                      <select
                        value={typeId}
                        onChange={(e) => setTypeId(e.target.value)}
                        className="w-full rounded-lg border border-stroke bg-white py-2 pl-4 pr-6 text-black outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all duration-200 group-hover:border-primary/70 appearance-none"
                        required
                      >
                        <option value="">Sélectionnez un type</option>
                        {typesEmployes && typesEmployes.length > 0 ? (
                          typesEmployes.map((type) => (
                            <option key={type.id} value={type.id}>
                              {type.libelle}
                            </option>
                          ))
                        ) : (
                          <option disabled>Aucun type disponible</option>
                        )}
                      </select>
                      <div className="absolute inset-0 rounded-lg bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none"></div>
                      <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none">
                        <svg className="w-4 h-4 fill-current text-black/70" viewBox="0 0 20 20">
                          <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
                        </svg>
                      </div>
                    </div>
                  )}
                  {error && error.includes('types') && (
                    <p className="mt-1 text-xs text-danger">{error}</p>
                  )}
                </div>

                <div className="form-group">
                  <label className="mb-1.5 block font-medium text-black text-sm">
                    Mot de passe <span className="text-meta-1">*</span>
                  </label>
                  <div className="relative group">
                    <input
                      type="password"
                      placeholder="Mot de passe"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full rounded-lg border border-stroke bg-white py-2 pl-4 pr-6 text-black outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all duration-200 group-hover:border-primary/70"
                      required
                    />
                    <div className="absolute inset-0 rounded-lg bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none"></div>
                  </div>
                </div>

                <div className="form-group">
                  <label className="mb-1.5 block font-medium text-black text-sm">
                    Confirmer le mot de passe <span className="text-meta-1">*</span>
                  </label>
                  <div className="relative group">
                    <input
                      type="password"
                      placeholder="Confirmer le mot de passe"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full rounded-lg border border-stroke bg-white py-2 pl-4 pr-6 text-black outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all duration-200 group-hover:border-primary/70"
                      required
                    />
                    <div className="absolute inset-0 rounded-lg bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none"></div>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Options supplémentaires pour la connexion */}
          {isLogin && (
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="rememberMe"
                  className="w-3.5 h-3.5 text-primary bg-gray-100 border-gray-300 rounded focus:ring-primary dark:focus:ring-primary dark:ring-offset-gray-800 focus:ring-1 dark:bg-gray-700 dark:border-gray-600 transition-all duration-200"
                />
                <label htmlFor="rememberMe" className="ml-2 text-xs font-medium text-gray-900 dark:text-gray-300">
                  Se souvenir de moi
                </label>
              </div>
            
            </div>
          )}

          {/* Bouton de soumission */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full cursor-pointer rounded-lg border border-primary bg-primary py-2.5 text-white transition-all duration-200 hover:bg-opacity-90 hover:shadow-lg hover:scale-[1.01] disabled:cursor-not-allowed disabled:bg-opacity-50 focus:ring-2 focus:ring-primary focus:ring-offset-2 dark:focus:ring-offset-gray-800 transform active:scale-[0.99]"
          >
            {isLoading ? (
              <div className="flex items-center justify-center">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                <span className="text-sm">{isLogin ? 'Connexion...' : 'Création...'}</span>
              </div>
            ) : (
              <span className="text-sm">{isLogin ? 'Se connecter' : 'Créer un compte'}</span>
            )}
          </button>

          {/* Lien pour basculer entre connexion et inscription */}
          <div className="mt-4 text-center">
            <button
              type="button"
              onClick={toggleMode}
              className="text-xs text-gray-600 hover:text-primary dark:text-gray-400 dark:hover:text-primary transition-colors duration-200 hover:underline"
            >
              {isLogin ? "Vous n'avez pas de compte ? Créez-en un" : 'Déjà un compte ? Connectez-vous'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SignIn;
