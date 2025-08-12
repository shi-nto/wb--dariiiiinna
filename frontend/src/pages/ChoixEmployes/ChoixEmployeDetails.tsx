import React, { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { ChoixEmploye } from '../../types/choixEmploye';
import { getApiBaseUrl } from '../../utils/api';

interface ChoixEmployeDetailsProps {
  choix: ChoixEmploye;
  onClose: () => void;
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
  employe: any;
  place: any;
  periode: any;
  appartement: any;
}

interface Place {
  id: number;
  nom: string;
  nom_appartement: string;
  // ... autres champs
}

interface Appartement {
  id: number;
  place_id: number;
  numero_appartement: string;
  place?: Place; // Ajout de la référence à la place
}

const ChoixEmployeDetails: React.FC<ChoixEmployeDetailsProps> = ({ choix, onClose }) => {
  // États pour gérer l'affectation
  const [selectedEstivage, setSelectedEstivage] = useState<number | null>(null);
  const [selectedPeriode, setSelectedPeriode] = useState<number | null>(null);
  const [selectedAppartement, setSelectedAppartement] = useState<number | null>(null);
  const [appartements, setAppartements] = useState<Appartement[]>([]);
  const [isLoadingAppartements, setIsLoadingAppartements] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitSuccess, setSubmitSuccess] = useState<boolean | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [existingAffectation, setExistingAffectation] = useState<Affectation | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [deleteSuccess, setDeleteSuccess] = useState<boolean | null>(null);

  // Fonction pour déboguer les données reçues
  useEffect(() => {
    console.log('Données du choix:', choix);
    
    // Initialiser les valeurs par défaut pour l'affectation
    if (choix.place1 && choix.place1.id) {
      setSelectedEstivage(choix.place1.id);
      // Charger les appartements pour cette place
      fetchAppartements(choix.place1.id);
    }
    
    if (choix.periode1 && choix.periode1.id) {
      setSelectedPeriode(choix.periode1.id);
    }
    
    // Vérifier si l'employé a déjà une affectation
    fetchExistingAffectation();
  }, [choix]);

  // Fonction pour récupérer l'affectation existante
  const fetchExistingAffectation = async () => {
    try {
      const response = await fetch(`${getApiBaseUrl()}/employes/${choix.employe_id}/affectation`);
      
      console.log('URL de la requête:', `${getApiBaseUrl()}/employes/${choix.employe_id}/affectation`);
      console.log('Status de la réponse:', response.status);
      
      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('Données reçues:', data);
      
      if (data.success) {
        setExistingAffectation(data.data);
      } else {
        setExistingAffectation(null);
      }
    } catch (error) {
      console.error('Erreur lors de la récupération de l\'affectation:', error);
      setExistingAffectation(null);
    }
  };

  // Fonction pour récupérer les appartements d'une place
  const fetchAppartements = async (placeId: number) => {
    setIsLoadingAppartements(true);
    try {
      const response = await fetch(`${getApiBaseUrl()}/places/${placeId}/appartements`);
      if (!response.ok) {
        throw new Error('Erreur lors de la récupération des appartements');
      }
      const data = await response.json();
      
      if (data.success) {
        setAppartements(data.data);
      } else {
        setAppartements([]);
      }
    } catch (error) {
      console.error('Erreur lors de la récupération des appartements:', error);
      setAppartements([]);
    } finally {
      setIsLoadingAppartements(false);
    }
  };

  // Fonction pour gérer le changement de lieu d'estivage
  const handleEstivageChange = (estivageId: number) => {
    setSelectedEstivage(estivageId);
    setSelectedAppartement(null);
    fetchAppartements(estivageId);
  };

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'dd MMMM yyyy', { locale: fr });
    } catch (error) {
      return 'Date invalide';
    }
  };

  // Fonction pour vérifier si un objet est vide ou null
  const isEmptyOrNull = (obj: any) => {
    return obj === null || obj === undefined || (typeof obj === 'object' && Object.keys(obj).length === 0);
  };

  // Fonction pour afficher le libellé d'un lieu d'estivage
  const getPlaceLibelle = (place: any) => {
    if (!isEmptyOrNull(place) && place.nom) {
      return place.nom;
    }
    return 'Non spécifié';
  };

  // Fonction pour afficher le libellé d'une période
  const getPeriodeLibelle = (periode: any) => {
    if (!isEmptyOrNull(periode) && periode.libelle) {
      return periode.libelle;
    }
    return 'Non spécifié';
  };

  // Fonction pour formater le nom de l'appartement
  const getAppartementLibelle = (appartement: Appartement, place?: Place) => {
    const nomAppartement = place?.nom_appartement || 'Appartement';
    return `${nomAppartement} ${appartement.numero_appartement}`;
  };

  // Fonction pour soumettre l'affectation
  const handleSubmitAffectation = async () => {
    if (!selectedEstivage || !selectedPeriode) {
      setErrorMessage('Veuillez sélectionner une place et une période');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);
    setSubmitSuccess(null);
    setDeleteSuccess(null);

    try {
      const response = await fetch(`${getApiBaseUrl()}/affectations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          employe_id: choix.employe_id,
          place_id: selectedEstivage,
          periode_id: selectedPeriode,
          appartement_id: selectedAppartement,
          statut: 'confirmé'
        }),
      });

      const data = await response.json();

      if (data.success) {
        setSubmitSuccess(true);
        setErrorMessage(null);
        fetchExistingAffectation();
      } else {
        setSubmitSuccess(false);
        setErrorMessage(data.message || 'Erreur lors de la création de l\'affectation');
        
        if (data.affectation) {
          setExistingAffectation(data.affectation);
        }
      }
    } catch (error) {
      setSubmitSuccess(false);
      setErrorMessage('Erreur lors de la communication avec le serveur');
      console.error('Erreur:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Fonction pour supprimer l'affectation existante
  const handleDeleteAffectation = async () => {
    if (!existingAffectation) {
      return;
    }

    setIsDeleting(true);
    setDeleteSuccess(null);
    setErrorMessage(null);
    setSubmitSuccess(null); // Réinitialiser le statut de création

    try {
      const response = await fetch(`${getApiBaseUrl()}/affectations/${existingAffectation.id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (data.success) {
        setDeleteSuccess(true);
        setExistingAffectation(null);
        setErrorMessage(null);
        
        // Réinitialiser le formulaire après une suppression réussie
        if (choix.place1 && choix.place1.id) {
          setSelectedEstivage(choix.place1.id);
        }
        
        if (choix.periode1 && choix.periode1.id) {
          setSelectedPeriode(choix.periode1.id);
        }
        
        setSelectedAppartement(null);
        
        // Attendre un court instant avant de masquer le message de succès
        setTimeout(() => {
          setDeleteSuccess(null);
        }, 3000);
      } else {
        setDeleteSuccess(false);
        setErrorMessage(data.message || 'Erreur lors de la suppression de l\'affectation');
      }
    } catch (error) {
      setDeleteSuccess(false);
      setErrorMessage('Erreur lors de la communication avec le serveur');
      console.error('Erreur:', error);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-999 flex items-center justify-center bg-black bg-opacity-70 overflow-auto">
      <div className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-lg bg-white p-8 dark:bg-boxdark my-4">
        {/* Bouton de fermeture fixe en haut à droite */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-500 hover:text-primary z-10"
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

        <div className="mb-6 pt-4">
          <h3 className="text-xl font-semibold text-black dark:text-white pr-8">
            Détails des choix de {choix.employe.prenom} {choix.employe.nom}
          </h3>
        </div>

        <div className="mb-6">
          <h4 className="text-lg font-semibold text-black dark:text-white mb-3">
            Informations de l'employé
          </h4>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Matricule</p>
              <p className="font-medium text-black dark:text-white">{choix.employe.matricule}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Nom complet</p>
              <p className="font-medium text-black dark:text-white">
                {choix.employe.prenom} {choix.employe.nom}
              </p>
            </div>
          </div>
        </div>

        <div className="mb-6">
          <h4 className="text-lg font-semibold text-black dark:text-white mb-3">
            Choix des places
          </h4>
          <div className="space-y-4">
            <div className="p-4 rounded-md bg-gray-2 dark:bg-meta-4">
              <p className="text-sm font-semibold text-black dark:text-white mb-1">Premier choix</p>
              <p className="text-black dark:text-white">{choix.place1?.nom || 'Non défini'}</p>
            </div>
            <div className="p-4 rounded-md bg-gray-2 dark:bg-meta-4">
              <p className="text-sm font-semibold text-black dark:text-white mb-1">Deuxième choix</p>
              <p className="text-black dark:text-white">{choix.place2?.nom || 'Non défini'}</p>
            </div>
            <div className="p-4 rounded-md bg-gray-2 dark:bg-meta-4">
              <p className="text-sm font-semibold text-black dark:text-white mb-1">Troisième choix</p>
              <p className="text-black dark:text-white">{choix.place3?.nom || 'Non défini'}</p>
            </div>
          </div>
        </div>

        <div className="mb-6">
          <h4 className="text-lg font-semibold text-black dark:text-white mb-3">
            Choix des périodes
          </h4>
          <div className="space-y-4">
            <div className="p-4 rounded-md bg-gray-2 dark:bg-meta-4">
              <p className="text-sm font-semibold text-black dark:text-white mb-1">Premier choix</p>
              <p className="text-black dark:text-white">{getPeriodeLibelle(choix.periode1)}</p>
              {!isEmptyOrNull(choix.periode1) && choix.periode1.date_debut && choix.periode1.date_fin && (
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Du {formatDate(choix.periode1.date_debut)} au {formatDate(choix.periode1.date_fin)}
                </p>
              )}
            </div>
            <div className="p-4 rounded-md bg-gray-2 dark:bg-meta-4">
              <p className="text-sm font-semibold text-black dark:text-white mb-1">Deuxième choix</p>
              <p className="text-black dark:text-white">{getPeriodeLibelle(choix.periode2)}</p>
              {!isEmptyOrNull(choix.periode2) && choix.periode2.date_debut && choix.periode2.date_fin && (
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Du {formatDate(choix.periode2.date_debut)} au {formatDate(choix.periode2.date_fin)}
                </p>
              )}
            </div>
            <div className="p-4 rounded-md bg-gray-2 dark:bg-meta-4">
              <p className="text-sm font-semibold text-black dark:text-white mb-1">Troisième choix</p>
              <p className="text-black dark:text-white">{getPeriodeLibelle(choix.periode3)}</p>
              {!isEmptyOrNull(choix.periode3) && choix.periode3.date_debut && choix.periode3.date_fin && (
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Du {formatDate(choix.periode3.date_debut)} au {formatDate(choix.periode3.date_fin)}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Affichage de l'affectation existante ou du formulaire pour en créer une nouvelle */}
        <div className="mb-6 border-t pt-6 mt-6 border-gray-200 dark:border-gray-700">
          <h4 className="text-lg font-semibold text-black dark:text-white mb-3">
            Affectation
          </h4>
          
          {existingAffectation ? (
            <div>
              <div className="p-4 rounded-md bg-success bg-opacity-10 border border-success mb-4">
                <p className="font-medium text-success mb-2">Affectation existante</p>
                <div className="grid grid-cols-2 gap-4 mb-3">
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Estivage</p>
                    <p className="font-medium text-black dark:text-white">
                      {existingAffectation.place?.estivage?.nom || 'Non spécifié'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Place</p>
                    <p className="font-medium text-black dark:text-white">
                      {getPlaceLibelle(existingAffectation.place)}
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 mb-3">
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Période</p>
                    <p className="font-medium text-black dark:text-white">
                      {getPeriodeLibelle(existingAffectation.periode)}
                    </p>
                    {existingAffectation.periode?.date_debut && existingAffectation.periode?.date_fin && (
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        Du {formatDate(existingAffectation.periode.date_debut)} au {formatDate(existingAffectation.periode.date_fin)}
                      </p>
                    )}
                  </div>
                  {existingAffectation.appartement && (
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Appartement</p>
                      <p className="font-medium text-black dark:text-white">
                        {getAppartementLibelle(
                          existingAffectation.appartement,
                          existingAffectation.place
                        )}
                    </p>
                  </div>
                )}
                </div>
                {existingAffectation.notes && (
                  <div className="mb-3">
                    <p className="text-sm text-gray-500 dark:text-gray-400">Notes</p>
                    <p className="font-medium text-black dark:text-white">{existingAffectation.notes}</p>
                  </div>
                )}
                <div className="mb-3">
                  <p className="text-sm text-gray-500 dark:text-gray-400">Statut</p>
                  <p className="font-medium text-black dark:text-white">{existingAffectation.statut}</p>
                </div>
                <div className="mb-3">
                  <p className="text-sm text-gray-500 dark:text-gray-400">Date de création</p>
                  <p className="font-medium text-black dark:text-white">{formatDate(existingAffectation.created_at)}</p>
                </div>
                
                {/* Bouton pour supprimer l'affectation */}
                <button
                  onClick={handleDeleteAffectation}
                  disabled={isDeleting}
                  className="flex w-full justify-center rounded bg-danger p-3 font-medium text-white transition hover:bg-opacity-90 disabled:bg-opacity-50 mt-3"
                >
                  {isDeleting ? 'Suppression en cours...' : 'Supprimer cette affectation'}
                </button>
                
                {/* Messages de succès ou d'erreur pour la suppression */}
                {deleteSuccess === true && (
                  <div className="p-3 mt-3 rounded-md bg-success bg-opacity-10 border border-success text-success flex items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Affectation supprimée avec succès !
                  </div>
                )}
                
                {deleteSuccess === false && errorMessage && (
                  <div className="p-3 mt-3 rounded-md bg-danger bg-opacity-10 border border-danger text-danger flex items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {errorMessage}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div>
              {/* Sélection de la place */}
              <div className="mb-4">
                <label className="mb-2.5 block text-black dark:text-white">
                  Place
                </label>
                <select
                  value={selectedEstivage || ''}
                  onChange={(e) => handleEstivageChange(parseInt(e.target.value))}
                  className="w-full rounded border-[1.5px] border-stroke bg-transparent py-3 px-5 font-medium outline-none transition focus:border-primary active:border-primary disabled:cursor-default disabled:bg-whiter dark:border-form-strokedark dark:bg-form-input dark:focus:border-primary"
                >
                  <option value="">Sélectionner une place</option>
                  {choix.place1?.id && (
                    <option value={choix.place1.id}>{choix.place1.nom}</option>
                  )}
                  {choix.place2?.id && (
                    <option value={choix.place2.id}>{choix.place2.nom}</option>
                  )}
                  {choix.place3?.id && (
                    <option value={choix.place3.id}>{choix.place3.nom}</option>
                  )}
                </select>
              </div>
              
              {/* Sélection de la période */}
              <div className="mb-4">
                <label className="mb-2.5 block text-black dark:text-white">
                  Période
                </label>
                <select
                  value={selectedPeriode || ''}
                  onChange={(e) => setSelectedPeriode(parseInt(e.target.value))}
                  className="w-full rounded border-[1.5px] border-stroke bg-transparent py-3 px-5 font-medium outline-none transition focus:border-primary active:border-primary disabled:cursor-default disabled:bg-whiter dark:border-form-strokedark dark:bg-form-input dark:focus:border-primary"
                >
                  <option value="">Sélectionner une période</option>
                  {!isEmptyOrNull(choix.periode1) && (
                    <option value={choix.periode1.id}>{getPeriodeLibelle(choix.periode1)}</option>
                  )}
                  {!isEmptyOrNull(choix.periode2) && (
                    <option value={choix.periode2.id}>{getPeriodeLibelle(choix.periode2)}</option>
                  )}
                  {!isEmptyOrNull(choix.periode3) && (
                    <option value={choix.periode3.id}>{getPeriodeLibelle(choix.periode3)}</option>
                  )}
                </select>
              </div>
              
              {/* Sélection de l'appartement */}
              <div className="mb-4">
                <label className="mb-2.5 block text-black dark:text-white">
                  Appartement
                </label>
                <select
                  value={selectedAppartement || ''}
                  onChange={(e) => setSelectedAppartement(parseInt(e.target.value))}
                  className="w-full rounded border-[1.5px] border-stroke bg-transparent py-3 px-5 font-medium outline-none transition focus:border-primary active:border-primary disabled:cursor-default disabled:bg-whiter dark:border-form-strokedark dark:bg-form-input dark:focus:border-primary"
                >
                  <option value="">Sélectionner un appartement</option>
                  {appartements.map((appartement) => (
                    <option key={appartement.id} value={appartement.id}>
                      {getAppartementLibelle(appartement, appartement.place)}
                    </option>
                  ))}
                </select>
              </div>
              
              {/* Messages de succès ou d'erreur */}
              {submitSuccess === true && (
                <div className="p-4 mb-4 rounded-md bg-success bg-opacity-10 border border-success text-success flex items-center">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Affectation créée avec succès !
                </div>
              )}
              
              {submitSuccess === false && errorMessage && (
                <div className="p-4 mb-4 rounded-md bg-danger bg-opacity-10 border border-danger text-danger flex items-center">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {errorMessage}
                </div>
              )}
              
              {/* Bouton de soumission */}
              <button
                onClick={handleSubmitAffectation}
                disabled={isSubmitting}
                className="flex w-full justify-center rounded bg-primary p-3 font-medium text-white transition hover:bg-opacity-90 disabled:bg-opacity-50"
              >
                {isSubmitting ? 'Traitement en cours...' : 'Confirmer l\'affectation'}
              </button>
            </div>
          )}
        </div>

        <div className="mt-8 flex justify-end">
          <button
            onClick={onClose}
            className="inline-flex items-center justify-center rounded-md bg-primary py-2 px-6 text-center font-medium text-white hover:bg-opacity-90"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChoixEmployeDetails;
