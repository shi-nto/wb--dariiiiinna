import React, { useState, useEffect } from 'react';
import Breadcrumb from '../../components/Breadcrumbs/Breadcrumb';
import EstivageForm from './EstivageForm';
import EstivageList from './EstivageList';
import { Estivage, ApiResponse, SubmitResponse } from '../../types';
import getApiBaseUrl from '../../config/api';
import { useNotification } from '../../contexts/NotificationContext';

// URL de base de l'API - Utilisation de la fonction pour déterminer l'URL dynamiquement
const API_BASE_URL = getApiBaseUrl();

const EstivagesPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'list' | 'add'>('list');
  const [estivages, setEstivages] = useState<Estivage[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [editingEstivage, setEditingEstivage] = useState<Estivage | null>(null);
  const { showNotification } = useNotification();

  // Charger les lieux d'estivage depuis l'API
  const fetchEstivages = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/estivages`);
      const data: ApiResponse<Estivage> = await response.json();
      
      if (data.success) {
        setEstivages(Array.isArray(data.data) ? data.data : data.data ? [data.data] : []);
      } else {
        setError('Erreur lors du chargement des lieux d\'estivage');
      }
    } catch (err) {
      console.error('Erreur de connexion au serveur:', err);
      setError('Erreur de connexion au serveur');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEstivages();
  }, []);

  // Ajouter un nouveau lieu d'estivage
  const handleAddEstivage = async (estivageData: Estivage): Promise<SubmitResponse> => {
    try {
      const response = await fetch(`${API_BASE_URL}/estivages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(estivageData),
      });
      
      const data: ApiResponse<Estivage> = await response.json();
      
      if (data.success) {
        fetchEstivages();
        setActiveTab('list');
        showNotification('success', 'Succès', 'Lieu d\'estivage ajouté avec succès');
        return { success: true, message: 'Lieu d\'estivage ajouté avec succès' };
      } else {
        showNotification('error', 'Erreur', 'Erreur lors de l\'ajout du lieu d\'estivage');
        return { 
          success: false, 
          message: 'Erreur lors de l\'ajout du lieu d\'estivage',
          errors: data.errors 
        };
      }
    } catch (err) {
      console.error('Erreur lors de l\'ajout du lieu d\'estivage:', err);
      showNotification('error', 'Erreur', 'Erreur de connexion au serveur');
      return { 
        success: false, 
        message: 'Erreur de connexion au serveur'
      };
    }
  };

  // Mettre à jour un lieu d'estivage existant
  const handleUpdateEstivage = async (id: number, estivageData: Estivage): Promise<SubmitResponse> => {
    try {
      const response = await fetch(`${API_BASE_URL}/estivages/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(estivageData),
      });
      
      const data: ApiResponse<Estivage> = await response.json();
      
      if (data.success) {
        fetchEstivages();
        setEditingEstivage(null);
        setActiveTab('list');
        showNotification('success', 'Succès', 'Lieu d\'estivage mis à jour avec succès');
        return { success: true, message: 'Lieu d\'estivage mis à jour avec succès' };
      } else {
        showNotification('error', 'Erreur', 'Erreur lors de la mise à jour du lieu d\'estivage');
        return { 
          success: false, 
          message: 'Erreur lors de la mise à jour du lieu d\'estivage',
          errors: data.errors 
        };
      }
    } catch (err) {
      console.error('Erreur lors de la mise à jour du lieu d\'estivage:', err);
      showNotification('error', 'Erreur', 'Erreur de connexion au serveur');
      return { 
        success: false, 
        message: 'Erreur de connexion au serveur'
      };
    }
  };

  // Supprimer un lieu d'estivage
  const handleDeleteEstivage = async (id: number) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce lieu d\'estivage ?')) {
      return;
    }
    
    try {
      const response = await fetch(`${API_BASE_URL}/estivages/${id}`, {
        method: 'DELETE',
      });
      
      const data: ApiResponse<Estivage> = await response.json();
      
      if (data.success) {
        fetchEstivages();
        showNotification('success', 'Succès', 'Lieu d\'estivage supprimé avec succès');
      } else {
        showNotification('error', 'Erreur', 'Erreur lors de la suppression du lieu d\'estivage');
      }
    } catch (err) {
      console.error('Erreur lors de la suppression du lieu d\'estivage:', err);
      showNotification('error', 'Erreur', 'Erreur de connexion au serveur');
    }
  };

  // Éditer un lieu d'estivage
  const handleEditEstivage = (estivage: Estivage) => {
    setEditingEstivage(estivage);
    setActiveTab('add');
  };

  // Annuler l'édition
  const handleCancelEdit = () => {
    setEditingEstivage(null);
    setActiveTab('list');
  };

  return (
    <>
      <Breadcrumb pageName="Gestion des Lieux d'Estivage" />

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
            Liste des lieux d'estivage
          </button>
          <button
            className={`px-4 py-2 text-sm font-medium ${
              activeTab === 'add'
                ? 'border-b-2 border-primary text-primary'
                : 'text-body dark:text-bodydark'
            }`}
            onClick={() => {
              setEditingEstivage(null);
              setActiveTab('add');
            }}
          >
            {editingEstivage ? 'Modifier un lieu d\'estivage' : 'Ajouter un lieu d\'estivage'}
          </button>
        </div>

        {/* Contenu des onglets */}
        <div className="rounded-sm border border-stroke bg-white shadow-default dark:border-strokedark dark:bg-boxdark">
          {activeTab === 'list' ? (
            <EstivageList 
              estivages={estivages} 
              loading={loading} 
              error={error} 
              onEdit={handleEditEstivage} 
              onDelete={handleDeleteEstivage} 
              onRefresh={fetchEstivages}
            />
          ) : (
            <EstivageForm 
              onSubmit={editingEstivage && editingEstivage.id ? 
                (data: Estivage) => handleUpdateEstivage(editingEstivage.id!, data) : 
                handleAddEstivage
              } 
              initialData={editingEstivage}
              onCancel={handleCancelEdit}
            />
          )}
        </div>
      </div>
    </>
  );
};

export default EstivagesPage;
