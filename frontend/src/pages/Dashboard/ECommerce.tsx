import React, { useState, useEffect } from 'react';
import getApiBaseUrl from '../../config/api';
import { useNotification } from '../../contexts/NotificationContext';
import { useAuth } from '../../contexts/AuthContext';
import EmployeChoixStatus from './EmployeChoixStatus';

// URL de base de l'API - Utilisation de la fonction pour déterminer l'URL dynamiquement
const API_BASE_URL = getApiBaseUrl();

type FormErrors = {
  locations?: (string | null)[];
  periods?: (string | null)[];
  places?: (string | null)[];
};

const ECommerce: React.FC = () => {
  const { user } = useAuth();
  const [hasExistingChoices, setHasExistingChoices] = useState<boolean>(false);
  const [selectedChoices, setSelectedChoices] = useState<Array<{
    estivage_id: string;
    place_id: string;
    periode_id: string;
  }>>([
    { estivage_id: '', place_id: '', periode_id: '' },
    { estivage_id: '', place_id: '', periode_id: '' },
    { estivage_id: '', place_id: '', periode_id: '' }
  ]);
  const [locations, setLocations] = useState<any[]>([]);
  const [places, setPlaces] = useState<any[]>([]);
  const [periods, setPeriods] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const { showNotification } = useNotification();

  // Vérifier si l'employé a déjà fait des choix
  useEffect(() => {
    const checkExistingChoices = async () => {
      if (!user?.id) return;
      
      try {
        const response = await fetch(`${API_BASE_URL}/employe/${user.id}/choix`);
        const data = await response.json();
        
        setHasExistingChoices(data.success && data.data);
      } catch (error) {
        console.error('Erreur lors de la vérification des choix existants:', error);
      }
    };

    checkExistingChoices();
  }, [user?.id]);

  // Charger les lieux d'estivage depuis l'API
  useEffect(() => {
    const fetchLocations = async () => {
      try {
        setIsLoading(true);
        const response = await fetch(`${API_BASE_URL}/estivages`);
        const data = await response.json();
        
        if (data.success) {
          setLocations(data.data || []);
        } else {
          console.error('Erreur lors du chargement des lieux d\'estivage:', data.message || 'Erreur inconnue');
          showNotification('error', 'Erreur', 'Impossible de charger la liste des lieux d\'estivage.');
        }
      } catch (err) {
        console.error('Erreur de connexion au serveur:', err);
        showNotification('error', 'Erreur', 'Erreur de connexion au serveur.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchLocations();
  }, [showNotification]);

  // Charger les places depuis l'API
  useEffect(() => {
    const fetchPlaces = async () => {
      try {
        setIsLoading(true);
        const response = await fetch(`${API_BASE_URL}/places`);
        const data = await response.json();
        
        if (data.success) {
          setPlaces(data.data || []);
        } else {
          console.error('Erreur lors du chargement des places:', data.message || 'Erreur inconnue');
          showNotification('error', 'Erreur', 'Impossible de charger la liste des places.');
        }
      } catch (err) {
        console.error('Erreur de connexion au serveur:', err);
        showNotification('error', 'Erreur', 'Erreur de connexion au serveur.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchPlaces();
  }, [showNotification]);

  // Charger les périodes depuis l'API
  useEffect(() => {
    const fetchPeriods = async () => {
      try {
        setIsLoading(true);
        const response = await fetch(`${API_BASE_URL}/periodes`);
        const data = await response.json();
        
        if (data.success) {
          setPeriods(data.data || []);
        } else {
          console.error('Erreur lors du chargement des périodes:', data.message || 'Erreur inconnue');
          showNotification('error', 'Erreur', 'Impossible de charger la liste des périodes.');
        }
      } catch (err) {
        console.error('Erreur de connexion au serveur:', err);
        showNotification('error', 'Erreur', 'Erreur de connexion au serveur.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchPeriods();
  }, [showNotification]);

  // Fonction pour gérer les changements d'estivage
  const handleEstivageChange = (index: number, value: string) => {
    setSelectedChoices(prev => {
      const newChoices = [...prev];
      newChoices[index] = {
        ...newChoices[index],
        estivage_id: value,
        place_id: '' // Réinitialiser la place quand l'estivage change
      };
      return newChoices;
    });
  };

  // Fonction pour gérer les changements de place
  const handlePlaceChange = (index: number, value: string) => {
    setSelectedChoices(prev => {
      const newChoices = [...prev];
      newChoices[index] = {
        ...newChoices[index],
        place_id: value,
        // Trouver l'estivage_id correspondant à cette place
        estivage_id: value ? places.find(place => place.id.toString() === value)?.estivage_id.toString() : ''
      };
      return newChoices;
    });
  };

  // Fonction pour gérer les changements de période
  const handlePeriodChange = (index: number, value: string) => {
    setSelectedChoices(prev => {
      const newChoices = [...prev];
      newChoices[index] = {
        ...newChoices[index],
        periode_id: value
      };
      return newChoices;
    });
  };

  const validateForm = (): boolean => {
    const errors: FormErrors = {};
    let isValid = true;

    // Vérifier les choix de périodes
    const selectedPeriods = selectedChoices.map(choice => choice.periode_id).filter(Boolean);
    const uniquePeriods = new Set(selectedPeriods);
    if (uniquePeriods.size !== selectedPeriods.length) {
      errors.periods = selectedChoices.map((_, index) => 
        selectedPeriods[index] && selectedPeriods.indexOf(selectedPeriods[index]) !== index
          ? 'Cette période a déjà été sélectionnée'
          : null
      );
      isValid = false;
    }

    // Vérifier les choix de places
    const selectedPlaces = selectedChoices.map(choice => choice.place_id).filter(Boolean);
    const uniquePlaces = new Set(selectedPlaces);
    if (uniquePlaces.size !== selectedPlaces.length) {
      errors.places = selectedChoices.map((_, index) => 
        selectedPlaces[index] && selectedPlaces.indexOf(selectedPlaces[index]) !== index
          ? 'Cette place a déjà été sélectionnée'
          : null
      );
      isValid = false;
    }

    setFormErrors(errors);
    return isValid;
  };

  const checkExistingChoix = async () => {
    if (!user?.id) return true;
    
    try {
      const response = await fetch(`${API_BASE_URL}/choix-employes/employe/${user.id}`);
      const data = await response.json();
      
      if (data.success && data.data) {
        showNotification(
          'warning',
          'Choix déjà soumis',
          'Vous avez déjà soumis vos choix d\'estivage. Vous ne pouvez pas soumettre de nouveaux choix. Si vous souhaitez modifier vos choix, veuillez contacter l\'administrateur.'
        );
        return true;
      }
      return false;
    } catch (error) {
      console.error('Erreur lors de la vérification des choix existants:', error);
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user?.id) {
      showNotification('error', 'Erreur', 'Vous devez être connecté pour soumettre vos choix.');
      return;
    }
    
    if (!validateForm()) {
      console.log('Validation du formulaire échouée');
      return;
    }

    // Vérifier si l'employé a déjà fait ses choix
    const hasExistingChoix = await checkExistingChoix();
    if (hasExistingChoix) {
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      // Trouver les estivage_id à partir des places sélectionnées
      const choixData = {
        employe_id: user.id,
        place_1_id: selectedChoices[0].place_id ? parseInt(selectedChoices[0].place_id) : null,
        place_2_id: selectedChoices[1].place_id ? parseInt(selectedChoices[1].place_id) : null,
        place_3_id: selectedChoices[2].place_id ? parseInt(selectedChoices[2].place_id) : null,
        periode_1_id: parseInt(selectedChoices[0].periode_id),
        periode_2_id: parseInt(selectedChoices[1].periode_id),
        periode_3_id: parseInt(selectedChoices[2].periode_id),
        estivage_1_id: selectedChoices[0].place_id ? 
          parseInt(places.find(place => place.id.toString() === selectedChoices[0].place_id)?.estivage_id) : null,
        estivage_2_id: selectedChoices[1].place_id ? 
          parseInt(places.find(place => place.id.toString() === selectedChoices[1].place_id)?.estivage_id) : null,
        estivage_3_id: selectedChoices[2].place_id ? 
          parseInt(places.find(place => place.id.toString() === selectedChoices[2].place_id)?.estivage_id) : null
      };
      
      const response = await fetch(`${API_BASE_URL}/choix-employes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(choixData)
      });
      
      const data = await response.json();
      
      if (data.success) {
        showNotification('success', 'Succès', 'Choix enregistrés avec succès');
        // Réinitialiser le formulaire
        setSelectedChoices([
          { estivage_id: '', place_id: '', periode_id: '' },
          { estivage_id: '', place_id: '', periode_id: '' },
          { estivage_id: '', place_id: '', periode_id: '' }
        ]);
      } else {
        console.error('Erreur retournée par le serveur:', data);
        showNotification('error', 'Erreur', data.message || 'Erreur lors de l\'enregistrement');
      }
    } catch (error) {
      console.error('Erreur complète:', error);
      showNotification('error', 'Erreur', 'Erreur lors de la communication avec le serveur');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!user?.id) {
    return (
      <div className="mx-auto max-w-screen-2xl p-4 md:p-6 2xl:p-10">
        <div className="p-4 bg-danger bg-opacity-10 border border-danger text-danger rounded-lg">
          Vous devez être connecté pour accéder à cette page.
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="mx-auto max-w-screen-2xl p-4 md:p-6 2xl:p-10">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-black dark:text-white">
            Gestion des choix d'estivage
          </h2>
          <p className="text-sm text-body-color dark:text-bodydark mt-1">
            Consultez vos choix d'estivage et leur statut.
          </p>
        </div>

        {/* Afficher le statut des choix et l'affectation */}
        <EmployeChoixStatus employeId={user.id} />

        {/* Afficher le formulaire uniquement si l'employé n'a pas encore fait de choix */}
        {!hasExistingChoices && (
          <>
            <div className="mt-8 mb-6">
              <h3 className="text-xl font-semibold text-black dark:text-white">
                Formulaire de Choix d'Estivage
              </h3>
              <p className="text-sm text-body-color dark:text-bodydark mt-1">
                Veuillez indiquer vos préférences de lieux et périodes d'estivage.
              </p>
          </div>

            <form onSubmit={handleSubmit} className="space-y-8">
          {/* Section de sélection des lieux et places */}
          <div className="mb-6">
            <h4 className="text-lg font-semibold text-black dark:text-white mb-4">
              Sélection des lieux et places
            </h4>
            {[0, 1, 2].map((index) => (
                  <div key={index} className="border rounded-lg p-6 space-y-4 mb-4">
                <h3 className="text-lg font-semibold">Choix {index + 1}</h3>
                
                {/* Sélection du lieu d'estivage */}
                <div>
                <label className="mb-2.5 block text-black dark:text-white">
                    Lieu d'estivage {index + 1} <span className="text-meta-1">*</span>
                </label>
                  <select
                    value={selectedChoices[index].estivage_id}
                    onChange={(e) => handleEstivageChange(index, e.target.value)}
                    className="w-full rounded border-2 border-stroke bg-transparent py-3 px-5"
                  >
                    <option value="">Sélectionner un lieu d'estivage</option>
                    {locations.map((location) => (
                      <option key={location.id} value={location.id}>
                        {location.nom}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Sélection de la place */}
                {selectedChoices[index].estivage_id && (
                  <div>
                  <label className="mb-2.5 block text-black dark:text-white">
                      Place {index + 1} <span className="text-meta-1">*</span>
                  </label>
                    <select
                      value={selectedChoices[index].place_id}
                      onChange={(e) => handlePlaceChange(index, e.target.value)}
                      className={`w-full rounded border-2 ${
                        formErrors.places?.[index] ? 'border-danger' : 'border-stroke'
                      } bg-transparent py-3 px-5`}
                    >
                      <option value="">Sélectionner une place</option>
                      {places
                        .filter(place => place.estivage_id.toString() === selectedChoices[index].estivage_id)
                        .map(place => (
                        <option 
                          key={place.id} 
                          value={place.id}
                          disabled={selectedChoices.some(
                            (choice, i) => i !== index && choice.place_id === place.id.toString()
                          )}
                        >
                          {place.nom}
                        </option>
                        ))
                      }
                    </select>
                    {formErrors.places?.[index] && (
                      <p className="mt-1 text-xs text-danger">{formErrors.places[index]}</p>
                    )}
                  </div>
                )}
                </div>
            ))}
          </div>

              {/* Section de sélection des périodes */}
          <div className="mb-6 border-t pt-6 mt-6 border-gray-200 dark:border-gray-700">
            <h4 className="text-lg font-semibold text-black dark:text-white mb-4">
              Sélection des périodes
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[0, 1, 2].map((index) => (
                <div key={index} className="p-4 rounded-md border border-stroke dark:border-strokedark">
                  <label className="mb-2.5 block text-black dark:text-white">
                    {index === 0 ? 'Première' : index === 1 ? 'Deuxième' : 'Troisième'} période
                    <span className="text-meta-1">*</span>
                  </label>
                    <select
                    value={selectedChoices[index].periode_id}
                      onChange={(e) => handlePeriodChange(index, e.target.value)}
                    className={`w-full rounded border-2 ${
                      formErrors.periods?.[index] ? 'border-danger' : 'border-stroke'
                    } bg-transparent py-3 px-5 font-medium outline-none transition focus:border-primary active:border-primary disabled:cursor-default disabled:bg-whiter dark:border-form-strokedark dark:bg-form-input dark:focus:border-primary`}
                    required
                    >
                    <option value="">Sélectionner une période</option>
                    {periods.map((periode) => (
                      <option 
                        key={periode.id} 
                        value={periode.id}
                        disabled={selectedChoices.some(
                          (choice, i) => i !== index && choice.periode_id === periode.id.toString()
                        )}
                      >
                        {periode.libelle} ({new Date(periode.date_debut).toLocaleDateString()} - {new Date(periode.date_fin).toLocaleDateString()})
                        </option>
                      ))}
                    </select>
                  {formErrors.periods?.[index] && (
                    <p className="mt-1 text-xs text-danger">{formErrors.periods[index]}</p>
                    )}
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-center mt-10 mb-6">
            <button
              type="submit"
              className="inline-flex items-center justify-center rounded-lg bg-primary py-4 px-12 text-center font-medium text-white transition hover:bg-opacity-90 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 lg:px-10 xl:px-12"
              disabled={isLoading || isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <span className="mr-2 animate-spin rounded-full h-4 w-4 border-b-2 border-white"></span>
                  Traitement en cours...
                </>
              ) : isLoading ? (
                'Chargement...'
              ) : (
                'Soumettre'
              )}
            </button>
          </div>
        </form>
          </>
        )}
      </div>
    </>
  );
};

export default ECommerce;
