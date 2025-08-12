import React, { useState } from 'react';
import { Estivage } from '../../types';
import Pagination from '../../components/Pagination';
import usePagination from '../../hooks/usePagination';
import getApiBaseUrl from '../../config/api';
import { useNotification } from '../../contexts/NotificationContext';

interface EstivageListProps {
  estivages: Estivage[];
  loading: boolean;
  error: string | null;
  onEdit: (estivage: Estivage) => void;
  onDelete: (id: number) => void;
  onRefresh: () => void;
}

interface Place {
  id: number;
  nom: string;
  estivage_id: number;
}

const EstivageList: React.FC<EstivageListProps> = ({ estivages, loading, error, onEdit, onDelete, onRefresh }) => {
  const [selectedEstivage, setSelectedEstivage] = useState<Estivage | null>(null);
  const [places, setPlaces] = useState<Place[]>([]);
  const [loadingPlaces, setLoadingPlaces] = useState<boolean>(false);
  const [showPlacesModal, setShowPlacesModal] = useState<boolean>(false);
  const { showNotification } = useNotification();

  // Utiliser le hook de pagination
  const { currentItems, pageCount, currentPage, handlePageClick } = usePagination(estivages, 5);

  // Fonction pour supprimer tous les lieux d'estivage
  const handleDeleteAll = async () => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer TOUS les lieux d\'estivage et leurs places ? Cette action est irréversible.')) {
      return;
    }

    try {
      const response = await fetch(`${getApiBaseUrl()}/estivages/delete/all`, {
        method: 'DELETE',
      });

      const data = await response.json();

      if (data.success) {
        showNotification('success', 'Succès', 'Tous les lieux d\'estivage ont été supprimés avec succès');
        onRefresh(); // Rafraîchir la liste
      } else {
        showNotification('error', 'Erreur', data.message || 'Erreur lors de la suppression des lieux d\'estivage');
      }
    } catch (error) {
      console.error('Erreur:', error);
      showNotification('error', 'Erreur', 'Erreur lors de la suppression des lieux d\'estivage');
    }
  };

  // Fonction pour charger les places d'un lieu d'estivage
  const handleViewPlaces = async (estivage: Estivage) => {
    setSelectedEstivage(estivage);
    setLoadingPlaces(true);
    setShowPlacesModal(true);

    try {
      const response = await fetch(`${getApiBaseUrl()}/estivages/${estivage.id}/places`);
      const data = await response.json();
      
      if (data.success) {
        setPlaces(data.data);
      } else {
        console.error('Erreur lors du chargement des places:', data.message);
      }
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setLoadingPlaces(false);
    }
  };

  // Fonction pour supprimer une place
  const handleDeletePlace = async (placeId: number) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cette place ?')) {
      return;
    }

    try {
      const response = await fetch(`${getApiBaseUrl()}/places/${placeId}`, {
        method: 'DELETE',
      });

      const data = await response.json();

      if (data.success) {
        showNotification('success', 'Succès', 'Place supprimée avec succès');
        // Mettre à jour la liste des places
        if (selectedEstivage) {
          handleViewPlaces(selectedEstivage);
        }
      } else {
        showNotification('error', 'Erreur', data.message || 'Erreur lors de la suppression de la place');
      }
    } catch (error) {
      console.error('Erreur:', error);
      showNotification('error', 'Erreur', 'Erreur lors de la suppression de la place');
    }
  };

  // Modal pour afficher les places
  const PlacesModal = () => {
    if (!showPlacesModal) return null;

    return (
      <div className="fixed inset-0 z-999 flex items-center justify-center bg-black bg-opacity-70">
        <div className="relative w-full max-w-lg rounded-lg bg-white p-8 dark:bg-boxdark">
          <button
            onClick={() => setShowPlacesModal(false)}
            className="absolute top-4 right-4 text-gray-500 hover:text-primary"
          >
            <svg
              className="fill-current"
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M11.8913 10.0002L19.5043 2.38703C20.1623 1.72903 20.1623 0.67103 19.5043 0.01303C18.8463 -0.64497 17.7883 -0.64497 17.1303 0.01303L9.51731 7.62623L1.90431 0.01303C1.24631 -0.64497 0.188312 -0.64497 -0.469688 0.01303C-1.12769 0.67103 -1.12769 1.72903 -0.469688 2.38703L7.14331 10.0002L-0.469688 17.6132C-1.12769 18.2712 -1.12769 19.3292 -0.469688 19.9872C-0.140688 20.3162 0.304312 20.4812 0.717312 20.4812C1.13031 20.4812 1.57531 20.3162 1.90431 19.9872L9.51731 12.3742L17.1303 19.9872C17.4593 20.3162 17.9043 20.4812 18.3173 20.4812C18.7303 20.4812 19.1753 20.3162 19.5043 19.9872C20.1623 19.3292 20.1623 18.2712 19.5043 17.6132L11.8913 10.0002Z"
                fill=""
              />
            </svg>
          </button>

          <h3 className="mb-4 text-xl font-semibold text-black dark:text-white">
            Places de {selectedEstivage?.nom}
          </h3>

          {loadingPlaces ? (
            <div className="flex justify-center py-4">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : places.length === 0 ? (
            <p className="text-center text-gray-500 dark:text-gray-400 py-4">
              Aucune place n'a été trouvée pour ce lieu d'estivage.
            </p>
          ) : (
            <div className="max-h-96 overflow-y-auto">
              <table className="w-full table-auto">
                <thead className="sticky top-0 bg-white dark:bg-boxdark">
                  <tr className="bg-gray-2 text-left dark:bg-meta-4">
                    <th className="py-4 px-4 font-medium text-black dark:text-white">
                      Nom de la place
                    </th>
                    <th className="py-4 px-4 font-medium text-black dark:text-white">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {places.map((place) => (
                    <tr key={place.id}>
                      <td className="border-b border-[#eee] py-5 px-4 dark:border-strokedark">
                        <p className="text-black dark:text-white">
                          {place.nom}
                        </p>
                      </td>
                      <td className="border-b border-[#eee] py-5 px-4 dark:border-strokedark">
                        <button
                          onClick={() => handleDeletePlace(place.id)}
                          className="hover:text-danger"
                          title="Supprimer la place"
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
                              d="M10.8789 9.67504C10.5414 9.64692 10.2602 9.90004 10.232 10.2375L10.0039 13.2375C9.97578 13.5469 10.2289 13.8563 10.5383 13.8563C10.5664 13.8563 10.5664 13.8563 10.5945 13.8563C10.9039 13.8281 11.1477 13.5469 11.1477 13.2094L11.3758 10.2094C11.4039 9.87192 11.1758 9.5625 10.8789 9.67504Z"
                              fill=""
                            />
                            <path
                              d="M7.16211 9.67504C6.83398 9.5625 6.60586 9.87192 6.63398 10.2094L6.86211 13.2094C6.89023 13.5188 7.13398 13.7719 7.41523 13.7719C7.44336 13.7719 7.47148 13.7719 7.49961 13.7719C7.80898 13.7438 8.05273 13.4625 8.02461 13.125L7.79648 10.125C7.76836 9.90004 7.48711 9.64692 7.16211 9.67504Z"
                              fill=""
                            />
                          </svg>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="p-6.5 flex justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6.5">
        <div className="bg-danger-light text-danger py-3 px-4 rounded-md">
          {error}
        </div>
      </div>
    );
  }

  if (estivages.length === 0) {
    return (
      <div className="p-6.5 text-center">
        <p className="text-gray-500 dark:text-gray-400">Aucun lieu d'estivage n'a été trouvé.</p>
        <p className="text-gray-500 dark:text-gray-400 mt-2">Cliquez sur "Ajouter un lieu d'estivage" pour commencer.</p>
      </div>
    );
  }

  return (
    <div className="p-0">
      <div className="max-w-full overflow-x-auto">
        {estivages.length > 0 && (
          <div className="mb-4 flex justify-end px-4">
            <button
              onClick={handleDeleteAll}
              className="flex items-center gap-2 rounded bg-danger py-2 px-4 font-medium text-white hover:bg-opacity-80"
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
              </svg>
              Tout supprimer
            </button>
          </div>
        )}
        <table className="w-full table-auto">
          <thead>
            <tr className="bg-gray-2 text-left dark:bg-meta-4">
              <th className="py-4 px-4 font-medium text-black dark:text-white">
                Nom du lieu
              </th>
              <th className="py-4 px-4 font-medium text-black dark:text-white">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {currentItems.map((estivage) => (
              <tr key={estivage.id}>
                <td className="border-b border-[#eee] py-5 px-4 dark:border-strokedark">
                  <h5 className="font-medium text-black dark:text-white">
                    {estivage.nom}
                  </h5>
                </td>
                <td className="border-b border-[#eee] py-5 px-4 dark:border-strokedark">
                  <div className="flex items-center space-x-3.5">
                    <button
                      className="hover:text-primary"
                      onClick={() => handleViewPlaces(estivage)}
                      title="Voir les places"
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
                          d="M8.99981 14.8219C3.43106 14.8219 0.674805 9.50624 0.562305 9.28124C0.47793 9.11249 0.47793 8.88749 0.562305 8.71874C0.674805 8.49374 3.43106 3.20624 8.99981 3.20624C14.5686 3.20624 17.3248 8.49374 17.4373 8.71874C17.5217 8.88749 17.5217 9.11249 17.4373 9.28124C17.3248 9.50624 14.5686 14.8219 8.99981 14.8219ZM1.85605 8.99999C2.4748 10.0406 4.89356 13.5562 8.99981 13.5562C13.1061 13.5562 15.5248 10.0406 16.1436 8.99999C15.5248 7.95936 13.1061 4.44374 8.99981 4.44374C4.89356 4.44374 2.4748 7.95936 1.85605 8.99999Z"
                          fill=""
                        />
                        <path
                          d="M9 11.3906C7.67812 11.3906 6.60938 10.3219 6.60938 9C6.60938 7.67813 7.67812 6.60938 9 6.60938C10.3219 6.60938 11.3906 7.67813 11.3906 9C11.3906 10.3219 10.3219 11.3906 9 11.3906ZM9 7.875C8.38125 7.875 7.875 8.38125 7.875 9C7.875 9.61875 8.38125 10.125 9 10.125C9.61875 10.125 10.125 9.61875 10.125 9C10.125 8.38125 9.61875 7.875 9 7.875Z"
                          fill=""
                        />
                      </svg>
                    </button>
                    <button
                      className="hover:text-primary"
                      onClick={() => onEdit(estivage)}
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
                      onClick={() => onDelete(estivage.id!)}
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

      {/* Modal des places */}
      <PlacesModal />
    </div>
  );
};

export default EstivageList;
