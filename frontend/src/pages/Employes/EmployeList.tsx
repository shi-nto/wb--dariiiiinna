import React, { useState, useRef } from 'react';
import Pagination from '../../components/Pagination';
import usePagination from '../../hooks/usePagination';

interface EmployeListProps {
  employes: any[];
  loading: boolean;
  error: string | null;
  onEdit?: (employe: any) => void;
  onDelete: (id: number) => void;
}

const EmployeList: React.FC<EmployeListProps> = ({ employes, loading, error, onEdit, onDelete }) => {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedEmployee, setSelectedEmployee] = useState<string>('');
  const [isDropdownOpen, setIsDropdownOpen] = useState<boolean>(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Filtrer les employés en fonction de la recherche
  const filteredEmployes = employes.filter(employe => {
    if (selectedEmployee) {
      return employe.id.toString() === selectedEmployee;
    }
    return true;
  });

  // Utiliser le hook de pagination avec les employés filtrés
  const { currentItems, pageCount, currentPage, handlePageClick } = usePagination(filteredEmployes, 5);

  // Gérer la sélection d'un employé
  const handleEmployeeSelect = (employe: any) => {
    setSelectedEmployee(employe.id.toString());
    setSearchTerm(`${employe.matricule} - ${employe.nom} ${employe.prenom}`);
    setIsDropdownOpen(false);
  };

  // Gérer le changement dans la recherche
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchTerm(value);
    
    if (value === '') {
      setSelectedEmployee('');
    }
    
    setIsDropdownOpen(value.length > 0);
  };

  // Fermer le dropdown quand on clique en dehors
  React.useEffect(() => {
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

  if (employes.length === 0) {
    return (
      <div className="p-6.5 text-center">
        <p className="text-gray-500 dark:text-gray-400">Aucun employé n'a été trouvé.</p>
      </div>
    );
  }

  return (
    <div className="p-0">
      {/* Container avec padding gauche commun */}
      <div className="pl-4">
        {/* Titre principal avec espace en haut */}
        <div className="mt-6 mb-4">
          <h2 className="text-xl font-semibold text-black dark:text-white">
            Liste des employés
          </h2>
        </div>

        {/* Barre de recherche */}
        <div className="mb-6 mt-4">
          <div className="w-full md:w-72 relative" ref={dropdownRef}>
            <input
              type="text"
              placeholder="Commencez à taper pour rechercher..."
              value={searchTerm}
              onChange={handleSearchChange}
              onFocus={() => setIsDropdownOpen(true)}
              className="w-full rounded-lg border-2 border-stroke bg-transparent py-2 pl-10 pr-4 outline-none focus:border-primary active:border-primary hover:border-primary dark:border-form-strokedark dark:bg-form-input dark:focus:border-primary"
            />
            <span className="absolute left-3 top-1/2 -translate-y-1/2">
              <svg
                className="fill-body hover:fill-primary dark:fill-bodydark dark:hover:fill-primary"
                width="16"
                height="16"
                viewBox="0 0 20 20"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M9.16666 3.33332C5.945 3.33332 3.33332 5.945 3.33332 9.16666C3.33332 12.3883 5.945 15 9.16666 15C12.3883 15 15 12.3883 15 9.16666C15 5.945 12.3883 3.33332 9.16666 3.33332ZM1.66666 9.16666C1.66666 5.02452 5.02452 1.66666 9.16666 1.66666C13.3088 1.66666 16.6667 5.02452 16.6667 9.16666C16.6667 13.3088 13.3088 16.6667 9.16666 16.6667C5.02452 16.6667 1.66666 13.3088 1.66666 9.16666Z"
                  fill=""
                />
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M13.2857 13.2857C13.6112 12.9603 14.1388 12.9603 14.4642 13.2857L18.0892 16.9107C18.4147 17.2362 18.4147 17.7638 18.0892 18.0892C17.7638 18.4147 17.2362 18.4147 16.9107 18.0892L13.2857 14.4642C12.9603 14.1388 12.9603 13.6112 13.2857 13.2857Z"
                  fill=""
                />
              </svg>
            </span>

            {/* Liste déroulante des employés */}
            {isDropdownOpen && (
              <div className="absolute z-50 w-full mt-1 bg-white dark:bg-boxdark rounded-lg border border-stroke dark:border-strokedark shadow-lg max-h-60 overflow-y-auto">
                {employes
                  .filter(employe =>
                    searchTerm === '' ||
                    employe.matricule.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    employe.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    employe.prenom.toLowerCase().includes(searchTerm.toLowerCase())
                  )
                  .map((employe) => (
                    <div
                      key={employe.id}
                      className="px-4 py-2 cursor-pointer hover:bg-gray-2 dark:hover:bg-meta-4"
                      onClick={() => handleEmployeeSelect(employe)}
                    >
                      {employe.matricule} - {employe.nom} {employe.prenom}
                    </div>
                  ))}
                {employes.filter(employe =>
                  searchTerm === '' ||
                  employe.matricule.toLowerCase().includes(searchTerm.toLowerCase()) ||
                  employe.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
                  employe.prenom.toLowerCase().includes(searchTerm.toLowerCase())
                ).length === 0 && (
                  <div className="px-4 py-2 text-gray-500">
                    Aucun employé trouvé
                  </div>
                )}
              </div>
            )}
          </div>
          
          {/* Label sous la barre de recherche */}
          <div className="mt-2">
            <span className="text-sm text-gray-500 dark:text-gray-400">
              Rechercher un employé par matricule, nom ou prénom
            </span>
          </div>
          
          {selectedEmployee && (
            <div className="mt-2 text-sm text-success">
              ✓ Employé sélectionné - Le tableau affiche uniquement cet employé
            </div>
          )}
        </div>

        {/* Table des employés */}
      <div className="max-w-full overflow-x-auto">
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
              <th className="py-4 px-4 font-medium text-black dark:text-white">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {currentItems.map((employe) => (
              <tr key={employe.id}>
                <td className="border-b border-[#eee] py-5 px-4 dark:border-strokedark">
                    <p className="text-black dark:text-white">{employe.matricule}</p>
                </td>
                <td className="border-b border-[#eee] py-5 px-4 dark:border-strokedark">
                    <p className="text-black dark:text-white">{employe.nom}</p>
                </td>
                <td className="border-b border-[#eee] py-5 px-4 dark:border-strokedark">
                    <p className="text-black dark:text-white">{employe.prenom}</p>
                </td>
                <td className="border-b border-[#eee] py-5 px-4 dark:border-strokedark">
                    <p className="text-black dark:text-white">{employe.username}</p>
                </td>
                <td className="border-b border-[#eee] py-5 px-4 dark:border-strokedark">
                  <div className="flex items-center space-x-3.5">
                    <button
                        onClick={() => onEdit && onEdit(employe)}
                      className="hover:text-primary"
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
                        onClick={() => onDelete(employe.id!)}
                        className="hover:text-primary"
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
                            d="M10.8789 9.67504C10.5414 9.64692 10.2321 9.90004 10.2039 10.2375L9.95391 13.8094C9.92579 14.1469 10.1789 14.4563 10.5164 14.4563C10.8539 14.4563 11.1352 14.2313 11.1633 13.8938L11.4133 10.3219C11.4414 9.98442 11.1883 9.70317 10.8789 9.67504Z"
                          fill=""
                        />
                        <path
                            d="M7.12187 9.67504C6.81249 9.70317 6.55937 10.0125 6.58749 10.3219L6.83749 13.8938C6.86562 14.2313 7.14687 14.4563 7.48437 14.4563C7.82187 14.4563 8.07499 14.1469 8.04687 13.8094L7.79687 10.2375C7.76874 9.90004 7.45937 9.64692 7.12187 9.67504Z"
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
        {pageCount > 1 && (
          <div className="p-4">
      <Pagination 
        pageCount={pageCount}
        currentPage={currentPage}
        onPageChange={handlePageClick}
      />
          </div>
        )}
      </div>
    </div>
  );
};

export default EmployeList;
