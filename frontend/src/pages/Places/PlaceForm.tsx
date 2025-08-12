import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import getApiBaseUrl from '../../config/api';
import { useNotification } from '../../contexts/NotificationContext';
import { Place, Estivage } from '../../types';

interface PlaceFormProps {
  onSuccess?: () => void;
  editingPlace?: Place;
}

const PlaceForm = ({ onSuccess, editingPlace }: PlaceFormProps) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showNotification } = useNotification();
  const isEditMode = !!id;

  const [formData, setFormData] = useState<Place>({
    estivage_id: editingPlace?.estivage_id || 0,
    nom: editingPlace?.nom || '',
    nom_appartement: editingPlace?.nom_appartement || '',
    nb_appartements: editingPlace?.nb_appartements || 1,
    prix: editingPlace?.prix || 0
  });

  const [estivages, setEstivages] = useState<Estivage[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);

  // Effet pour charger les données initiales
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        setLoading(true);
        
        // 1. Charger la liste des lieux d'estivage
        const estivagesResponse = await fetch(`${getApiBaseUrl()}/estivages`);
        if (!estivagesResponse.ok) {
          throw new Error('Erreur lors de la récupération des lieux d\'estivage');
        }
        const estivagesData = await estivagesResponse.json();
        if (estivagesData.success) {
          setEstivages(estivagesData.data);
      }

        // 2. Si on est en mode édition, charger les données de la place
    if (isEditMode && id) {
          const placeResponse = await fetch(`${getApiBaseUrl()}/places/${id}`);
          if (!placeResponse.ok) {
            throw new Error('Erreur lors de la récupération de la place');
          }
          
          const placeData = await placeResponse.json();
          
          if (placeData.success && placeData.data) {
            const place = placeData.data;
            setFormData({
              estivage_id: Number(place.estivage_id),
              nom: place.nom,
              nom_appartement: place.nom_appartement,
              nb_appartements: Number(place.nb_appartements),
              prix: Number(place.prix)
            });
          }
          }
        } catch (error) {
        showNotification('error', 'Erreur', 'Erreur lors du chargement des données');
        } finally {
          setLoading(false);
        }
      };

    loadInitialData();
  }, [id, isEditMode, showNotification]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    let newValue: string | number = value;
    
    // Convertir les valeurs numériques
    if (name === 'prix' || name === 'nb_appartements' || name === 'estivage_id') {
      newValue = value === '' ? 0 : Number(value);
    }
    
    setFormData(prev => ({
      ...prev,
      [name]: newValue
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (formData.estivage_id === 0) {
      showNotification('error', 'Veuillez sélectionner un lieu d\'estivage', '');
      return;
    }

    if (!formData.nom.trim()) {
      showNotification('error', 'Veuillez entrer un nom pour la place', '');
      return;
    }

    if (!formData.nom_appartement.trim()) {
      showNotification('error', 'Veuillez entrer un nom pour l\'appartement', '');
      return;
    }

    if (formData.nb_appartements < 1) {
      showNotification('error', 'Le nombre d\'appartements doit être au moins 1', '');
      return;
    }
    
    if (formData.prix < 0) {
      showNotification('error', 'Le prix ne peut pas être négatif', '');
      return;
    }

    try {
      setSubmitting(true);
      
      const url = editingPlace 
        ? `${getApiBaseUrl()}/places/${editingPlace.id}` 
        : `${getApiBaseUrl()}/places`;
      
      const method = editingPlace ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        if (response.status === 422 && data.errors) {
          // Afficher les erreurs de validation spécifiques
          const errorMessages = Object.values(data.errors).flat().join('\n');
          showNotification('error', 'Erreur de validation', errorMessages);
        } else if (response.status === 500 && data.error) {
          // Vérifier si c'est une erreur de contrainte d'intégrité
          if (data.error.includes('Integrity constraint violation') && data.error.includes('foreign key constraint fails')) {
            showNotification(
              'error',
              'Modification impossible',
              'Cette modification ne peut pas être effectuée car il existe déjà une ou plusieurs affectations pour les appartements que vous essayez de supprimer. Veuillez d\'abord annuler les affectations concernées avant de réduire le nombre d\'appartements.'
            );
          } else {
            showNotification('error', 'Erreur serveur', data.error);
          }
        } else {
          showNotification(
            'error',
            'Erreur',
            data.message || `Erreur lors de ${editingPlace ? 'la mise à jour' : 'l\'ajout'} de la place`
          );
        }
        throw new Error(`Erreur lors de ${editingPlace ? 'la mise à jour' : 'l\'ajout'} de la place: ${data.error || response.statusText}`);
      }
      
      if (data.success) {
        showNotification(
          'success',
          'Succès',
          `Place ${editingPlace ? 'mise à jour' : 'ajoutée'} avec succès`
        );
        if (onSuccess) {
          onSuccess();
        }
        navigate('/places');
      } else {
        showNotification(
          'error',
          'Erreur',
          data.message || `Erreur lors de ${editingPlace ? 'la mise à jour' : 'l\'ajout'} de la place`
        );
      }
    } catch (error) {
      showNotification(
        'error',
        'Modification impossible',
        'La modification n\'a pas pu être effectuée car des employés sont déjà affectés à certains appartements. Veuillez consulter le tableau des affectations et annuler les affectations concernées avant de réduire le nombre d\'appartements.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-sm border border-stroke bg-white shadow-default dark:border-strokedark dark:bg-boxdark">
      <div className="border-b border-stroke py-4 px-6.5 dark:border-strokedark">
        <h3 className="font-medium text-black dark:text-white">
          {isEditMode ? 'Modifier la place' : 'Ajouter une place'}
        </h3>
      </div>
      <form onSubmit={handleSubmit}>
        <div className="p-6.5">
          {/* Lieu d'estivage */}
          <div className="mb-4.5">
            <label className="mb-2.5 block text-black dark:text-white">
              Lieu d'estivage <span className="text-meta-1">*</span>
            </label>
            <select
              name="estivage_id"
              value={formData.estivage_id.toString()}
              onChange={handleChange}
              className="w-full rounded border-[1.5px] border-stroke bg-transparent py-3 px-5 font-medium outline-none transition focus:border-primary active:border-primary disabled:cursor-default disabled:bg-whiter dark:border-form-strokedark dark:bg-form-input dark:focus:border-primary"
              disabled={loading || isEditMode}
              required
            >
              <option value="0">Sélectionnez un lieu d'estivage</option>
              {estivages.map(estivage => (
                <option key={estivage.id} value={estivage.id?.toString() || '0'}>
                  {estivage.nom}
                </option>
              ))}
            </select>
          </div>

          {/* Nom */}
          <div className="mb-4.5">
            <label className="mb-2.5 block text-black dark:text-white">
              Nom <span className="text-meta-1">*</span>
            </label>
            <input
              type="text"
              name="nom"
              value={formData.nom}
              onChange={handleChange}
              placeholder="Ex: Hôtel Agadir"
              className="w-full rounded border-[1.5px] border-stroke bg-transparent py-3 px-5 font-medium outline-none transition focus:border-primary active:border-primary disabled:cursor-default disabled:bg-whiter dark:border-form-strokedark dark:bg-form-input dark:focus:border-primary"
              disabled={loading}
              required
            />
          </div>

          {/* Nom de l'appartement */}
          <div className="mb-4.5">
            <label className="mb-2.5 block text-black dark:text-white">
              Nom de l'appartement <span className="text-meta-1">*</span>
            </label>
            <input
              type="text"
              name="nom_appartement"
              value={formData.nom_appartement}
              onChange={handleChange}
              placeholder="Ex: Bungalow"
              className="w-full rounded border-[1.5px] border-stroke bg-transparent py-3 px-5 font-medium outline-none transition focus:border-primary active:border-primary disabled:cursor-default disabled:bg-whiter dark:border-form-strokedark dark:bg-form-input dark:focus:border-primary"
              disabled={loading}
              required
            />
          </div>

          {/* Nombre d'appartements */}
          <div className="mb-4.5">
            <label className="mb-2.5 block text-black dark:text-white">
              Nombre d'appartements <span className="text-meta-1">*</span>
            </label>
            <input
              type="number"
              name="nb_appartements"
              value={formData.nb_appartements}
              onChange={handleChange}
              min="1"
              className="w-full rounded border-[1.5px] border-stroke bg-transparent py-3 px-5 font-medium outline-none transition focus:border-primary active:border-primary disabled:cursor-default disabled:bg-whiter dark:border-form-strokedark dark:bg-form-input dark:focus:border-primary"
              disabled={loading}
              required
            />
          </div>

          {/* Prix */}
          <div className="mb-4.5">
            <label className="mb-2.5 block text-black dark:text-white">
              Prix par appartement (DH) <span className="text-meta-1">*</span>
            </label>
            <input
              type="number"
              name="prix"
              value={formData.prix}
              onChange={handleChange}
              min="0"
              step="0.01"
              className="w-full rounded border-[1.5px] border-stroke bg-transparent py-3 px-5 font-medium outline-none transition focus:border-primary active:border-primary disabled:cursor-default disabled:bg-whiter dark:border-form-strokedark dark:bg-form-input dark:focus:border-primary"
              disabled={loading}
              required
            />
          </div>

          {/* Boutons */}
          <div className="flex justify-end gap-4.5">
            <button
              type="button"
              onClick={() => navigate('/places')}
              className="flex justify-center rounded border border-stroke py-2 px-6 font-medium text-black hover:shadow-1 dark:border-strokedark dark:text-white"
              disabled={loading || submitting}
            >
              Annuler
            </button>
            <button
              type="submit"
              className="flex justify-center rounded bg-primary py-2 px-6 font-medium text-gray hover:shadow-1 hover:bg-opacity-90"
              disabled={loading || submitting}
            >
              {submitting ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Traitement en cours...
                </>
              ) : (
                isEditMode ? 'Mettre à jour' : 'Enregistrer'
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default PlaceForm;
