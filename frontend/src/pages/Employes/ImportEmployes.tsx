import React, { useState } from 'react';
import Breadcrumb from '../../components/Breadcrumbs/Breadcrumb';
import { useNotification } from '../../contexts/NotificationContext';
import getApiBaseUrl from '../../config/api';

const ImportEmployes: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const { showNotification } = useNotification();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    try {
      setLoading(true);
      const response = await fetch(`${getApiBaseUrl()}/import/employes`, {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (data.success) {
        showNotification('success', data.message || 'Importation réussie');
      } else {
        showNotification('error', data.message || 'Erreur lors de l\'importation');
      }
    } catch (error) {
      console.error('Erreur:', error);
      showNotification('error', 'Erreur lors de l\'importation');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Breadcrumb pageName="Importation d'employés" />

      <div className="rounded-sm border border-stroke bg-white shadow-default dark:border-strokedark dark:bg-boxdark">
        <div className="border-b border-stroke py-4 px-6.5 dark:border-strokedark">
          <h3 className="font-medium text-black dark:text-white">
            Importer des employés depuis un fichier Excel
          </h3>
        </div>
        
        <div className="p-6.5">
          <form onSubmit={handleSubmit}>
            <div className="mb-4.5">
              <label className="mb-2.5 block text-black dark:text-white">
                Fichier Excel (XLSX/XLS) ou CSV <span className="text-meta-1">*</span>
              </label>
              <input
                type="file"
                name="file"
                accept=".xlsx,.xls,.csv"
                required
                className="w-full rounded border-[1.5px] border-stroke bg-transparent py-3 px-5 font-medium outline-none transition focus:border-primary active:border-primary disabled:cursor-default disabled:bg-whiter dark:border-form-strokedark dark:bg-form-input dark:focus:border-primary"
              />
              <p className="mt-2 text-sm text-gray-500">
                Formats acceptés : xlsx, xls, csv. Taille maximale : 2 Mo.
              </p>
            </div>

            <div className="mb-6">
              <p className="mb-2.5 text-black dark:text-white">Structure attendue du fichier :</p>
              <div className="rounded-sm border border-stroke bg-gray-2 p-4 dark:border-strokedark dark:bg-meta-4">
                <pre className="text-sm">
                  Matricule,Nom,Prénom{'\n'}
                  12345,Dupont,Jean{'\n'}
                  67890,Martin,Sophie
                </pre>
              </div>
              <p className="mt-2 text-sm text-gray-500">
                Note : La première ligne (en-tête) sera ignorée lors de l'importation.
              </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex justify-center rounded bg-primary py-2 px-6 font-medium text-gray hover:bg-opacity-90"
            >
              {loading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Importation en cours...
                </>
              ) : (
                'Importer'
              )}
            </button>
          </form>
        </div>
      </div>
    </>
  );
};

export default ImportEmployes; 