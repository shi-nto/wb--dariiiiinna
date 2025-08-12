/**
 * Service API pour communiquer avec le backend Laravel
 */

const API_BASE_URL = 'http://localhost:8000/api';

/**
 * Fonction pour récupérer les informations de base
 */
export const fetchInfo = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/info`);
    if (!response.ok) {
      throw new Error('Erreur lors de la récupération des informations');
    }
    return await response.json();
  } catch (error) {
    console.error('Erreur API:', error);
    throw error;
  }
};

/**
 * Fonction pour récupérer les données du tableau de bord
 */
export const fetchDashboardData = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/dashboard`);
    if (!response.ok) {
      throw new Error('Erreur lors de la récupération des données du tableau de bord');
    }
    return await response.json();
  } catch (error) {
    console.error('Erreur API:', error);
    throw error;
  }
};

/**
 * Fonction pour configurer les en-têtes d'authentification
 */
export const setAuthToken = (token: string) => {
  localStorage.setItem('auth_token', token);
};

/**
 * Fonction pour effectuer des requêtes authentifiées
 */
export const fetchWithAuth = async (url: string, options: RequestInit = {}) => {
  const token = localStorage.getItem('auth_token');
  
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...options.headers,
  };

  try {
    const response = await fetch(`${API_BASE_URL}${url}`, {
      ...options,
      headers,
    });
    
    if (!response.ok) {
      throw new Error(`Erreur API: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('Erreur API:', error);
    throw error;
  }
};

export default {
  fetchInfo,
  fetchDashboardData,
  setAuthToken,
  fetchWithAuth,
};
