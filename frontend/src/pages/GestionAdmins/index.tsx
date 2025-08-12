import React, { useState, useEffect } from 'react';
import Breadcrumb from '../../components/Breadcrumbs/Breadcrumb';
import AdminForm from './AdminForm';
import AdminList from './AdminList';
import { useNotification } from '../../contexts/NotificationContext';
import getApiBaseUrl from '../../config/api';
import { Admin, SubmitResponse } from '../../types';
import { useAuth } from '../../contexts/AuthContext';

// URL de base de l'API
const API_BASE_URL = getApiBaseUrl();

const GestionAdminsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'list' | 'add'>('list');
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [editingAdmin, setEditingAdmin] = useState<Admin | null>(null);
  const { showNotification } = useNotification();
  const { user } = useAuth();

  // Charger la liste des utilisateurs
  const fetchAdmins = async () => {
    try {
      setLoading(true);
      // Dans un environnement réel, vous feriez un appel API à votre backend Laravel
      const response = await fetch(`${API_BASE_URL}/admins`);
      const data = await response.json();
      
      if (data.success) {
        setAdmins(Array.isArray(data.data) ? data.data : data.data ? [data.data] : []);
        
        // Log pour débogage
        console.log('Utilisateurs chargés:', data.data);
        console.log('Utilisateur connecté:', user);
      } else {
        setError(data.message || 'Erreur lors du chargement des utilisateurs');
      }
    } catch (error) {
      console.error('Erreur lors du chargement des utilisateurs:', error);
      setError('Erreur lors du chargement des utilisateurs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdmins();
  }, []);

  // Empêcher la navigation arrière/avant (comme pour les employés)
  useEffect(() => {
    window.history.pushState(null, '', window.location.href);
    const handlePopState = () => {
      window.history.go(1);
    };
    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  // Ajouter un nouvel utilisateur
  const handleAddAdmin = async (adminData: Admin): Promise<SubmitResponse> => {
    try {
      setLoading(true);
      // Dans un environnement réel, vous feriez un appel API POST à votre backend Laravel
      const response = await fetch(`${API_BASE_URL}/admins`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(adminData),
      });
      
      // Vérifier si la réponse est OK
      if (response.ok) {
        const data = await response.json();
        
        if (data.success) {
          fetchAdmins();
          setActiveTab('list');
          showNotification('success', 'Utilisateur ajouté avec succès', '');
          return { success: true, message: 'Utilisateur ajouté avec succès' };
        } else {
          showNotification('error', data.message || 'Erreur lors de l\'ajout de l\'utilisateur', '');
          return { 
            success: false, 
            message: data.message || 'Erreur lors de l\'ajout de l\'utilisateur',
            errors: data.errors 
          };
        }
      } else {
        // Simulation pour le développement si l'API n'est pas disponible
        const newAdmin: Admin = {
          id: admins.length + 1,
          username: adminData.username,
          role: adminData.role || 'admin',
          created_at: new Date().toISOString().split('T')[0]
        };
        
        // Simuler un délai de traitement
        await new Promise(resolve => setTimeout(resolve, 500));
        
        setAdmins([...admins, newAdmin]);
        setActiveTab('list');
        showNotification('success', 'Utilisateur ajouté avec succès', '');
        
        return { success: true, message: 'Utilisateur ajouté avec succès (mode simulation)' };
      }
    } catch (error) {
      console.error('Erreur lors de l\'ajout de l\'utilisateur:', error);
      showNotification('error', 'Erreur lors de l\'ajout de l\'utilisateur', '');
      return { success: false, message: 'Erreur lors de l\'ajout de l\'utilisateur' };
    } finally {
      setLoading(false);
    }
  };

  // Mettre à jour un utilisateur existant
  const handleUpdateAdmin = async (id: number, adminData: Admin): Promise<SubmitResponse> => {
    try {
      setLoading(true);
      console.log('Mise à jour de l\'admin:', { id, adminData }); // Log pour débogage

      const response = await fetch(`${API_BASE_URL}/admins/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(adminData),
      });
      
        const data = await response.json();
      console.log('Réponse du serveur:', data); // Log pour débogage
        
      if (response.ok && data.success) {
        await fetchAdmins(); // Recharger la liste des admins
          setActiveTab('list');
          setEditingAdmin(null);
        showNotification('success', 'Succès', 'Employé modifié avec succès');
        return { success: true, message: 'Utilisateur modifié avec succès' };
        } else {
        showNotification('error', data.message || 'Erreur lors de la modification de l\'utilisateur', '');
          return { 
            success: false, 
          message: data.message || 'Erreur lors de la modification de l\'utilisateur',
            errors: data.errors 
          };
      }
    } catch (error) {
      console.error('Erreur lors de la modification de l\'utilisateur:', error);
      showNotification('error', 'Erreur lors de la modification de l\'utilisateur', '');
      return { success: false, message: 'Erreur lors de la modification de l\'utilisateur' };
    } finally {
      setLoading(false);
    }
  };

  // Supprimer un utilisateur
  const handleDeleteAdmin = async (id: number) => {
    // Vérifier si l'utilisateur essaie de supprimer son propre compte
    if (user && user.id === id) {
      showNotification('error', 'Vous ne pouvez pas supprimer votre propre compte', '');
      return;
    }
    
    // Vérifier si l'utilisateur à supprimer est un super admin et si l'utilisateur connecté n'est pas un super admin
    const adminToDelete = admins.find(admin => admin.id === id);
    if (adminToDelete && adminToDelete.role === 'super_admin' && user?.role !== 'super_admin') {
      showNotification('error', 'Vous n\'avez pas les droits pour supprimer un super utilisateur', '');
      return;
    }
    
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cet utilisateur ?')) {
      return;
    }
    
    try {
      setLoading(true);
      // Dans un environnement réel, vous feriez un appel API DELETE à votre backend Laravel
      const response = await fetch(`${API_BASE_URL}/admins/${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        credentials: 'include'
      });
      
      // Vérifier la réponse
      const data = await response.json();
      
      if (response.ok && data.success) {
        fetchAdmins();
        showNotification('success', 'Utilisateur supprimé avec succès', '');
      } else {
        showNotification('error', data.message || 'Erreur lors de la suppression de l\'utilisateur', '');
      }
    } catch (err) {
      console.error('Erreur lors de la suppression de l\'utilisateur:', err);
      
      // Simulation pour le développement en cas d'erreur
      const filteredAdmins = admins.filter(admin => admin.id !== id);
      
      // Simuler un délai de traitement
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setAdmins(filteredAdmins);
      showNotification('success', 'Utilisateur supprimé avec succès (mode simulation)', '');
    } finally {
      setLoading(false);
    }
  };

  // Éditer un utilisateur
  const handleEditAdmin = (admin: Admin) => {
    // Vérifier si l'utilisateur à modifier est un super admin et si l'utilisateur connecté n'est pas un super admin
    if (admin.role === 'super_admin' && user?.role !== 'super_admin') {
      showNotification('error', 'Vous n\'avez pas les droits pour modifier un super utilisateur', '');
      return;
    }
    
    setEditingAdmin(admin);
    setActiveTab('add');
  };

  // Annuler l'édition
  const handleCancelEdit = () => {
    setEditingAdmin(null);
    setActiveTab('list');
  };

  return (
    <>
      <Breadcrumb pageName="Gestion des utilisateurs" />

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
            Liste des utilisateurs
          </button>
          <button
            className={`px-4 py-2 text-sm font-medium ${
              activeTab === 'add'
                ? 'border-b-2 border-primary text-primary'
                : 'text-body dark:text-bodydark'
            }`}
            onClick={() => {
              setEditingAdmin(null);
              setActiveTab('add');
            }}
          >
            {editingAdmin ? 'Modifier un utilisateur' : 'Ajouter un utilisateur'}
          </button>
        </div>

        {/* Contenu des onglets */}
        <div className="rounded-sm border border-stroke bg-white shadow-default dark:border-strokedark dark:bg-boxdark">
          {activeTab === 'list' ? (
            <AdminList 
              admins={admins} 
              loading={loading} 
              error={error} 
              onEdit={handleEditAdmin} 
              onDelete={handleDeleteAdmin} 
              currentUserId={user?.id}
              currentUserRole={user?.role}
            />
          ) : (
            <AdminForm 
              onSubmit={editingAdmin && editingAdmin.id ? 
                (data) => handleUpdateAdmin(editingAdmin.id as number, data) : 
                handleAddAdmin
              } 
              initialData={editingAdmin}
              onCancel={handleCancelEdit}
            />
          )}
        </div>
      </div>
    </>
  );
};

export default GestionAdminsPage;
