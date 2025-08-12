import React from 'react';
import Pagination from '../../components/Pagination';
import usePagination from '../../hooks/usePagination';
import { Admin } from '../../types';

interface AdminListProps {
  admins: Admin[];
  loading: boolean;
  error: string | null;
  onEdit: (admin: Admin) => void;
  onDelete: (id: number) => void;
  currentUserId?: number;
  currentUserRole?: string;
}

const AdminList: React.FC<AdminListProps> = ({ 
  admins, 
  loading, 
  error, 
  onEdit, 
  onDelete, 
  currentUserId,
  currentUserRole
}) => {
  // Utiliser le hook de pagination
  const { currentItems, pageCount, currentPage, handlePageClick } = usePagination(admins, 5);

  // Formater la date pour l'affichage
  const formatDate = (dateString?: string) => {
    if (!dateString) return '-';
    const options: Intl.DateTimeFormatOptions = { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    };
    return new Date(dateString).toLocaleDateString('fr-FR', options);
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

  if (admins.length === 0) {
    return (
      <div className="p-6.5 text-center">
        <p className="text-gray-500 dark:text-gray-400">Aucun utilisateur n'a été trouvé.</p>
        <p className="text-gray-500 dark:text-gray-400 mt-2">Cliquez sur "Ajouter un utilisateur" pour commencer.</p>
      </div>
    );
  }

  return (
    <div className="p-0">
      <div className="max-w-full overflow-x-auto">
        <table className="w-full table-auto">
          <thead>
            <tr className="bg-gray-2 text-left dark:bg-meta-4">
              <th className="py-4 px-4 font-medium text-black dark:text-white">
                Nom d'utilisateur
              </th>
              <th className="py-4 px-4 font-medium text-black dark:text-white">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {currentItems.map((admin) => {
              // Vérifier si l'utilisateur peut modifier cet admin
              const isSuperAdmin = admin.role === 'super_admin' || admin.username === 'admin';
              const isCurrentUser = currentUserId === admin.id;
              const isCurrentUserSuperAdmin = currentUserRole === 'super_admin' || (admins.find(a => a.id === currentUserId)?.username === 'admin');
              
              // Déterminer si les boutons doivent être désactivés
              // Le super admin peut se modifier lui-même
              const disableEdit = isSuperAdmin && !isCurrentUserSuperAdmin;
              
              // Un utilisateur ne peut pas supprimer son propre compte, mais le super admin peut modifier son propre compte
              const disableDelete = isCurrentUser || (isSuperAdmin && !isCurrentUserSuperAdmin);
              
              return (
                <tr key={admin.id}>
                  <td className="border-b border-[#eee] py-5 px-4 dark:border-strokedark">
                    <h5 className="font-medium text-black dark:text-white">
                      {admin.username}
                      {isCurrentUser && <span className="ml-2 text-xs text-meta-3">(Vous)</span>}
                    </h5>
                  </td>
                  <td className="border-b border-[#eee] py-5 px-4 dark:border-strokedark">
                    <div className="flex items-center space-x-3.5">
                      {!disableEdit ? (
                        <button
                          className="hover:text-primary"
                          onClick={() => onEdit(admin)}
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
                              d="M15.55 2.97499C15.55 2.77499 15.475 2.57499 15.325 2.42499C15.025 2.12499 14.725 1.82499 14.45 1.52499C14.175 1.24999 13.925 0.974987 13.65 0.724987C13.525 0.574987 13.375 0.474987 13.175 0.474987C12.95 0.474987 12.75 0.574987 12.6 0.724987L10.675 2.62499L2.575 10.75C2.45 10.875 2.35 11.05 2.325 11.225L1.925 15.1C1.875 15.55 2.275 15.925 2.7 15.875L6.6 15.475C6.775 15.45 6.925 15.375 7.075 15.225L15.15 7.12499L17.075 5.19999C17.225 5.04999 17.3 4.84999 17.3 4.64999C17.3 4.44999 17.225 4.24999 17.075 4.09999C16.85 3.84999 16.625 3.62499 16.4 3.37499C16.175 3.14999 15.95 2.92499 15.725 2.69999C15.65 2.77499 15.55 2.84999 15.55 2.97499ZM6.425 14.525L3.125 14.85L3.45 11.525L11.525 3.42499L14.85 6.74999L6.425 14.525Z"
                              fill=""
                            />
                          </svg>
                        </button>
                      ) : (
                        <button
                          className="text-gray-400 cursor-not-allowed opacity-50"
                          disabled
                          title="Vous n'avez pas les droits pour modifier cet utilisateur"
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
                              d="M15.55 2.97499C15.55 2.77499 15.475 2.57499 15.325 2.42499C15.025 2.12499 14.725 1.82499 14.45 1.52499C14.175 1.24999 13.925 0.974987 13.65 0.724987C13.525 0.574987 13.375 0.474987 13.175 0.474987C12.95 0.474987 12.75 0.574987 12.6 0.724987L10.675 2.62499L2.575 10.75C2.45 10.875 2.35 11.05 2.325 11.225L1.925 15.1C1.875 15.55 2.275 15.925 2.7 15.875L6.6 15.475C6.775 15.45 6.925 15.375 7.075 15.225L15.15 7.12499L17.075 5.19999C17.225 5.04999 17.3 4.84999 17.3 4.64999C17.3 4.44999 17.225 4.24999 17.075 4.09999C16.85 3.84999 16.625 3.62499 16.4 3.37499C16.175 3.14999 15.95 2.92499 15.725 2.69999C15.65 2.77499 15.55 2.84999 15.55 2.97499ZM6.425 14.525L3.125 14.85L3.45 11.525L11.525 3.42499L14.85 6.74999L6.425 14.525Z"
                              fill=""
                            />
                          </svg>
                        </button>
                      )}
                      
                      {!disableDelete ? (
                        <button
                          className="hover:text-danger"
                          onClick={() => onDelete(admin.id as number)}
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
                              d="M10.8789 9.67504C10.5414 9.64692 10.2602 9.90004 10.232 10.2375L10.0039 13.8094C9.97578 14.1469 10.2289 14.4281 10.5664 14.4563C10.5852 14.4563 10.6039 14.4563 10.6227 14.4563C10.9227 14.4563 11.1852 14.2125 11.2133 13.9125L11.4414 10.3406C11.4695 10.0031 11.2164 9.72192 10.8789 9.67504Z"
                              fill=""
                            />
                            <path
                              d="M7.11855 9.67504C6.78105 9.72192 6.52793 10.0031 6.55605 10.3406L6.78418 13.9125C6.81231 14.2125 7.07481 14.4563 7.37481 14.4563C7.39356 14.4563 7.41231 14.4563 7.43106 14.4563C7.76856 14.4281 8.0217 14.1469 7.99356 13.8094L7.76543 10.2375C7.73731 9.90004 7.45605 9.64692 7.11855 9.67504Z"
                              fill=""
                            />
                          </svg>
                        </button>
                      ) : (
                        <button
                          className="text-gray-400 cursor-not-allowed opacity-50"
                          disabled
                          title={isCurrentUser 
                            ? "Vous ne pouvez pas supprimer votre propre compte" 
                            : "Vous n'avez pas les droits pour supprimer cet utilisateur"}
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
                              d="M10.8789 9.67504C10.5414 9.64692 10.2602 9.90004 10.232 10.2375L10.0039 13.8094C9.97578 14.1469 10.2289 14.4281 10.5664 14.4563C10.5852 14.4563 10.6039 14.4563 10.6227 14.4563C10.9227 14.4563 11.1852 14.2125 11.2133 13.9125L11.4414 10.3406C11.4695 10.0031 11.2164 9.72192 10.8789 9.67504Z"
                              fill=""
                            />
                            <path
                              d="M7.11855 9.67504C6.78105 9.72192 6.52793 10.0031 6.55605 10.3406L6.78418 13.9125C6.81231 14.2125 7.07481 14.4563 7.37481 14.4563C7.39356 14.4563 7.41231 14.4563 7.43106 14.4563C7.76856 14.4281 8.0217 14.1469 7.99356 13.8094L7.76543 10.2375C7.73731 9.90004 7.45605 9.64692 7.11855 9.67504Z"
                              fill=""
                            />
                          </svg>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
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
  );
};

export default AdminList;
