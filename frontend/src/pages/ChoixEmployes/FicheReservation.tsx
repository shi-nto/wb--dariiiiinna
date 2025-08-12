import React from 'react';
import logo2M from '../../images/2M_Logo.svg.png';

interface FicheReservationProps {
  details: {
    adresse: string;
    nom_contact: string;
    numero_contact: string;
    autre_beneficiaire: string;
  };
  choixEmploye: {
    employe: {
      nom: string;
      prenom: string;
      matricule: string;
    };
    place: {
      nom: string;
      nom_appartement: string;
    };
    appartement: {
      numero_appartement: string;
    };
    periode: {
      date_debut: string;
      date_fin: string;
    };
    estivage: {
      nom: string;
    };
  } | null;
}

const FicheReservation: React.FC<FicheReservationProps> = ({ details, choixEmploye }) => {
  const currentDate = new Date().toLocaleDateString('fr-FR');

  if (!choixEmploye) {
    return <div>Chargement des données...</div>;
  }

  return (
    <div className="bg-white p-8 max-w-3xl mx-auto">
      {/* Logo 2M */}
      <div className="flex justify-center mb-6">
        <img src={logo2M} alt="Logo 2M" className="h-24" />
      </div>

      {/* Titre */}
      <h1 className="text-2xl font-bold text-center mb-8">
        Formulaire de Réservation
      </h1>

      {/* Centre de vacances */}
      <div className="mb-6 text-center">
        <h2 className="text-xl font-semibold">
          Centre De Vacances : {choixEmploye.place?.nom || 'N/A'}
        </h2>
      </div>

      {/* Informations principales */}
      <div className="space-y-4 mb-8">
        {/* Adresse et appartement regroupés */}
        <div className="border-2 border-black rounded-lg p-4">
          <div className="flex">
            <span className="font-semibold w-20">Adresse :</span>
            <div className="flex-1">
              <p>{details.adresse}</p>
              <p className="mt-2">{choixEmploye.place?.nom_appartement} {choixEmploye.appartement?.numero_appartement || 'N/A'}</p>
              <p>{choixEmploye.estivage?.nom || 'N/A'}</p>
            </div>
          </div>
        </div>

        {/* Autre bénéficiaire */}
        <div className="border-2 border-black rounded-lg p-4">
          <p><span className="font-semibold">Autre bénéficiaire :</span> {details.autre_beneficiaire}</p>
        </div>

        <div className="border-2 border-black rounded-lg p-4">
          <p className="font-semibold">Nom et prénom du bénéficiaire :</p>
          <p className="ml-4">{choixEmploye.employe?.nom || 'N/A'} {choixEmploye.employe?.prenom || ''}</p>
          <p className="ml-4">Matricule : {choixEmploye.employe?.matricule || 'N/A'}</p>
        </div>

        <div className="border-2 border-black rounded-lg p-4">
          <p className="font-semibold">Période de séjour :</p>
          <p className="ml-4">Du : {choixEmploye.periode?.date_debut ? new Date(choixEmploye.periode.date_debut).toLocaleDateString('fr-FR') : 'N/A'}</p>
          <p className="ml-4">Au : {choixEmploye.periode?.date_fin ? new Date(choixEmploye.periode.date_fin).toLocaleDateString('fr-FR') : 'N/A'}</p>
        </div>

        <div className="mt-8">
          <p><span className="font-semibold">Date :</span> {currentDate}</p>
        </div>

        {/* Signature */}
        <div className="mt-12">
          <p className="font-semibold">Signature :</p>
          <div className="border-b-2 border-black w-48 h-12 mt-2"></div>
        </div>
      </div>

      {/* Contact en bas de page */}
      <div className="mt-16 pt-4 border-t-2 border-black">
        <p className="font-semibold">Contacter :</p>
        <p>{details.nom_contact} / {details.numero_contact}</p>
      </div>
    </div>
  );
};

export default FicheReservation; 