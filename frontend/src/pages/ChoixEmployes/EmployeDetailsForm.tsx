import React, { useState } from 'react';
import getApiBaseUrl from '../../config/api';
import FicheReservation from './FicheReservation';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

interface EmployeDetailsFormProps {
  choixId: number;
  onClose: () => void;
}

interface EmployeDetails {
  adresse: string;
  nom_contact: string;
  numero_contact: string;
  autre_beneficiaire: string;
}

const EmployeDetailsForm: React.FC<EmployeDetailsFormProps> = ({ choixId, onClose }) => {
  const [details, setDetails] = useState<EmployeDetails>({
    adresse: '',
    nom_contact: '',
    numero_contact: '',
    autre_beneficiaire: ''
  });
  const [choixEmploye, setChoixEmploye] = useState<any>(null);
  const [showFiche, setShowFiche] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch choix details when component mounts
  React.useEffect(() => {
    const fetchChoixDetails = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Récupérer d'abord les détails du choix
        const choixResponse = await fetch(`${getApiBaseUrl()}/choix-employes/${choixId}`);
        const choixData = await choixResponse.json();
        
        if (choixData.success) {
          // Récupérer ensuite l'affectation de l'employé
          const affectationResponse = await fetch(`${getApiBaseUrl()}/employes/${choixData.data.employe_id}/affectation`);
          const affectationData = await affectationResponse.json();
          
          if (affectationData.success && affectationData.data) {
            // Combiner les données du choix avec l'affectation
            setChoixEmploye({
              employe: choixData.data.employe,
              place: {
                nom: affectationData.data.place.nom,
                nom_appartement: affectationData.data.place.nom_appartement
              },
              appartement: {
                numero_appartement: affectationData.data.appartement.numero_appartement
              },
              periode: affectationData.data.periode,
              estivage: affectationData.data.place.estivage
            });
          } else {
            setError('Aucune affectation trouvée pour cet employé');
          }
        } else {
          setError('Erreur lors de la récupération des données');
        }
      } catch (error) {
        console.error('Erreur lors de la récupération des détails:', error);
        setError('Erreur de connexion au serveur');
      } finally {
        setLoading(false);
      }
    };
    fetchChoixDetails();
  }, [choixId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setDetails(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const generatePDF = async () => {
    const ficheElement = document.getElementById('fiche-reservation');
    if (!ficheElement) return;

    try {
      const canvas = await html2canvas(ficheElement);
      const imgData = canvas.toDataURL('image/png');
      
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      const imgWidth = 210; // A4 width in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
      pdf.save(`fiche_reservation_${choixId}.pdf`);
      
      onClose();
    } catch (error) {
      console.error('Erreur lors de la génération du PDF:', error);
      setError('Erreur lors de la génération du PDF');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowFiche(true);
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-8">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-8">
          <p className="text-red-500 mb-4">{error}</p>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-opacity-90"
          >
            Fermer
          </button>
        </div>
      </div>
    );
  }

  if (showFiche && choixEmploye) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-8 max-w-4xl w-full max-h-[90vh] overflow-y-auto">
          <div id="fiche-reservation">
            <FicheReservation details={details} choixEmploye={choixEmploye} />
          </div>
          <div className="flex justify-end gap-4 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-600 hover:text-gray-800"
            >
              Fermer
            </button>
            <button
              onClick={generatePDF}
              className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-opacity-90"
            >
              Télécharger PDF
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-8 max-w-md w-full">
        <h2 className="text-2xl font-semibold mb-6">Détails supplémentaires</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2">
              Adresse
            </label>
            <input
              type="text"
              name="adresse"
              value={details.adresse}
              onChange={handleChange}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-primary"
              required
            />
          </div>

          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2">
              Nom du contact
            </label>
            <input
              type="text"
              name="nom_contact"
              value={details.nom_contact}
              onChange={handleChange}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-primary"
              required
            />
          </div>

          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2">
              Numéro de contact
            </label>
            <input
              type="text"
              name="numero_contact"
              value={details.numero_contact}
              onChange={handleChange}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-primary"
              required
            />
          </div>

          <div className="mb-6">
            <label className="block text-gray-700 text-sm font-bold mb-2">
              Autre bénéficiaire
            </label>
            <input
              type="text"
              name="autre_beneficiaire"
              value={details.autre_beneficiaire}
              onChange={handleChange}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-primary"
              required
            />
          </div>

          <div className="flex justify-end gap-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-600 hover:text-gray-800"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-opacity-90"
            >
              Générer la fiche
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EmployeDetailsForm; 