import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import getApiBaseUrl from '../../config/api';
import { useNotification } from '../../contexts/NotificationContext';
import Breadcrumb from '../../components/Breadcrumbs/Breadcrumb';
import PlaceForm from './PlaceForm';
import Pagination from '../../components/Pagination';
import usePagination from '../../hooks/usePagination';

import { Place } from '../../types';

const PlaceList = () => {
  const { showNotification } = useNotification();
  const [places, setPlaces] = useState<Place[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('list');
  const [editingPlace, setEditingPlace] = useState<Place | undefined>(undefined);

  // Utiliser le hook de pagination
  const { currentItems, pageCount, currentPage, handlePageClick } = usePagination(places, 5);

  useEffect(() => {
    fetchPlaces();
  }, []);
  
  // Fonction pour afficher une notification après une action
  const notifyAction = (success: boolean, action: string) => {
    if (success) {
      showNotification('success', 'Succès', `Place ${action} avec succès`);
    } else {
      showNotification('error', 'Erreur', `Erreur lors de l'${action} de la place`);
    }
  };

  const fetchPlaces = async (page = 1) => {
    try {
      setLoading(true);
      // Ajout de logs pour déboguer l'URL
      const url = `${getApiBaseUrl()}/places?page=${Number(page)}`;
      console.log('Fetching places from URL:', url);
      
      const response = await fetch(url);
      console.log('Response status:', response.status);
      console.log('Response headers:', response.headers);
      
      // Vérifier si la réponse est OK avant de la traiter
      if (!response.ok) {
        console.error('Response not OK:', response.status, response.statusText);
        throw new Error(`Erreur lors de la récupération des places: ${response.status} ${response.statusText}`);
      }
      
      // Convertir la réponse en JSON et la logger
      const data = await response.json();
      console.log('API response data:', data);
      
      if (data.success) {
        setPlaces(data.data);
      } else {
        console.error('API returned success=false:', data.message);
        showNotification('error', 'Erreur', data.message || 'Erreur lors de la récupération des places');
      }
    } catch (error) {
      console.error('Error fetching places:', error);
      showNotification('error', 'Erreur', 'Erreur lors de la récupération des places');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (placeId: number) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette place ?')) {
      try {
        const response = await fetch(`${getApiBaseUrl()}/places/${placeId}`, {
          method: 'DELETE',
        });
      
        if (!response.ok) {
          throw new Error('Erreur lors de la suppression de la place');
        }
      
        const data = await response.json();
      
        if (data.success) {
          notifyAction(true, 'supprimée');
          fetchPlaces();
        } else {
          notifyAction(false, 'suppression');
        }
      } catch (error) {
        console.error('Error deleting place:', error);
        notifyAction(false, 'suppression');
      }
    }
  };

  const handleEdit = (place: Place) => {
    setEditingPlace(place);
    setActiveTab('add');
  };

  const handleFormSuccess = () => {
    fetchPlaces();
    setActiveTab('list');
    setEditingPlace(undefined);
  };

  return (
    <>
      <Breadcrumb pageName="Gestion des Places" />
      
      {/* Onglets de navigation */}
      <div className="flex mb-6 border-b border-stroke">
        <button
          className={`px-4 py-2 text-sm font-medium ${
            activeTab === 'list'
              ? 'text-primary border-b-2 border-primary'
              : 'text-body dark:text-bodydark'
          }`}
          onClick={() => {
            setActiveTab('list');
            setEditingPlace(undefined);
          }}
        >
          Liste des places
        </button>
        <button
          className={`px-4 py-2 text-sm font-medium ${
            activeTab === 'add'
              ? 'text-primary border-b-2 border-primary'
              : 'text-body dark:text-bodydark'
          }`}
          onClick={() => setActiveTab('add')}
        >
          {editingPlace ? 'Modifier une place' : 'Ajouter une place'}
        </button>
      </div>

      {activeTab === 'list' ? (
        <>
          <div className="rounded-sm border border-stroke bg-white shadow-default dark:border-strokedark dark:bg-boxdark">
            {loading ? (
              <div className="p-6.5 flex justify-center">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
              </div>
            ) : error ? (
              <div className="p-6.5">
                <div className="bg-danger-light text-danger py-3 px-4 rounded-md">
                  {error}
                </div>
              </div>
            ) : places.length === 0 ? (
              <div className="p-6.5 text-center">
                <p className="text-gray-500 dark:text-gray-400">Aucune place n'a été trouvée.</p>
                <p className="text-gray-500 dark:text-gray-400 mt-2">Cliquez sur "Ajouter une place" pour commencer.</p>
              </div>
            ) : (
              <div className="p-0">
                <div className="max-w-full overflow-x-auto">
                  <table className="w-full table-auto">
                    <thead>
                      <tr className="bg-gray-2 text-left dark:bg-meta-4">
                        <th className="py-4 px-4 font-medium text-black dark:text-white">
                          Nom
                        </th>
                        <th className="py-4 px-4 font-medium text-black dark:text-white">
                          Lieu d'estivage
                        </th>
                        <th className="py-4 px-4 font-medium text-black dark:text-white">
                          Nombre d'appartements
                        </th>
                        <th className="py-4 px-4 font-medium text-black dark:text-white">
                          Prix (DH)
                        </th>
                        <th className="py-4 px-4 font-medium text-black dark:text-white">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentItems.map((place) => (
                        <tr key={place.id}>
                          <td className="border-b border-[#eee] py-5 px-4 dark:border-strokedark">
                            <h5 className="font-medium text-black dark:text-white">
                              {place.nom}
                            </h5>
                          </td>
                          <td className="border-b border-[#eee] py-5 px-4 dark:border-strokedark">
                            <p className="text-black dark:text-white">
                              {place.estivage?.nom || 'Non assigné'}
                            </p>
                          </td>
                          <td className="border-b border-[#eee] py-5 px-4 dark:border-strokedark">
                            <p className="text-black dark:text-white">
                              {place.nb_appartements}
                            </p>
                          </td>
                          <td className="border-b border-[#eee] py-5 px-4 dark:border-strokedark">
                            <p className="text-black dark:text-white">
                              {place.prix?.toLocaleString('fr-FR')} DH
                            </p>
                          </td>
                          <td className="border-b border-[#eee] py-5 px-4 dark:border-strokedark">
                            <div className="flex items-center space-x-3.5">
                              <button
                                className="hover:text-primary"
                                onClick={() => handleEdit(place)}
                                title="Modifier"
                              >
                                <svg
                                  className="fill-current"
                                  width="18"
                                  height="18"
                                  viewBox="0 0 18 18"
                                  fill="none"
                                  xmlns="http://www.w3.org/2000/svg"
                                >
                                  <path
                                    d="M16.8754 11.6719C16.5379 11.6719 16.2285 11.9531 16.2285 12.3187V14.8219C16.2285 15.075 16.0316 15.2719 15.7785 15.2719H2.22227C1.96914 15.2719 1.77227 15.075 1.77227 14.8219V12.3187C1.77227 11.9812 1.49102 11.6719 1.12539 11.6719C0.759766 11.6719 0.478516 11.9531 0.478516 12.3187V14.8219C0.478516 15.7781 1.23789 16.5375 2.19414 16.5375H15.7785C16.7348 16.5375 17.4941 15.7781 17.4941 14.8219V12.3187C17.5223 11.9531 17.2129 11.6719 16.8754 11.6719Z"
                                    fill=""
                                  />
                                  <path
                                    d="M8.55074 12.3469C8.66324 12.4594 8.83199 12.5156 9.00074 12.5156C9.16949 12.5156 9.31012 12.4594 9.45074 12.3469L13.4726 8.43752C13.7257 8.1844 13.7257 7.79065 13.5007 7.53752C13.2476 7.2844 12.8539 7.2844 12.6007 7.5094L9.64762 10.4063V2.1094C9.64762 1.7719 9.36637 1.46252 9.00074 1.46252C8.66324 1.46252 8.35387 1.74377 8.35387 2.1094V10.4063L5.40074 7.53752C5.14762 7.2844 4.75387 7.31252 4.50074 7.53752C4.24762 7.79065 4.27574 8.1844 4.50074 8.43752L8.55074 12.3469Z"
                                    fill=""
                                  />
                                </svg>
                              </button>
                              <button
                                className="hover:text-primary"
                                onClick={() => handleDelete(place.id!)}
                                title="Supprimer"
                              >
                                <svg
                                  className="fill-current"
                                  width="18"
                                  height="18"
                                  viewBox="0 0 18 18"
                                  fill="none"
                                  xmlns="http://www.w3.org/2000/svg"
                                >
                                  <path
                                    d="M13.7535 2.47502H11.5879V1.9969C11.5879 1.15315 10.9129 0.478149 10.0691 0.478149H7.90352C7.05977 0.478149 6.38477 1.15315 6.38477 1.9969V2.47502H4.21914C3.40352 2.47502 2.72852 3.15002 2.72852 3.96565V4.8094C2.72852 5.42815 3.09414 5.9344 3.62852 6.1594L4.07852 15.4688C4.13477 16.6219 5.09102 17.5219 6.24414 17.5219H11.7004C12.8535 17.5219 13.8098 16.6219 13.866 15.4688L14.3441 6.13127C14.8785 5.90627 15.2441 5.3719 15.2441 4.78127V3.93752C15.2441 3.15002 14.5691 2.47502 13.7535 2.47502ZM7.67852 1.9969C7.67852 1.85627 7.79102 1.74377 7.93164 1.74377H10.0973C10.2379 1.74377 10.3504 1.85627 10.3504 1.9969V2.47502H7.70664V1.9969H7.67852ZM4.02227 3.96565C4.02227 3.85315 4.10664 3.74065 4.24727 3.74065H13.7535C13.866 3.74065 13.9785 3.82502 13.9785 3.96565V4.8094C13.9785 4.9219 13.8941 5.0344 13.7535 5.0344H4.24727C4.13477 5.0344 4.02227 4.95002 4.02227 4.8094V3.96565ZM11.7285 16.2563H6.27227C5.79414 16.2563 5.40039 15.8906 5.37227 15.3844L4.95039 6.2719H13.0785L12.6566 15.3844C12.6004 15.8625 12.2066 16.2563 11.7285 16.2563Z"
                                    fill=""
                                  />
                                  <path
                                    d="M9.00039 9.11255C8.66289 9.11255 8.35352 9.3938 8.35352 9.75942V13.3313C8.35352 13.6688 8.63477 13.9782 9.00039 13.9782C9.33789 13.9782 9.64727 13.6969 9.64727 13.3313V9.75942C9.64727 9.3938 9.33789 9.11255 9.00039 9.11255Z"
                                    fill=""
                                  />
                                  <path
                                    d="M10.8789 9.67504C10.5414 9.64692 10.2602 9.90004 10.232 10.2375L10.0039 13.2375C9.97578 13.5469 10.1852 13.8563 10.4664 13.8563C10.4664 13.8563 10.4664 13.8563 10.4945 13.8563C10.8039 13.8281 11.1477 13.5469 11.1477 13.2094L11.3758 10.2094C11.4039 9.87192 11.1758 9.5625 10.8789 9.67504Z"
                                    fill=""
                                  />
                                  <path
                                    d="M7.16211 9.67504C6.83398 9.5625 6.60586 9.87192 6.63398 10.2094L6.86211 13.2094C6.89023 13.5188 7.13398 13.7719 7.41523 13.7719C7.44336 13.7719 7.47148 13.7719 7.49961 13.7719C7.80898 13.7438 8.05273 13.4625 8.02461 13.125L7.79648 10.125C7.76836 9.90004 7.48711 9.64692 7.16211 9.67504Z"
                                    fill=""
                                  />
                                </svg>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                
                {/* Pagination */}
                <Pagination 
                  pageCount={pageCount}
                  currentPage={currentPage}
                  onPageChange={handlePageClick}
                />
              </div>
            )}
          </div>
        </>
      ) : (
        <PlaceForm
          onSuccess={handleFormSuccess}
          editingPlace={editingPlace}
        />
      )}
    </>
  );
};

export default PlaceList;
