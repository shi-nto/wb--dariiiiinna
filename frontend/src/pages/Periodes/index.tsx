import React, { useState, useEffect } from 'react';
import Breadcrumb from '../../components/Breadcrumbs/Breadcrumb';
import PeriodeForm from './PeriodeForm';
import PeriodeList from './PeriodeList';
import { Periode, ApiResponse, SubmitResponse } from '../../types';
import getApiBaseUrl from '../../config/api';
import { useNotification } from '../../contexts/NotificationContext';

// URL de base de l'API - Utilisation de la fonction pour déterminer l'URL dynamiquement
const API_BASE_URL = getApiBaseUrl();

const PeriodesPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'list' | 'add'>('list');
  const [periodes, setPeriodes] = useState<Periode[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [editingPeriode, setEditingPeriode] = useState<Periode | null>(null);
  const { showNotification } = useNotification();

  // Charger les périodes depuis l'API
  const fetchPeriodes = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/periodes`);
      const data: ApiResponse<Periode> = await response.json();
      
      if (data.success) {
        setPeriodes(Array.isArray(data.data) ? data.data : data.data ? [data.data] : []);
      } else {
        setError('Erreur lors du chargement des périodes');
      }
    } catch (err) {
      console.error('Erreur de connexion au serveur:', err);
      setError('Erreur de connexion au serveur');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPeriodes();
  }, []);

  // Ajouter une nouvelle période
  const handleAddPeriode = async (periodeData: Periode): Promise<SubmitResponse> => {
    try {
      const response = await fetch(`${API_BASE_URL}/periodes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(periodeData),
      });
      
      const data: ApiResponse<Periode> = await response.json();
      
      if (data.success) {
        fetchPeriodes();
        setActiveTab('list');
        showNotification('success', 'Succès', 'Période ajoutée avec succès');
        return { success: true, message: 'Période ajoutée avec succès' };
      } else {
        showNotification('error', 'Erreur', 'Erreur lors de l\'ajout de la période');
        return { 
          success: false, 
          message: 'Erreur lors de l\'ajout de la période',
          errors: data.errors 
        };
      }
    } catch (err) {
      console.error('Erreur lors de l\'ajout de la période:', err);
      showNotification('error', 'Erreur', 'Erreur de connexion au serveur');
      return { 
        success: false, 
        message: 'Erreur de connexion au serveur'
      };
    }
  };

  // Mettre à jour une période existante
  const handleUpdatePeriode = async (id: number, periodeData: Periode): Promise<SubmitResponse> => {
    try {
      const response = await fetch(`${API_BASE_URL}/periodes/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(periodeData),
      });
      
      const data: ApiResponse<Periode> = await response.json();
      
      if (data.success) {
        fetchPeriodes();
        setEditingPeriode(null);
        setActiveTab('list');
        showNotification('success', 'Succès', 'Période mise à jour avec succès');
        return { success: true, message: 'Période mise à jour avec succès' };
      } else {
        showNotification('error', 'Erreur', 'Erreur lors de la mise à jour de la période');
        return { 
          success: false, 
          message: 'Erreur lors de la mise à jour de la période',
          errors: data.errors 
        };
      }
    } catch (err) {
      console.error('Erreur lors de la mise à jour de la période:', err);
      showNotification('error', 'Erreur', 'Erreur de connexion au serveur');
      return { 
        success: false, 
        message: 'Erreur de connexion au serveur'
      };
    }
  };

  // Supprimer une période
  const handleDeletePeriode = async (id: number) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cette période ?')) {
      return;
    }
    
    try {
      const response = await fetch(`${API_BASE_URL}/periodes/${id}`, {
        method: 'DELETE',
      });
      
      const data: ApiResponse<Periode> = await response.json();
      
      if (data.success) {
        fetchPeriodes();
        showNotification('success', 'Succès', 'Période supprimée avec succès');
      } else {
        // Vérifier si l'erreur est liée à une contrainte de clé étrangère
        const hasConstraintError = data.message && (
          data.message.includes('foreign key constraint fails') ||
          data.message.toLowerCase().includes('constraint violation')
        );

        if (hasConstraintError) {
          showNotification(
            'error',
            'Suppression impossible',
            'Cette période ne peut pas être supprimée car elle est associée à des choix d\'employés. Veuillez d\'abord supprimer les choix d\'employés liés à cette période.'
          );
        } else {
          showNotification(
            'error',
            'Erreur',
            data.message || 'Une erreur est survenue lors de la suppression de la période'
          );
        }
      }
    } catch (err) {
      console.error('Erreur lors de la suppression de la période:', err);
      showNotification(
        'error',
        'Erreur de connexion',
        'La connexion au serveur a échoué. Veuillez réessayer plus tard.'
      );
    }
  };

  // Éditer une période
  const handleEditPeriode = (periode: Periode) => {
    setEditingPeriode(periode);
    setActiveTab('add');
  };

  // Annuler l'édition
  const handleCancelEdit = () => {
    setEditingPeriode(null);
    setActiveTab('list');
  };

  return (
    <>
      <Breadcrumb pageName="Gestion des Périodes" />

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
            Liste des périodes
          </button>
          <button
            className={`px-4 py-2 text-sm font-medium ${
              activeTab === 'add'
                ? 'border-b-2 border-primary text-primary'
                : 'text-body dark:text-bodydark'
            }`}
            onClick={() => {
              setEditingPeriode(null);
              setActiveTab('add');
            }}
          >
            {editingPeriode ? 'Modifier une période' : 'Ajouter une période'}
          </button>
        </div>

        {/* Contenu des onglets */}
        <div className="rounded-sm border border-stroke bg-white shadow-default dark:border-strokedark dark:bg-boxdark">
          {activeTab === 'list' ? (
            <PeriodeList 
              periodes={periodes} 
              loading={loading} 
              error={error} 
              onEdit={handleEditPeriode} 
              onDelete={handleDeletePeriode} 
            />
          ) : (
            <PeriodeForm 
              onSubmit={editingPeriode && editingPeriode.id ? 
                (data: Periode) => handleUpdatePeriode(editingPeriode.id!, data) : 
                handleAddPeriode
              } 
              initialData={editingPeriode}
              onCancel={handleCancelEdit}
            />
          )}
        </div>
      </div>
    </>
  );
};

export default PeriodesPage;
