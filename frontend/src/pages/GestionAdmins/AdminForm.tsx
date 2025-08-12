import React, { useState, useEffect } from 'react';
import { Admin, SubmitResponse } from '../../types';

interface FormData {
  username: string;
  password: string;
  confirmPassword: string;
  role: 'admin' | 'super_admin';
}

interface AdminFormProps {
  onSubmit: (data: Admin) => Promise<SubmitResponse>;
  initialData?: Admin | null;
  onCancel: () => void;
}

const AdminForm: React.FC<AdminFormProps> = ({ onSubmit, initialData, onCancel }) => {
  const [formData, setFormData] = useState<FormData>({
    username: '',
    password: '',
    confirmPassword: '',
    role: 'admin'
  });
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  // Initialiser le formulaire avec les données existantes si on est en mode édition
  useEffect(() => {
    if (initialData) {
      setFormData({
        username: initialData.username || '',
        password: '',
        confirmPassword: '',
        role: initialData.role || 'admin'
      });
    } else {
      // Réinitialiser le formulaire en mode ajout
      setFormData({
        username: '',
        password: '',
        confirmPassword: '',
        role: 'admin'
      });
    }
    // Réinitialiser les erreurs et messages
    setErrors({});
    setMessage({ text: '', type: '' });
  }, [initialData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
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

  const validateForm = () => {
    const newErrors: Record<string, string[]> = {};
    let isValid = true;

    // Validation du nom d'utilisateur
    if (!formData.username.trim()) {
      newErrors.username = ['Le nom d\'utilisateur est requis'];
      isValid = false;
    }

    // Validation du mot de passe (seulement si on ajoute un admin ou si on modifie le mot de passe)
    if (!initialData) {
      if (!formData.password) {
        newErrors.password = ['Le mot de passe est requis'];
        isValid = false;
      } else if (formData.password.length < 6) {
        newErrors.password = ['Le mot de passe doit contenir au moins 6 caractères'];
        isValid = false;
      }

      // Validation de la confirmation du mot de passe
      if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = ['Les mots de passe ne correspondent pas'];
        isValid = false;
      }
    } else if (formData.password) {
      // En mode édition, si un mot de passe est fourni, il doit être valide
      if (formData.password.length < 6) {
        newErrors.password = ['Le mot de passe doit contenir au moins 6 caractères'];
        isValid = false;
      }

      // Validation de la confirmation du mot de passe
      if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = ['Les mots de passe ne correspondent pas'];
        isValid = false;
      }
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setIsSubmitting(true);
    setMessage({ text: '', type: '' });
    
    try {
      // Préparer les données à envoyer
      const dataToSubmit: Admin = {
        ...initialData,
        username: formData.username,
        role: formData.role
      };
      
      // Ajouter le mot de passe uniquement s'il est fourni et non vide
      if (formData.password && formData.password.trim() !== '') {
        dataToSubmit.password = formData.password;
      }
      
      console.log('Données envoyées:', dataToSubmit); // Log pour débogage
      
      const result = await onSubmit(dataToSubmit);
      
      if (result.success) {
        setMessage({ text: result.message, type: 'success' });
        
        // Réinitialiser le formulaire en cas de succès
        if (!initialData) {
          setFormData({
            username: '',
            password: '',
            confirmPassword: '',
            role: 'admin'
          });
        }
      } else {
        setMessage({ text: result.message, type: 'error' });
        
        // Afficher les erreurs de validation du serveur
        if (result.errors) {
          setErrors(result.errors);
        }
      }
    } catch (error) {
      console.error('Erreur lors de la soumission du formulaire:', error);
      setMessage({ 
        text: 'Une erreur est survenue lors de la soumission du formulaire', 
        type: 'error' 
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-6.5">
      {message.text && (
        <div className={`mb-6 rounded-sm ${message.type === 'success' ? 'bg-success-light text-success' : 'bg-danger-light text-danger'} py-3 px-4`}>
          {message.text}
        </div>
      )}
      
      <form onSubmit={handleSubmit}>
        <div className="mb-4.5">
          <label className="mb-2.5 block text-black dark:text-white">
            Nom d'utilisateur <span className="text-meta-1">*</span>
          </label>
          <input
            type="text"
            name="username"
            value={formData.username}
            onChange={handleChange}
            placeholder="Entrez le nom d'utilisateur"
            className={`w-full rounded border-2 ${errors.username ? 'border-danger' : 'border-stroke'} bg-transparent py-3 px-5 font-medium outline-none transition focus:border-primary active:border-primary disabled:cursor-default disabled:bg-whiter dark:border-form-strokedark dark:bg-form-input dark:focus:border-primary`}
            required
          />
          {errors.username && (
            <p className="mt-1 text-xs text-danger">{errors.username[0]}</p>
          )}
        </div>
        
        <div className="mb-4.5">
          <label className="mb-2.5 block text-black dark:text-white">
            Mot de passe {!initialData && <span className="text-meta-1">*</span>}
          </label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder={initialData ? "Laissez vide pour ne pas modifier" : "Entrez le mot de passe"}
            className={`w-full rounded border-2 ${errors.password ? 'border-danger' : 'border-stroke'} bg-transparent py-3 px-5 font-medium outline-none transition focus:border-primary active:border-primary disabled:cursor-default disabled:bg-whiter dark:border-form-strokedark dark:bg-form-input dark:focus:border-primary`}
            required={!initialData}
          />
          {errors.password && (
            <p className="mt-1 text-xs text-danger">{errors.password[0]}</p>
          )}
        </div>
        
        <div className="mb-6">
          <label className="mb-2.5 block text-black dark:text-white">
            Confirmer le mot de passe {!initialData && <span className="text-meta-1">*</span>}
          </label>
          <input
            type="password"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            placeholder="Confirmez le mot de passe"
            className={`w-full rounded border-2 ${errors.confirmPassword ? 'border-danger' : 'border-stroke'} bg-transparent py-3 px-5 font-medium outline-none transition focus:border-primary active:border-primary disabled:cursor-default disabled:bg-whiter dark:border-form-strokedark dark:bg-form-input dark:focus:border-primary`}
            required={!initialData}
          />
          {errors.confirmPassword && (
            <p className="mt-1 text-xs text-danger">{errors.confirmPassword[0]}</p>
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

export default AdminForm;
