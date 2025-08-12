import React, { useState, useEffect } from 'react';
import getApiBaseUrl from '../../config/api';

interface ChoixEmploye {
  id: number;
  employe_id: number;
  place_1_id: number;
  place_2_id: number | null;
  place_3_id: number | null;
  periode_1_id: number;
  periode_2_id: number;
  periode_3_id: number;
  estivage_1_id: number;
  estivage_2_id: number | null;
  estivage_3_id: number | null;
  created_at: string;
  updated_at: string;
  // Relations
  place1: { id: number; nom: string };
  place2: { id: number; nom: string } | null;
  place3: { id: number; nom: string } | null;
  periode1: { id: number; libelle: string; date_debut: string; date_fin: string };
  periode2: { id: number; libelle: string; date_debut: string; date_fin: string };
  periode3: { id: number; libelle: string; date_debut: string; date_fin: string };
}

interface Affectation {
  id: number;
  employe_id: number;
  place_id: number;
  periode_id: number;
  appartement_id: number | null;
  notes: string | null;
  statut: string;
  created_at: string;
  updated_at: string;
  // Relations
  place: { id: number; nom: string };
  periode: { id: number; libelle: string; date_debut: string; date_fin: string };
  appartement?: { id: number; numero_appartement: string } | null;
}

interface EmployeChoixStatusProps {
  employeId: number;
}

const EmployeChoixStatus: React.FC<EmployeChoixStatusProps> = ({ employeId }) => {
  const [choix, setChoix] = useState<ChoixEmploye | null>(null);
  const [affectation, setAffectation] = useState<Affectation | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Récupérer les choix de l'employé
        const choixResponse = await fetch(`${getApiBaseUrl()}/employe/${employeId}/choix`);
        const choixData = await choixResponse.json();

        if (choixData.success && choixData.data) {
          setChoix(choixData.data);
        }

        // Récupérer l'affectation de l'employé
        const affectationResponse = await fetch(`${getApiBaseUrl()}/employes/${employeId}/affectation`);
        const affectationData = await affectationResponse.json();

        if (affectationData.success && affectationData.data) {
          setAffectation(affectationData.data);
        }
      } catch (err) {
        setError('Erreur lors de la récupération des données');
        console.error('Erreur:', err);
      } finally {
        setLoading(false);
      }
    };

    if (employeId) {
      fetchData();
    }
  }, [employeId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-danger bg-opacity-10 border border-danger text-danger rounded-lg">
        {error}
      </div>
    );
  }

  if (!choix && !affectation) {
    return null;
  }

  return (
    <div className="space-y-6">
      {choix && (
        <div className="bg-white dark:bg-boxdark rounded-lg p-6 shadow-md">
          <h3 className="text-xl font-semibold mb-6">Vos choix d'estivage</h3>
          
          {/* Section des lieux */}
          <div className="mb-6">
            <h4 className="text-lg font-semibold mb-4 text-black dark:text-white border-b pb-2">
              Lieux choisis
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Premier choix de lieu */}
              <div className="p-4 rounded-lg border border-stroke dark:border-strokedark bg-gray-50 dark:bg-boxdark">
                <h5 className="font-semibold mb-2 text-primary">Premier choix</h5>
                <p className="text-sm">
                  <span className="font-medium">Lieu:</span> {choix.place1.nom}
                </p>
              </div>

              {/* Deuxième choix de lieu */}
              {choix.place2 && (
                <div className="p-4 rounded-lg border border-stroke dark:border-strokedark bg-gray-50 dark:bg-boxdark">
                  <h5 className="font-semibold mb-2 text-primary">Deuxième choix</h5>
                  <p className="text-sm">
                    <span className="font-medium">Lieu:</span> {choix.place2.nom}
                  </p>
                </div>
              )}

              {/* Troisième choix de lieu */}
              {choix.place3 && (
                <div className="p-4 rounded-lg border border-stroke dark:border-strokedark bg-gray-50 dark:bg-boxdark">
                  <h5 className="font-semibold mb-2 text-primary">Troisième choix</h5>
                  <p className="text-sm">
                    <span className="font-medium">Lieu:</span> {choix.place3.nom}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Section des périodes */}
          <div>
            <h4 className="text-lg font-semibold mb-4 text-black dark:text-white border-b pb-2">
              Périodes choisies
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Première période */}
              <div className="p-4 rounded-lg border border-stroke dark:border-strokedark bg-gray-50 dark:bg-boxdark">
                <h5 className="font-semibold mb-2 text-primary">Première période</h5>
                <p className="text-sm">
                  <span className="font-medium">Période:</span> {choix.periode1.libelle}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Du {new Date(choix.periode1.date_debut).toLocaleDateString()} au{' '}
                  {new Date(choix.periode1.date_fin).toLocaleDateString()}
                </p>
              </div>

              {/* Deuxième période */}
              <div className="p-4 rounded-lg border border-stroke dark:border-strokedark bg-gray-50 dark:bg-boxdark">
                <h5 className="font-semibold mb-2 text-primary">Deuxième période</h5>
                <p className="text-sm">
                  <span className="font-medium">Période:</span> {choix.periode2.libelle}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Du {new Date(choix.periode2.date_debut).toLocaleDateString()} au{' '}
                  {new Date(choix.periode2.date_fin).toLocaleDateString()}
                </p>
              </div>

              {/* Troisième période */}
              <div className="p-4 rounded-lg border border-stroke dark:border-strokedark bg-gray-50 dark:bg-boxdark">
                <h5 className="font-semibold mb-2 text-primary">Troisième période</h5>
                <p className="text-sm">
                  <span className="font-medium">Période:</span> {choix.periode3.libelle}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Du {new Date(choix.periode3.date_debut).toLocaleDateString()} au{' '}
                  {new Date(choix.periode3.date_fin).toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>
            
          {!affectation && (
            <div className="mt-6 p-3 bg-warning bg-opacity-10 border border-warning text-warning rounded-lg flex items-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
              </svg>
              Demande en cours de traitement
            </div>
          )}
        </div>
      )}

      {affectation && (
        <div className="bg-white dark:bg-boxdark rounded-lg p-6 shadow-md mt-6">
          <h3 className="text-xl font-semibold mb-4">Votre affectation finale</h3>
          <div className="p-4 rounded-lg border border-success bg-success bg-opacity-10">
            <div className="space-y-2">
              <p className="font-medium">Lieu: {affectation.place.nom}</p>
              <p className="font-medium">
                Période: {affectation.periode.libelle}
                <br />
                <span className="text-sm text-gray-600">
                  Du {new Date(affectation.periode.date_debut).toLocaleDateString()} au{' '}
                  {new Date(affectation.periode.date_fin).toLocaleDateString()}
                </span>
              </p>
              {affectation.appartement && (
                <p className="font-medium">
                  Appartement: {affectation.appartement.numero_appartement}
                </p>
              )}
              {affectation.notes && (
                <p className="text-sm text-gray-600 mt-2">
                  Notes: {affectation.notes}
                </p>
              )}
              
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeChoixStatus; 