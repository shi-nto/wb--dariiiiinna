import React, { useState, useEffect } from 'react';
import Breadcrumb from '../../components/Breadcrumb';
import EmployeList from './EmployeList';
import EditEmployeModal from './EditEmployeModal';
import { ApiResponse } from '../../types';
import getApiBaseUrl from '../../config/api';
import { useNotification } from '../../contexts/NotificationContext';

// URL de base de l'API - Utilisation de la fonction pour déterminer l'URL dynamiquement
const API_BASE_URL = getApiBaseUrl();

// Interface pour les données d'employé
export interface Employe {
  id?: number;
  matricule: string;
  nom: string;
  prenom: string;
  username?: string;
  type_id?: number;
  type?: {
    id: number;
    libelle: string;
  };
  a_beneficie?: number;
  created_at?: string;
}

const EmployesPage: React.FC = () => {
  const [employes, setEmployes] = useState<Employe[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedEmploye, setSelectedEmploye] = useState<Employe | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const { showNotification } = useNotification();

  // Charger les employés depuis l'API
  const fetchEmployes = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/employes`);
      const data = await response.json();
      
      if (data.success && Array.isArray(data.data)) {
        setEmployes(data.data as Employe[]);
        setError(null);
      } else {
        setError('Erreur lors du chargement des employés: ' + (data.message || 'Erreur inconnue'));
      }
    } catch (err) {
      console.error('Erreur de connexion au serveur:', err);
      setError('Erreur de connexion au serveur. Veuillez vérifier que le serveur Laravel est en cours d\'exécution.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployes();
  }, []);

  // Supprimer un employé
  const handleDeleteEmploye = async (id: number) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cet employé ?')) {
      return;
    }
    
    try {
      const response = await fetch(`${API_BASE_URL}/employes/${id}`, {
        method: 'DELETE',
        headers: {
          'Accept': 'application/json'
        }
      });
      
      const data = await response.json();
      
      if (data.success) {
        fetchEmployes();
        showNotification('success', 'Succès', 'Employé supprimé avec succès');
      } else {
        showNotification('error', 'Erreur', data.message || 'Erreur lors de la suppression de l\'employé');
      }
    } catch (err) {
      console.error('Erreur lors de la suppression de l\'employé:', err);
      showNotification('error', 'Erreur', 'Erreur de connexion au serveur');
    }
  };

  // Gérer l'édition d'un employé
  const handleEditEmploye = (employe: Employe) => {
    setSelectedEmploye(employe);
    setIsEditModalOpen(true);
  };

  return (
    <>
      <Breadcrumb pageName="Liste des Employés" />

      <div className="flex flex-col gap-9">
        <div className="rounded-sm border border-stroke bg-white shadow-default dark:border-strokedark dark:bg-boxdark">
            <EmployeList 
              employes={employes} 
              loading={loading} 
              error={error} 
              onEdit={handleEditEmploye} 
              onDelete={handleDeleteEmploye} 
            />
        </div>
      </div>

      <EditEmployeModal
        employe={selectedEmploye}
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setSelectedEmploye(null);
        }}
        onUpdate={() => {
          fetchEmployes();
          showNotification('success', 'Succès', 'Employé modifié avec succès');
        }}
      />
    </>
  );
};

export default EmployesPage;
