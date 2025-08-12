import React, { useState, useEffect } from 'react';
import { Employe } from './index';
import getApiBaseUrl from '../../config/api';

interface EditEmployeModalProps {
  employe: Employe | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdate: () => void;
}

const API_BASE_URL = getApiBaseUrl();

const EditEmployeModal: React.FC<EditEmployeModalProps> = ({ employe, isOpen, onClose, onUpdate }) => {
  const [formData, setFormData] = useState<Employe>({
    matricule: '',
    nom: '',
    prenom: '',
    username: '',
  });
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (employe) {
      setFormData({
        matricule: employe.matricule,
        nom: employe.nom,
        prenom: employe.prenom,
        username: employe.username,
        type_id: employe.type_id,
      });
      setPassword('');
      setConfirmPassword('');
    }
  }, [employe]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!employe?.id) return;

    setLoading(true);
    setError(null);

    // Vérifier si les mots de passe correspondent s'ils sont remplis
    if (password || confirmPassword) {
      if (password !== confirmPassword) {
        setError('Les mots de passe ne correspondent pas');
        setLoading(false);
        return;
      }
      if (password.length < 6) {
        setError('Le mot de passe doit contenir au moins 6 caractères');
        setLoading(false);
        return;
      }
    }

    try {
      // Ne prendre que les champs qui ont été modifiés
      const dataToSend: any = {
        matricule: formData.matricule, // Matricule est toujours requis
      };

      // Ajouter les autres champs seulement s'ils sont remplis
      if (formData.nom?.trim()) dataToSend.nom = formData.nom;
      if (formData.prenom?.trim()) dataToSend.prenom = formData.prenom;
      if (formData.username?.trim()) dataToSend.username = formData.username;
      if (password) dataToSend.password = password;

      const response = await fetch(`${API_BASE_URL}/employes/${employe.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(dataToSend),
      });

      const data = await response.json();

      if (data.success) {
        onUpdate();
        onClose();
      } else {
        setError(data.message || 'Une erreur est survenue lors de la modification');
      }
    } catch (err) {
      setError('Erreur de connexion au serveur');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="fixed inset-0 bg-black opacity-50"></div>
      <div className="flex items-center justify-center min-h-screen p-4">
        <div className="relative bg-white rounded-lg shadow-xl w-full max-w-md">
          <div className="p-6">
            <h3 className="text-xl font-semibold mb-4">Modifier l'employé</h3>
            
            {error && (
              <div className="mb-4 bg-danger/10 border border-danger/20 px-4 py-3 rounded-lg text-danger">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Matricule <span className="text-danger">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.matricule}
                    onChange={(e) => setFormData({ ...formData, matricule: e.target.value })}
                    className="w-full rounded-lg border border-stroke bg-white px-4 py-2 focus:border-primary focus:outline-none"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">Nom</label>
                  <input
                    type="text"
                    value={formData.nom || ''}
                    onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                    className="w-full rounded-lg border border-stroke bg-white px-4 py-2 focus:border-primary focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Prénom</label>
                  <input
                    type="text"
                    value={formData.prenom || ''}
                    onChange={(e) => setFormData({ ...formData, prenom: e.target.value })}
                    className="w-full rounded-lg border border-stroke bg-white px-4 py-2 focus:border-primary focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Nom d'utilisateur <span className="text-danger">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.username || ''}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    className="w-full rounded-lg border border-stroke bg-white px-4 py-2 focus:border-primary focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Nouveau mot de passe</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-lg border border-stroke bg-white px-4 py-2 focus:border-primary focus:outline-none"
                    placeholder="Laissez vide pour ne pas modifier"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Confirmer le mot de passe</label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full rounded-lg border border-stroke bg-white px-4 py-2 focus:border-primary focus:outline-none"
                    placeholder="Laissez vide pour ne pas modifier"
                  />
                </div>
              </div>

              <div className="mt-6 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-sm border border-stroke rounded-lg hover:bg-gray-50"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 text-sm bg-primary text-white rounded-lg hover:bg-opacity-90 disabled:opacity-50"
                >
                  {loading ? 'Modification...' : 'Modifier'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditEmployeModal; 