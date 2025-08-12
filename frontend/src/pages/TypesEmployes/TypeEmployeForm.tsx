import React, { useState, useEffect } from 'react';
import { SubmitResponse } from '../../types';

interface TypeEmploye {
  id?: number;
  libelle: string;
}

interface FormData {
  libelle: string;
}

interface TypeEmployeFormProps {
  onSubmit: (data: TypeEmploye) => Promise<SubmitResponse>;
  initialData?: TypeEmploye | null;
  onCancel: () => void;
}

const TypeEmployeForm: React.FC<TypeEmployeFormProps> = ({ onSubmit, initialData, onCancel }) => {
  const [formData, setFormData] = useState<FormData>({
    libelle: '',
  });
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  // Initialiser le formulaire avec les données existantes si on est en mode édition
  useEffect(() => {
    if (initialData) {
      setFormData({
        libelle: initialData.libelle || '',
      });
    } else {
      // Réinitialiser le formulaire en mode ajout
      setFormData({
        libelle: '',
      });
    }
    // Réinitialiser les erreurs et messages
    setErrors({});
    setMessage({ text: '', type: '' });
  }, [initialData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    
    setFormData(prev => ({
      ...prev,
      [name]: value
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
    
    try {
      // Validation côté client
      let hasErrors = false;
      const newErrors: Record<string, string[]> = {};
      
      if (!formData.libelle.trim()) {
        newErrors.libelle = ['Le libellé est requis'];
        hasErrors = true;
      }
      
      if (hasErrors) {
        setErrors(newErrors);
        setIsSubmitting(false);
        return;
      }
      
      const dataToSubmit: TypeEmploye = {
        ...initialData,
        libelle: formData.libelle.trim(),
      };
      
      const result = await onSubmit(dataToSubmit);
      
      if (result.success) {
        setMessage({
          text: result.message || 'Opération réussie',
          type: 'success'
        });
        if (!initialData) {
          // Réinitialiser le formulaire après un ajout réussi
          setFormData({
            libelle: '',
          });
        }
      } else {
        setMessage({
          text: result.message || 'Une erreur est survenue',
          type: 'error'
        });
        if (result.errors) {
          setErrors(result.errors);
        }
      }
    } catch (err) {
      console.error('Erreur lors de la soumission du formulaire:', err);
      setMessage({
        text: 'Erreur de connexion au serveur',
        type: 'error'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-6.5">
      {message.text && (
        <div className={`mb-4 p-4 rounded ${message.type === 'success' ? 'bg-success-light text-success' : 'bg-danger-light text-danger'}`}>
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
            placeholder="Ex: Cadre, Agent, etc."
            className={`w-full rounded border-[1.5px] ${errors.libelle ? 'border-danger' : 'border-stroke'} bg-transparent py-3 px-5 font-medium outline-none transition focus:border-primary active:border-primary disabled:cursor-default disabled:bg-whiter dark:border-form-strokedark dark:bg-form-input dark:focus:border-primary`}
            required
          />
          {errors.libelle && (
            <p className="mt-1 text-xs text-danger">{errors.libelle[0]}</p>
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

export default TypeEmployeForm;
