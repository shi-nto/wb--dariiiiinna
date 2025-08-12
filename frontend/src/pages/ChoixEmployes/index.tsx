import { useState, useEffect } from 'react';
import Breadcrumb from '../../components/Breadcrumbs/Breadcrumb';
import ChoixEmployeList from './ChoixEmployeList';

const ChoixEmployes = () => {
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    document.title = 'Choix des Employés | Estivage 2M';
    setLoading(false);
  }, []);

  return (
    <>
      <Breadcrumb pageName="Choix des Employés" />
      <div className="flex flex-col gap-5">
        <div className="rounded-sm border border-stroke bg-white shadow-default dark:border-strokedark dark:bg-boxdark">
          <div className="border-b border-stroke py-4 px-6 dark:border-strokedark">
            <h3 className="font-medium text-black dark:text-white">
              Liste des choix des employés
            </h3>
          </div>
          <div className="p-6">
            {loading ? (
              <div className="flex items-center justify-center h-40">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
              </div>
            ) : (
              <ChoixEmployeList />
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default ChoixEmployes;
