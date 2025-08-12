import React, { useState, useEffect } from 'react';
import Breadcrumb from '../../components/Breadcrumbs/Breadcrumb';
import TypeEmployeForm from './TypeEmployeForm';
import TypeEmployeList from './TypeEmployeList';
import { ApiResponse, SubmitResponse } from '../../types';
import getApiBaseUrl from '../../config/api';
import { useNotification } from '../../contexts/NotificationContext';

// URL de base de l'API - Utilisation de la fonction pour déterminer l'URL dynamiquement
const API_BASE_URL = getApiBaseUrl();

// Interface pour les données de type d'employé
interface TypeEmploye {
  id?: number;
  libelle: string;
}

const TypesEmployesPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'list' | 'add'>('list');
  const [typesEmployes, setTypesEmployes] = useState<TypeEmploye[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [editingTypeEmploye, setEditingTypeEmploye] = useState<TypeEmploye | null>(null);
  const { showNotification } = useNotification();

  // Charger les types d'employés depuis l'API
  const fetchTypesEmployes = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/types-employes`);
      const data: ApiResponse = await response.json();

      if (data.success) {
        setTypesEmployes(data.data || []);
        setError(null);
      } else {
        const errorMessage = data.message || 'Erreur lors du chargement des types d\'employés';
        setError(errorMessage);
        showNotification('error', errorMessage);
      }
    } catch (err) {
      console.error('Erreur lors du chargement des types d\'employés:', err);
      const errorMessage = 'Erreur de connexion au serveur';
      setError(errorMessage);
      showNotification('error', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Charger les types d'employés au chargement du composant
  useEffect(() => {
    fetchTypesEmployes();
  }, []);

  // Ajouter un nouveau type d'employé
  const handleAddTypeEmploye = async (typeEmployeData: TypeEmploye): Promise<SubmitResponse> => {
    try {
      const response = await fetch(`${API_BASE_URL}/types-employes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(typeEmployeData),
      });

      const data = await response.json();

      if (data.success) {
        fetchTypesEmployes();
        setActiveTab('list');
        showNotification('success', 'Type d\'employé ajouté avec succès');
        return { success: true, message: data.message || 'Type d\'employé ajouté avec succès' };
      } else {
        showNotification('error', 'Erreur lors de l\'ajout du type d\'employé');
        return { 
          success: false, 
          message: data.message || 'Erreur lors de l\'ajout du type d\'employé',
          errors: data.errors 
        };
      }
    } catch (err) {
      console.error('Erreur lors de l\'ajout du type d\'employé:', err);
      showNotification('error', 'Erreur de connexion au serveur');
      return { 
        success: false, 
        message: 'Erreur de connexion au serveur'
      };
    }
  };

  // Mettre à jour un type d'employé existant
  const handleUpdateTypeEmploye = async (id: number, typeEmployeData: TypeEmploye): Promise<SubmitResponse> => {
    try {
      const response = await fetch(`${API_BASE_URL}/types-employes/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(typeEmployeData),
      });

      const data = await response.json();

      if (data.success) {
        fetchTypesEmployes();
        setEditingTypeEmploye(null);
        setActiveTab('list');
        showNotification('success', 'Type d\'employé mis à jour avec succès');
        return { success: true, message: data.message || 'Type d\'employé mis à jour avec succès' };
      } else {
        showNotification('error', 'Erreur lors de la mise à jour du type d\'employé');
        return { 
          success: false, 
          message: data.message || 'Erreur lors de la mise à jour du type d\'employé',
          errors: data.errors 
        };
      }
    } catch (err) {
      console.error('Erreur lors de la mise à jour du type d\'employé:', err);
      showNotification('error', 'Erreur de connexion au serveur');
      return { 
        success: false, 
        message: 'Erreur de connexion au serveur'
      };
    }
  };

  // Supprimer un type d'employé
  const handleDeleteTypeEmploye = async (id: number) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce type d\'employé ?')) {
      return;
    }
    
    try {
      const response = await fetch(`${API_BASE_URL}/types-employes/${id}`, {
        method: 'DELETE',
        headers: {
          'Accept': 'application/json'
        }
      });
      
      const data = await response.json();
      
      if (data.success) {
        fetchTypesEmployes();
        showNotification('success', 'Type d\'employé supprimé avec succès');
      } else {
        showNotification('error', data.message || 'Erreur lors de la suppression du type d\'employé');
        setError(data.message || 'Erreur lors de la suppression du type d\'employé');
      }
    } catch (err) {
      console.error('Erreur lors de la suppression du type d\'employé:', err);
      showNotification('error', 'Erreur de connexion au serveur');
      setError('Erreur de connexion au serveur');
    }
  };

  // Éditer un type d'employé
  const handleEditTypeEmploye = (typeEmploye: TypeEmploye) => {
    setEditingTypeEmploye(typeEmploye);
    setActiveTab('add');
  };

  // Annuler l'édition
  const handleCancelEdit = () => {
    setEditingTypeEmploye(null);
    setActiveTab('list');
  };

  // Gérer la soumission du formulaire (ajout ou mise à jour)
  const handleSubmit = async (typeEmployeData: TypeEmploye): Promise<SubmitResponse> => {
    if (editingTypeEmploye && editingTypeEmploye.id) {
      return handleUpdateTypeEmploye(editingTypeEmploye.id, typeEmployeData);
    } else {
      return handleAddTypeEmploye(typeEmployeData);
    }
  };

  return (
    <>
      <Breadcrumb pageName="Gestion des Types d'Employés" />

      <div className="flex flex-col gap-9">
        {/* Onglets */}
        <div className="flex border-b border-stroke dark:border-strokedark">
          <button
            className={`px-4 py-2 text-sm font-medium ${
              activeTab === 'list'
                ? 'border-b-2 border-primary text-primary'
                : 'text-body dark:text-bodydark'
            }`}
            onClick={() => setActiveTab('list')}
          >
            Liste des types d'employés
          </button>
          <button
            className={`px-4 py-2 text-sm font-medium ${
              activeTab === 'add'
                ? 'border-b-2 border-primary text-primary'
                : 'text-body dark:text-bodydark'
            }`}
            onClick={() => {
              setEditingTypeEmploye(null);
              setActiveTab('add');
            }}
          >
            {editingTypeEmploye ? 'Modifier un type d\'employé' : 'Ajouter un type d\'employé'}
          </button>
        </div>

        {/* Contenu des onglets */}
        <div className="rounded-sm border border-stroke bg-white shadow-default dark:border-strokedark dark:bg-boxdark">
          {activeTab === 'list' ? (
            <TypeEmployeList 
              typesEmployes={typesEmployes} 
              loading={loading} 
              error={error} 
              onEdit={handleEditTypeEmploye} 
              onDelete={handleDeleteTypeEmploye} 
            />
          ) : (
            <TypeEmployeForm 
              onSubmit={handleSubmit} 
              initialData={editingTypeEmploye}
              onCancel={handleCancelEdit}
            />
          )}
        </div>
      </div>
    </>
  );
};

export default TypesEmployesPage;
