import React, { useState, useEffect } from 'react';
import { SubmitResponse } from '../../types';
import getApiBaseUrl from '../../config/api';

// URL de base de l'API
const API_BASE_URL = getApiBaseUrl();

interface Employe {
  id?: number;
  matricule: string;
  nom: string;
  prenom: string;
  username: string;
  type_id?: number;
  type?: {
    id: number;
    libelle: string;
  };
}

interface FormData {
  matricule: string;
  nom: string;
  prenom: string;
  username: string;
  type_id: number;
}

interface TypeEmploye {
  id: number;
  libelle: string;
}

interface EmployeFormProps {
  onSubmit: (data: Employe) => Promise<SubmitResponse>;
  initialData?: Employe | null;
  onCancel: () => void;
}

const EmployeForm: React.FC<EmployeFormProps> = ({ onSubmit, initialData, onCancel }) => {
  const [formData, setFormData] = useState<FormData>({
    matricule: '',
    nom: '',
    prenom: '',
    username: '',
    type_id: 1
  });
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });
  const [typesEmployes, setTypesEmployes] = useState<TypeEmploye[]>([]);
  const [loadingTypes, setLoadingTypes] = useState(true);

  // Charger les types d'employés depuis l'API
  useEffect(() => {
    const fetchTypesEmployes = async () => {
      try {
        setLoadingTypes(true);
        const response = await fetch(`${API_BASE_URL}/types-employes`);
        const data = await response.json();
        
        if (data.success) {
          setTypesEmployes(data.data || []);
        } else {
          console.error('Erreur lors du chargement des types d\'employés:', data.message || 'Erreur inconnue');
          // Fallback si l'API échoue
          setTypesEmployes([
            { id: 1, libelle: 'Type par défaut' }
          ]);
        }
      } catch (err) {
        console.error('Erreur de connexion au serveur:', err);
        // Fallback si l'API échoue
        setTypesEmployes([
          { id: 1, libelle: 'Type par défaut' }
        ]);
      } finally {
        setLoadingTypes(false);
      }
    };

    fetchTypesEmployes();
  }, []);

  // Initialiser le formulaire avec les données existantes si on est en mode édition
  useEffect(() => {
    if (initialData) {
      setFormData({
        matricule: initialData.matricule || '',
        nom: initialData.nom || '',
        prenom: initialData.prenom || '',
        username: initialData.username || '',
        type_id: initialData.type_id || 1
      });
    } else {
      // Réinitialiser le formulaire en mode ajout
      setFormData({
        matricule: '',
        nom: '',
        prenom: '',
        username: '',
        type_id: typesEmployes.length > 0 ? typesEmployes[0].id : 1
      });
    }
    // Réinitialiser les erreurs et messages
    setErrors({});
    setMessage({ text: '', type: '' });
  }, [initialData, typesEmployes]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    setFormData(prev => ({
      ...prev,
      [name]: name === 'type_id' ? parseInt(value, 10) : value
    }));
    
    // Effacer l'erreur pour ce champ lorsqu'il est modifié
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage({ text: '', type: '' });
    
    try {
      // Validation côté client
      let hasErrors = false;
      const newErrors: Record<string, string[]> = {};
      
      if (!formData.matricule.trim()) {
        newErrors.matricule = ['Le matricule est requis'];
        hasErrors = true;
      }
      
      if (!formData.nom.trim()) {
        newErrors.nom = ['Le nom est requis'];
        hasErrors = true;
      }
      
      if (!formData.prenom.trim()) {
        newErrors.prenom = ['Le prénom est requis'];
        hasErrors = true;
      }

      if (!formData.username.trim()) {
        newErrors.username = ['Le nom d\'utilisateur est requis'];
        hasErrors = true;
      }
      
      if (hasErrors) {
        setErrors(newErrors);
        setIsSubmitting(false);
        return;
      }
      
      const dataToSubmit: Employe = {
        ...initialData,
        matricule: formData.matricule.trim(),
        nom: formData.nom.trim(),
        prenom: formData.prenom.trim(),
        username: formData.username.trim(),
        type_id: formData.type_id
      };
      
      const result = await onSubmit(dataToSubmit);
      
      if (result.success) {
        setMessage({ text: result.message, type: 'success' });
        if (!initialData) {
          // Réinitialiser le formulaire après un ajout réussi
          setFormData({
            matricule: '',
            nom: '',
            prenom: '',
            username: '',
            type_id: typesEmployes.length > 0 ? typesEmployes[0].id : 1
          });
        }
      } else {
        setMessage({ text: result.message, type: 'error' });
        if (result.errors) {
          setErrors(result.errors);
        }
      }
    } catch (err) {
      console.error('Erreur lors de la soumission du formulaire:', err);
      setMessage({ text: 'Une erreur est survenue lors de la soumission du formulaire', type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-6.5">
      {message.text && (
        <div className={`mb-6 ${message.type === 'success' ? 'bg-success-light text-success' : 'bg-danger-light text-danger'} py-3 px-4 rounded-md`}>
          {message.text}
        </div>
      )}
      
      <form onSubmit={handleSubmit}>
        <div className="mb-4.5">
          <label className="mb-2.5 block text-black dark:text-white">
            Matricule <span className="text-meta-1">*</span>
          </label>
          <input
            type="text"
            name="matricule"
            value={formData.matricule}
            onChange={handleChange}
            placeholder="Ex: E001"
            className={`w-full rounded border-2 ${errors.matricule ? 'border-danger' : 'border-stroke'} bg-transparent py-3 px-5 font-medium outline-none transition focus:border-primary active:border-primary disabled:cursor-default disabled:bg-whiter dark:border-form-strokedark dark:bg-form-input dark:focus:border-primary`}
            required
          />
          {errors.matricule && (
            <p className="mt-1 text-xs text-danger">{errors.matricule[0]}</p>
          )}
        </div>
        
        <div className="mb-4.5">
          <label className="mb-2.5 block text-black dark:text-white">
            Nom <span className="text-meta-1">*</span>
          </label>
          <input
            type="text"
            name="nom"
            value={formData.nom}
            onChange={handleChange}
            placeholder="Nom de l'employé"
            className={`w-full rounded border-2 ${errors.nom ? 'border-danger' : 'border-stroke'} bg-transparent py-3 px-5 font-medium outline-none transition focus:border-primary active:border-primary disabled:cursor-default disabled:bg-whiter dark:border-form-strokedark dark:bg-form-input dark:focus:border-primary`}
            required
          />
          {errors.nom && (
            <p className="mt-1 text-xs text-danger">{errors.nom[0]}</p>
          )}
        </div>
        
        <div className="mb-4.5">
          <label className="mb-2.5 block text-black dark:text-white">
            Prénom <span className="text-meta-1">*</span>
          </label>
          <input
            type="text"
            name="prenom"
            value={formData.prenom}
            onChange={handleChange}
            placeholder="Prénom de l'employé"
            className={`w-full rounded border-2 ${errors.prenom ? 'border-danger' : 'border-stroke'} bg-transparent py-3 px-5 font-medium outline-none transition focus:border-primary active:border-primary disabled:cursor-default disabled:bg-whiter dark:border-form-strokedark dark:bg-form-input dark:focus:border-primary`}
            required
          />
          {errors.prenom && (
            <p className="mt-1 text-xs text-danger">{errors.prenom[0]}</p>
          )}
        </div>

        <div className="mb-4.5">
          <label className="mb-2.5 block text-black dark:text-white">
            Nom d'utilisateur <span className="text-meta-1">*</span>
          </label>
          <input
            type="text"
            name="username"
            value={formData.username}
            onChange={handleChange}
            placeholder="Nom d'utilisateur pour la connexion"
            className={`w-full rounded border-2 ${errors.username ? 'border-danger' : 'border-stroke'} bg-transparent py-3 px-5 font-medium outline-none transition focus:border-primary active:border-primary disabled:cursor-default disabled:bg-whiter dark:border-form-strokedark dark:bg-form-input dark:focus:border-primary`}
            required
          />
          {errors.username && (
            <p className="mt-1 text-xs text-danger">{errors.username[0]}</p>
          )}
        </div>

        <div className="mb-6">
          <label className="mb-2.5 block text-black dark:text-white">
            Type d'employé <span className="text-meta-1">*</span>
          </label>
          {loadingTypes ? (
            <div className="flex items-center space-x-2">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
              <span>Chargement des types...</span>
            </div>
          ) : (
            <select
              name="type_id"
              value={formData.type_id}
              onChange={handleChange}
              className={`w-full rounded border-2 ${errors.type_id ? 'border-danger' : 'border-stroke'} bg-transparent py-3 px-5 font-medium outline-none transition focus:border-primary active:border-primary disabled:cursor-default disabled:bg-whiter dark:border-form-strokedark dark:bg-form-input dark:focus:border-primary`}
              required
            >
              {typesEmployes.length === 0 ? (
                <option value="1">Type par défaut</option>
              ) : (
                typesEmployes.map(type => (
                  <option key={type.id} value={type.id}>
                    {type.libelle}
                  </option>
                ))
              )}
            </select>
          )}
          {errors.type_id && (
            <p className="mt-1 text-xs text-danger">{errors.type_id[0]}</p>
          )}
        </div>
        
        <div className="flex justify-end gap-4.5">
          <button
            type="button"
            onClick={onCancel}
            className="flex justify-center rounded border border-stroke py-2 px-6 font-medium text-black hover:shadow-1 dark:border-strokedark dark:text-white"
            disabled={isSubmitting}
          >
            Annuler
          </button>
          <button
            type="submit"
            className="flex justify-center rounded bg-primary py-2 px-6 font-medium text-gray hover:bg-opacity-90"
            disabled={isSubmitting || loadingTypes}
          >
            {isSubmitting ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Traitement...
              </>
            ) : (
              initialData ? 'Mettre à jour' : 'Enregistrer'
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EmployeForm;
