import React, { useState, useEffect } from 'react';
import { Periode, SubmitResponse } from '../../types';

interface FormData {
  libelle: string;
  date_debut: string;
  date_fin: string;
}

interface PeriodeFormProps {
  onSubmit: (data: Periode) => Promise<SubmitResponse>;
  initialData?: Periode | null;
  onCancel: () => void;
}

const PeriodeForm: React.FC<PeriodeFormProps> = ({ onSubmit, initialData, onCancel }) => {
  const [formData, setFormData] = useState<FormData>({
    libelle: '',
    date_debut: '',
    date_fin: ''
  });
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  // Formater la date pour l'input type="date" (YYYY-MM-DD)
  const formatDateForInput = (dateString: string) => {
    const date = new Date(dateString);
    return date.toISOString().split('T')[0];
  };

  // Formater la date au format JJ/MM
  const formatDateForLabel = (dateString: string) => {
    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    return `${day}/${month}`;
  };

  // Générer le libellé à partir des dates
  const generateLibelle = (dateDebut: string, dateFin: string) => {
    if (!dateDebut || !dateFin) return '';
    
    const debutFormatted = formatDateForLabel(dateDebut);
    const finFormatted = formatDateForLabel(dateFin);
    
    return `${debutFormatted} - ${finFormatted}`;
  };

  // Initialiser le formulaire avec les données existantes si on est en mode édition
  useEffect(() => {
    if (initialData) {
      setFormData({
        libelle: initialData.libelle || '',
        date_debut: initialData.date_debut ? formatDateForInput(initialData.date_debut) : '',
        date_fin: initialData.date_fin ? formatDateForInput(initialData.date_fin) : ''
      });
    } else {
      // Réinitialiser le formulaire en mode ajout
      setFormData({
        libelle: '',
        date_debut: '',
        date_fin: ''
      });
    }
    // Réinitialiser les erreurs et messages
    setErrors({});
    setMessage({ text: '', type: '' });
  }, [initialData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    
    setFormData(prev => {
      const newData = {
        ...prev,
        [name]: value
      };
      
      // Si date_debut ou date_fin change, mettre à jour le libellé automatiquement
      if (name === 'date_debut' || name === 'date_fin') {
        if (newData.date_debut && newData.date_fin) {
          newData.libelle = generateLibelle(newData.date_debut, newData.date_fin);
        }
      }
      
      return newData;
    });
    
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
      // S'assurer que le libellé est au bon format
      const updatedFormData = {
        ...formData,
        libelle: generateLibelle(formData.date_debut, formData.date_fin)
      };
      
      // Convertir les dates en format ISO pour l'API
      const dataToSubmit: Periode = {
        ...initialData,
        libelle: updatedFormData.libelle,
        date_debut: updatedFormData.date_debut,
        date_fin: updatedFormData.date_fin
      };
      
      const result = await onSubmit(dataToSubmit);
      
      if (result.success) {
        setMessage({ text: result.message, type: 'success' });
        if (!initialData) {
          // Réinitialiser le formulaire après un ajout réussi
          setFormData({
            libelle: '',
            date_debut: '',
            date_fin: ''
          });
        }
      } else {
        setMessage({ text: result.message, type: 'error' });
        if (result.errors) {
          setErrors(result.errors);
        }
      }
    } catch (err) {
      setMessage({ text: 'Une erreur est survenue', type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-6.5">
      <h4 className="mb-5 text-xl font-semibold text-black dark:text-white">
        {initialData ? 'Modifier la période' : 'Ajouter une nouvelle période'}
      </h4>
      
      {message.text && (
        <div className={`mb-5 rounded-md ${message.type === 'success' ? 'bg-success-light text-success' : 'bg-danger-light text-danger'} py-3 px-4`}>
          {message.text}
        </div>
      )}
      
      <form onSubmit={handleSubmit}>
        <div className="mb-4.5">
          <label className="mb-2.5 block text-black dark:text-white">
            Libellé <span className="text-meta-1">*</span>
          </label>
          <input
            type="text"
            name="libelle"
            value={formData.libelle}
            onChange={handleChange}
            placeholder="01/07 - 15/07"
            className={`w-full rounded border-2 ${errors.libelle ? 'border-danger' : 'border-stroke'} bg-transparent py-3 px-5 font-medium outline-none transition focus:border-primary active:border-primary disabled:cursor-default disabled:bg-whiter dark:border-form-strokedark dark:bg-form-input dark:focus:border-primary`}
            readOnly
            required
          />
          <p className="mt-1 text-xs text-gray-500">Le libellé est généré automatiquement à partir des dates</p>
          {errors.libelle && (
            <p className="mt-1 text-xs text-danger">{errors.libelle[0]}</p>
          )}
        </div>
        
        <div className="mb-4.5">
          <label className="mb-2.5 block text-black dark:text-white">
            Date de début <span className="text-meta-1">*</span>
          </label>
          <input
            type="date"
            name="date_debut"
            value={formData.date_debut}
            onChange={handleChange}
            className={`w-full rounded border-2 ${errors.date_debut ? 'border-danger' : 'border-stroke'} bg-transparent py-3 px-5 font-medium outline-none transition focus:border-primary active:border-primary disabled:cursor-default disabled:bg-whiter dark:border-form-strokedark dark:bg-form-input dark:focus:border-primary`}
            required
          />
          {errors.date_debut && (
            <p className="mt-1 text-xs text-danger">{errors.date_debut[0]}</p>
          )}
        </div>
        
        <div className="mb-6">
          <label className="mb-2.5 block text-black dark:text-white">
            Date de fin <span className="text-meta-1">*</span>
          </label>
          <input
            type="date"
            name="date_fin"
            value={formData.date_fin}
            onChange={handleChange}
            className={`w-full rounded border-2 ${errors.date_fin ? 'border-danger' : 'border-stroke'} bg-transparent py-3 px-5 font-medium outline-none transition focus:border-primary active:border-primary disabled:cursor-default disabled:bg-whiter dark:border-form-strokedark dark:bg-form-input dark:focus:border-primary`}
            required
          />
          {errors.date_fin && (
            <p className="mt-1 text-xs text-danger">{errors.date_fin[0]}</p>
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
            disabled={isSubmitting}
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

export default PeriodeForm;
