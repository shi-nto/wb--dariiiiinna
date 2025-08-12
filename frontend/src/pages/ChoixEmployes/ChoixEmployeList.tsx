import { useState, useEffect, useRef } from 'react';
import { useNotification } from '../../contexts/NotificationContext';
import getApiBaseUrl from '../../config/api';
import ChoixEmployeDetails from './ChoixEmployeDetails';
import AffectationsTable from './AffectationsTable';
import { ChoixEmploye } from '../../types/choixEmploye';
import Pagination from '../../components/Pagination';
import EmployeDetailsForm from './EmployeDetailsForm';
import ficheIcon from '../../images/fiche.png';

// Interface pour les types d'employés
interface TypeEmploye {
  id: number;
  libelle: string;
}

// Ajouter ces interfaces
interface Place {
  id: number;
  nom: string;
}

interface Periode {
  id: number;
  libelle: string;
}

const ChoixEmployeList = () => {
  const { showNotification } = useNotification();
  const [choixEmployes, setChoixEmployes] = useState<ChoixEmploye[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [selectedEmploye, setSelectedEmploye] = useState<ChoixEmploye | null>(null);
  const [showDetails, setShowDetails] = useState<boolean>(false);
  const [showAffectationsTable, setShowAffectationsTable] = useState<boolean>(false);
  const [showDetailsForm, setShowDetailsForm] = useState<boolean>(false);
  const [selectedChoixId, setSelectedChoixId] = useState<number | null>(null);
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const itemsPerPage = 5;

  const [selectedEmployee, setSelectedEmployee] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [isDropdownOpen, setIsDropdownOpen] = useState<boolean>(false);
  const [employees, setEmployees] = useState<any[]>([]);
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  // État pour les types d'employés
  const [typesEmployes, setTypesEmployes] = useState<TypeEmploye[]>([]);
  const [selectedType, setSelectedType] = useState<string>('');

  // Ajouter ces états
  const [places, setPlaces] = useState<Place[]>([]);
  const [periodes, setPeriodes] = useState<Periode[]>([]);
  const [selectedPlace, setSelectedPlace] = useState<string>('');
  const [selectedPeriode, setSelectedPeriode] = useState<string>('');

  // Ajouter un état pour les employés filtrés
  const [filteredEmployees, setFilteredEmployees] = useState<any[]>([]);

  const handlePageChange = (selectedItem: { selected: number }) => {
    setCurrentPage(selectedItem.selected);
    fetchChoixEmployes(selectedItem.selected + 1); // API utilise des pages basées sur 1
  };

  useEffect(() => {
    fetchChoixEmployes(1);
    fetchTypesEmployes();
    fetchPlaces();     // Ajouter cet appel
    fetchPeriodes();   // Ajouter cet appel
  }, []);

  // Fonction pour récupérer les types d'employés
  const fetchTypesEmployes = async () => {
    try {
      const response = await fetch(`${getApiBaseUrl()}/types-employes`);
      const data = await response.json();
      
      if (data.success) {
        setTypesEmployes(data.data || []);
      } else {
        console.error('Erreur lors du chargement des types d\'employés:', data.message);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des types d\'employés:', error);
    }
  };

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        setLoading(true);
        const response = await fetch(`${getApiBaseUrl()}/employes`);
        const data = await response.json();
        
        if (data.success) {
          if (Array.isArray(data.data)) {
            setEmployees(data.data);
          } else {
            setEmployees([]);
          }
        } else {
          console.error('Erreur lors du chargement des employés:', data.message);
          showNotification('error', 'Erreur', 'Impossible de charger la liste des employés.');
        }
      } catch (error) {
        console.error('Erreur lors du chargement des employés:', error);
        showNotification('error', 'Erreur', 'Erreur de connexion au serveur.');
      } finally {
        setLoading(false);
      }
    };

    fetchEmployees();
  }, [showNotification]);

  const fetchChoixEmployes = async (page: number = 1) => {
    try {
      setLoading(true);
      
      // Construire l'URL avec les paramètres de filtrage
      let url = `${getApiBaseUrl()}/choix-employes?page=${page}&per_page=${itemsPerPage}`;
      
      // Ajouter les filtres à l'URL s'ils sont sélectionnés
      if (selectedEmployee) {
        url += `&employe_id=${selectedEmployee}`;
      }
      if (selectedType) {
        url += `&type_id=${selectedType}`;
      }
      if (selectedPlace) {
        url += `&place_id=${selectedPlace}`;
      }
      if (selectedPeriode) {
        url += `&periode_id=${selectedPeriode}`;
      }
      
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error('Erreur lors de la récupération des choix des employés');
      }
      
      const data = await response.json();
      
      if (data.success) {
        setChoixEmployes(data.data);
        // Conversion explicite en nombre pour résoudre l'erreur TypeScript
        const lastPage = typeof data.meta?.last_page === 'string' 
          ? parseInt(data.meta.last_page, 10) 
          : (data.meta?.last_page || Math.ceil((data.meta?.total || 0) / itemsPerPage));
        setTotalPages(lastPage);
      } else {
        showNotification('error', 'Erreur', data.message || 'Erreur lors de la récupération des choix des employés');
      }
    } catch (error) {
      console.error('Erreur:', error);
      showNotification('error', 'Erreur', 'Erreur lors de la récupération des choix des employés');
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = (choix: ChoixEmploye) => {
    setSelectedEmploye(choix);
    setShowDetails(true);
  };

  const handleCloseDetails = () => {
    setShowDetails(false);
    setSelectedEmploye(null);
    // Rafraîchir la liste après la fermeture des détails (au cas où des modifications ont été faites)
    fetchChoixEmployes(currentPage + 1);
  };

  const handleShowAffectationsTable = () => {
    setShowAffectationsTable(true);
  };

  const handleCloseAffectationsTable = () => {
    setShowAffectationsTable(false);
  };

  const handleShowDetailsForm = (choixId: number) => {
    setSelectedChoixId(choixId);
    setShowDetailsForm(true);
  };

  const handleCloseDetailsForm = () => {
    setShowDetailsForm(false);
    setSelectedChoixId(null);
  };

  // Modifier la fonction de filtrage
  const filteredChoixEmployes = choixEmployes;

  // Ajouter une fonction pour obtenir les informations sur les choix
  const getChoixInfo = (choix: ChoixEmploye) => {
    let placeInfo = '';
    let periodeInfo = '';

    // Trouver le numéro du choix pour la place
    if (choix.place_1_id?.toString() === selectedPlace) placeInfo = '1er choix';
    else if (choix.place_2_id?.toString() === selectedPlace) placeInfo = '2ème choix';
    else if (choix.place_3_id?.toString() === selectedPlace) placeInfo = '3ème choix';

    // Trouver le numéro du choix pour la période
    if (choix.periode_1_id?.toString() === selectedPeriode) periodeInfo = '1er choix';
    else if (choix.periode_2_id?.toString() === selectedPeriode) periodeInfo = '2ème choix';
    else if (choix.periode_3_id?.toString() === selectedPeriode) periodeInfo = '3ème choix';

    return `Place: ${placeInfo}, Période: ${periodeInfo}`;
  };

  // Modifier le gestionnaire de recherche
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchTerm(value);
    
    if (value === '') {
      // Ne pas fermer la liste déroulante quand le champ est vide
      setFilteredEmployees(employees); // Afficher tous les employés
    } else {
      // Filtrer les employés basé sur la recherche
      const searchResults = employees.filter(emp => {
        const searchStr = `${emp.matricule} ${emp.nom} ${emp.prenom}`.toLowerCase();
        return searchStr.includes(value.toLowerCase());
      });
      setFilteredEmployees(searchResults);
    }
  };

  // Ajouter un gestionnaire de focus
  const handleInputFocus = () => {
    setFilteredEmployees(employees); // Afficher tous les employés
    setIsDropdownOpen(true);
  };

  // Modifier le gestionnaire de sélection d'employé
  const handleEmployeeSelect = (employee: any) => {
    if (!employee || !employee.id) {
      console.warn('Tentative de sélection d\'un employé invalide');
      return;
    }
    
    setSelectedEmployee(employee.id.toString());
    setSearchTerm(`${employee.matricule} - ${employee.nom} ${employee.prenom}`);
    setIsDropdownOpen(false);
  };

  // Modifier le gestionnaire de changement de type
  const handleTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedType(e.target.value);
  };

  // Modifier les gestionnaires de place et période
  const handlePlaceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedPlace(e.target.value);
  };

  const handlePeriodeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedPeriode(e.target.value);
  };

  // Fermer le dropdown quand on clique en dehors
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Modifier la fonction handleDeleteAllChoices
  const handleDeleteAllChoices = async () => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer tous les choix des employés et leurs affectations ? Cette action est irréversible.')) {
      return;
    }

    try {
      setIsDeleting(true);

      const response = await fetch(`${getApiBaseUrl()}/choix-employes/delete/all`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        }
      });

      const data = await response.json();

      if (data.success) {
        showNotification(
          'success',
          'Suppression réussie',
          `${data.data.choix_supprimes} choix et ${data.data.affectations_supprimees} affectations ont été supprimés.`
        );
        await fetchChoixEmployes(1);
      } else {
        throw new Error(data.message || 'Erreur lors de la suppression');
      }
    } catch (error) {
      console.error('Erreur lors de la suppression:', error);
      showNotification(
        'error',
        'Erreur',
        'Une erreur est survenue lors de la suppression des données'
      );
    } finally {
      setIsDeleting(false);
    }
  };

  // Ajouter ces fonctions
  const fetchPlaces = async () => {
    try {
      const response = await fetch(`${getApiBaseUrl()}/places`);
      const data = await response.json();
      
      if (data.success) {
        setPlaces(data.data || []);
      } else {
        console.error('Erreur lors du chargement des places:', data.message);
        showNotification('error', 'Erreur', 'Impossible de charger la liste des places.');
      }
    } catch (error) {
      console.error('Erreur lors du chargement des places:', error);
      showNotification('error', 'Erreur', 'Erreur de connexion au serveur.');
    }
  };

  const fetchPeriodes = async () => {
    try {
      const response = await fetch(`${getApiBaseUrl()}/periodes`);
      const data = await response.json();
      
      if (data.success) {
        setPeriodes(data.data || []);
      } else {
        console.error('Erreur lors du chargement des périodes:', data.message);
        showNotification('error', 'Erreur', 'Impossible de charger la liste des périodes.');
      }
    } catch (error) {
      console.error('Erreur lors du chargement des périodes:', error);
      showNotification('error', 'Erreur', 'Erreur de connexion au serveur.');
    }
  };

  // Ajouter la fonction de suppression d'un choix
  const handleDeleteChoice = async (choixId: number) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce choix ?')) {
      return;
    }

    try {
      const response = await fetch(`${getApiBaseUrl()}/choix-employes/${choixId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        }
      });

      const data = await response.json();

      if (data.success) {
        showNotification(
          'success',
          'Suppression réussie',
          'Le choix a été supprimé avec succès'
        );
        // Rafraîchir la liste
        await fetchChoixEmployes(currentPage + 1);
      } else {
        throw new Error(data.message || 'Erreur lors de la suppression');
      }
    } catch (error) {
      console.error('Erreur lors de la suppression:', error);
      showNotification(
        'error',
        'Erreur',
        'Une erreur est survenue lors de la suppression du choix'
      );
    }
  };

  // Ajouter un useEffect pour réinitialiser la pagination lors du filtrage
  useEffect(() => {
    setCurrentPage(0);
    fetchChoixEmployes(1);
  }, [selectedEmployee, selectedType, selectedPlace, selectedPeriode]);

  return (
    <div className="flex flex-col gap-5">
      {/* Boutons d'action en haut */}
      <div className="flex flex-col md:flex-row justify-end gap-3 mb-4">
        <button
          onClick={handleShowAffectationsTable}
          className="inline-flex items-center justify-center rounded-md bg-primary py-2 px-6 text-center font-medium text-white hover:bg-opacity-90"
        >
          Tableau des affectations
        </button>
        <button
          onClick={handleDeleteAllChoices}
          disabled={isDeleting}
          className="inline-flex items-center justify-center rounded-md bg-danger py-2 px-6 text-center font-medium text-white hover:bg-opacity-90 disabled:opacity-50"
        >
          {isDeleting ? (
            <>
              <span className="mr-2">Suppression en cours...</span>
              <span className="animate-spin">⌛</span>
            </>
          ) : (
            'Renitialiser pour annee prochaine'
          )}
        </button>
      </div>

      {/* Filtres place et période */}
      <div className="space-y-4">
        <h3 className="font-medium text-black dark:text-white">
          Filtrer par place et période
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Place
            </label>
            <select
              className="w-full rounded-lg border border-stroke bg-transparent py-2 pl-4 pr-6 outline-none focus:border-primary focus-visible:shadow-none dark:border-form-strokedark dark:bg-form-input dark:focus:border-primary"
              value={selectedPlace}
              onChange={handlePlaceChange}
            >
              <option value="">Sélectionner une place</option>
              {places.map((place) => (
                <option key={place.id} value={place.id}>
                  {place.nom}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Période
            </label>
            <select
              className="w-full rounded-lg border border-stroke bg-transparent py-2 pl-4 pr-6 outline-none focus:border-primary focus-visible:shadow-none dark:border-form-strokedark dark:bg-form-input dark:focus:border-primary"
              value={selectedPeriode}
              onChange={handlePeriodeChange}
            >
              <option value="">Sélectionner une période</option>
              {periodes.map((periode) => (
                <option key={periode.id} value={periode.id}>
                  {periode.libelle}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Séparateur */}
      <div className="border-t border-stroke dark:border-strokedark my-4"></div>

      {/* Section des filtres de recherche */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        {/* Recherche par employé */}
        <div className="relative">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Rechercher un employé (par matricule, nom ou prénom)
          </label>
          <input
            type="text"
            placeholder="Rechercher..."
            value={searchTerm}
            onChange={handleSearchChange}
            onFocus={handleInputFocus}
            className="w-full rounded-lg border border-stroke bg-transparent py-2 pl-4 pr-6 outline-none focus:border-primary focus-visible:shadow-none dark:border-form-strokedark dark:bg-form-input dark:focus:border-primary"
          />
          {isDropdownOpen && (
            <div
              ref={dropdownRef}
              className="absolute z-50 w-full mt-1 bg-white dark:bg-boxdark border border-stroke dark:border-strokedark rounded-lg shadow-lg max-h-60 overflow-y-auto"
            >
              {filteredEmployees.length > 0 ? (
                filteredEmployees.map((emp) => (
                  <div
                    key={emp.id}
                    onClick={() => handleEmployeeSelect(emp)}
                    className="px-4 py-2 hover:bg-gray-100 dark:hover:bg-meta-4 cursor-pointer"
                  >
                    {`${emp.matricule} - ${emp.nom} ${emp.prenom}`}
                  </div>
                ))
              ) : (
                <div className="px-4 py-2 text-gray-500 dark:text-gray-400">
                  Aucun employé trouvé
                </div>
              )}
            </div>
          )}
        </div>

        {/* Filtre par type d'employé */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Filtrer par type d'employé
          </label>
          <select
            className="w-full rounded-lg border border-stroke bg-transparent py-2 pl-4 pr-6 outline-none focus:border-primary focus-visible:shadow-none dark:border-form-strokedark dark:bg-form-input dark:focus:border-primary"
            value={selectedType}
            onChange={handleTypeChange}
          >
            <option value="">Tous les types</option>
            {typesEmployes.map((type) => (
              <option key={type.id} value={type.id}>
                {type.libelle}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table des résultats */}
      <div className="rounded-sm border border-stroke bg-white shadow-default dark:border-strokedark dark:bg-boxdark">
        <div className="border-b border-stroke py-4 px-6 dark:border-strokedark">
          <h3 className="font-medium text-black dark:text-white">
            Liste des choix des employés
          </h3>
        </div>
        <div className="p-6">
          {/* Contenu du tableau */}
          {loading ? (
            <div className="flex items-center justify-center h-40">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
            </div>
          ) : filteredChoixEmployes.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-lg text-gray-500 dark:text-gray-400">
                {selectedEmployee ? "Aucun choix trouvé pour cet employé." : "Aucun choix d'employé n'a été trouvé."}
              </p>
            </div>
          ) : (
            <div>
              <div className="overflow-x-auto">
                <table className="w-full table-auto">
                  <thead>
                    <tr className="bg-gray-2 text-left dark:bg-meta-4">
                      <th className="py-4 px-4 font-medium text-black dark:text-white">
                        Matricule
                      </th>
                      <th className="py-4 px-4 font-medium text-black dark:text-white">
                        Nom
                      </th>
                      <th className="py-4 px-4 font-medium text-black dark:text-white">
                        Prénom
                      </th>
                      <th className="py-4 px-4 font-medium text-black dark:text-white">
                        Nom d'utilisateur
                      </th>
                      {selectedPlace && selectedPeriode && (
                        <th className="py-4 px-4 font-medium text-black dark:text-white">
                          Détails des choix
                        </th>
                      )}
                      <th className="py-4 px-4 font-medium text-black dark:text-white">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredChoixEmployes.map((choix) => (
                      <tr key={choix.id}>
                        <td className="border-b border-[#eee] py-4 px-4 dark:border-strokedark">
                          {choix.employe.matricule}
                        </td>
                        <td className="border-b border-[#eee] py-4 px-4 dark:border-strokedark">
                          {choix.employe.nom}
                        </td>
                        <td className="border-b border-[#eee] py-4 px-4 dark:border-strokedark">
                          {choix.employe.prenom}
                        </td>
                        <td className="border-b border-[#eee] py-4 px-4 dark:border-strokedark">
                          {choix.employe.username}
                        </td>
                        {selectedPlace && selectedPeriode && (
                          <td className="border-b border-[#eee] py-4 px-4 dark:border-strokedark">
                            {getChoixInfo(choix)}
                          </td>
                        )}
                        <td className="border-b border-[#eee] py-4 px-4 dark:border-strokedark">
                          <div className="flex items-center space-x-3.5">
                            <button
                              onClick={() => handleViewDetails(choix)}
                              className="hover:text-primary"
                              title="Voir détails"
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
                                  d="M8.99981 14.8219C3.43106 14.8219 0.674805 9.50624 0.562305 9.28124C0.47793 9.11249 0.47793 8.88749 0.562305 8.71874C0.674805 8.49374 3.43106 3.17812 8.99981 3.17812C14.5686 3.17812 17.3248 8.49374 17.4373 8.71874C17.5217 8.88749 17.5217 9.11249 17.4373 9.28124C17.3248 9.50624 14.5686 14.8219 8.99981 14.8219ZM1.85605 8.99999C2.4748 10.0406 4.89356 13.5562 8.99981 13.5562C13.1061 13.5562 15.5248 10.0406 16.1436 8.99999C15.5248 7.95936 13.1061 4.44374 8.99981 4.44374C4.89356 4.44374 2.4748 7.95936 1.85605 8.99999Z"
                                  fill=""
                                />
                                <path
                                  d="M9 11.3906C7.67812 11.3906 6.60938 10.3219 6.60938 9C6.60938 7.67813 7.67812 6.60938 9 6.60938C10.3219 6.60938 11.3906 7.67813 11.3906 9C11.3906 10.3219 10.3219 11.3906 9 11.3906ZM9 7.875C8.38125 7.875 7.875 8.38125 7.875 9C7.875 9.61875 8.38125 10.125 9 10.125C9.61875 10.125 10.125 9.61875 10.125 9C10.125 8.38125 9.61875 7.875 9 7.875Z"
                                  fill=""
                                />
                              </svg>
                            </button>
                            <button
                              onClick={() => handleDeleteChoice(choix.id)}
                              className="hover:text-danger"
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
                                  d="M10.8789 9.67504C10.5414 9.64692 10.2602 9.90004 10.232 10.2375L10.0039 13.8094C9.97578 14.1469 10.2289 14.4281 10.5664 14.4563C10.5852 14.4563 10.6039 14.4563 10.6227 14.4563C10.9227 14.4563 11.1852 14.2219 11.2133 13.9219L11.4414 10.35C11.4695 10.0125 11.2164 9.73129 10.8789 9.67504Z"
                                  fill=""
                                />
                                <path
                                  d="M7.12177 9.67504C6.78427 9.73129 6.53115 10.0125 6.55927 10.35L6.78739 13.9219C6.81552 14.2219 7.07802 14.4563 7.37802 14.4563C7.39677 14.4563 7.41552 14.4563 7.43427 14.4563C7.77177 14.4281 8.02489 14.1469 7.99677 13.8094L7.76864 10.2375C7.74052 9.90004 7.45927 9.64692 7.12177 9.67504Z"
                                  fill=""
                                />
                              </svg>
                            </button>
                            <button
                              onClick={() => handleShowDetailsForm(choix.id)}
                              className="hover:opacity-80"
                              title="Fiche"
                            >
                              <img
                                src={ficheIcon}
                                alt="Fiche"
                                className="w-5 h-5"
                              />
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
                pageCount={totalPages}
                currentPage={currentPage}
                onPageChange={handlePageChange}
              />
            </div>
          )}
        </div>
      </div>

      {/* Modales */}
      {showAffectationsTable && (
        <AffectationsTable onClose={handleCloseAffectationsTable} />
      )}
      {showDetails && selectedEmploye && (
        <ChoixEmployeDetails
          choix={selectedEmploye}
          onClose={handleCloseDetails}
        />
      )}
      {showDetailsForm && selectedChoixId && (
        <EmployeDetailsForm
          choixId={selectedChoixId}
          onClose={handleCloseDetailsForm}
        />
      )}
    </div>
  );
};

export default ChoixEmployeList;
