import React, { useState } from 'react';

const ECommerce: React.FC = () => {
  const [selectedLocations, setSelectedLocations] = useState<string[]>(['', '', '']);
  const [selectedPeriods, setSelectedPeriods] = useState<string[]>(['', '', '']);

  // Liste des lieux disponibles (à personnaliser selon vos besoins)
  const locations = [
    'Paris',
    'Lyon',
    'Marseille',
    'Bordeaux',
    'Lille',
    'Strasbourg',
    'Nice',
    'Toulouse',
    'Nantes',
    'Montpellier'
  ];

  // Liste des périodes disponibles (à personnaliser selon vos besoins)
  const periods = [
    'Janvier',
    'Février',
    'Mars',
    'Avril',
    'Mai',
    'Juin',
    'Juillet',
    'Août',
    'Septembre',
    'Octobre',
    'Novembre',
    'Décembre'
  ];

  const handleLocationChange = (index: number, value: string) => {
    const newLocations = [...selectedLocations];
    newLocations[index] = value;
    setSelectedLocations(newLocations);
  };

  const handlePeriodChange = (index: number, value: string) => {
    const newPeriods = [...selectedPeriods];
    newPeriods[index] = value;
    setSelectedPeriods(newPeriods);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Afficher les sélections dans la console (à remplacer par votre logique métier)
    console.log('Lieux sélectionnés:', selectedLocations);
    console.log('Périodes sélectionnées:', selectedPeriods);
    
    // Vous pouvez ajouter ici votre logique pour traiter les données
    alert('Formulaire soumis avec succès !');
  };

  return (
    <div className="mx-auto max-w-3xl rounded-xl border-2 border-stroke bg-white px-8 pt-8 pb-5 shadow-xl dark:border-strokedark dark:bg-boxdark sm:px-10 xl:pb-3">
      <h4 className="mb-8 text-2xl font-semibold text-black dark:text-white text-center">
        Formulaire de choix
      </h4>
      
      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="rounded-lg border border-stroke p-6 shadow-sm dark:border-strokedark">
          <h5 className="mb-5 text-lg font-medium text-black dark:text-white">
            Sélection de 3 lieux préférés
          </h5>
          
          {[0, 1, 2].map((index) => (
            <div key={`location-${index}`} className="mb-4.5">
              <label className="mb-2.5 block text-black dark:text-white">
                Lieu {index + 1}
              </label>
              <div className="relative z-20 bg-transparent dark:bg-form-input">
                <select
                  value={selectedLocations[index]}
                  onChange={(e) => handleLocationChange(index, e.target.value)}
                  className="relative z-20 w-full appearance-none rounded-lg border-2 border-stroke bg-transparent py-3 px-5 outline-none transition focus:border-primary active:border-primary hover:border-primary dark:border-form-strokedark dark:bg-form-input dark:focus:border-primary"
                  required
                >
                  <option value="">Sélectionnez un lieu</option>
                  {locations.map((location) => (
                    <option key={location} value={location}>
                      {location}
                    </option>
                  ))}
                </select>
                <span className="absolute top-1/2 right-4 z-30 -translate-y-1/2">
                  <svg
                    className="fill-current"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <g opacity="0.8">
                      <path
                        fillRule="evenodd"
                        clipRule="evenodd"
                        d="M5.29289 8.29289C5.68342 7.90237 6.31658 7.90237 6.70711 8.29289L12 13.5858L17.2929 8.29289C17.6834 7.90237 18.3166 7.90237 18.7071 8.29289C19.0976 8.68342 19.0976 9.31658 18.7071 9.70711L12.7071 15.7071C12.3166 16.0976 11.6834 16.0976 11.2929 15.7071L5.29289 9.70711C4.90237 9.31658 4.90237 8.68342 5.29289 8.29289Z"
                        fill=""
                      ></path>
                    </g>
                  </svg>
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-lg border border-stroke p-6 shadow-sm dark:border-strokedark">
          <h5 className="mb-5 text-lg font-medium text-black dark:text-white">
            Sélection de 3 périodes
          </h5>
          
          {[0, 1, 2].map((index) => (
            <div key={`period-${index}`} className="mb-4.5">
              <label className="mb-2.5 block text-black dark:text-white">
                Période {index + 1}
              </label>
              <div className="relative z-20 bg-transparent dark:bg-form-input">
                <select
                  value={selectedPeriods[index]}
                  onChange={(e) => handlePeriodChange(index, e.target.value)}
                  className="relative z-20 w-full appearance-none rounded-lg border-2 border-stroke bg-transparent py-3 px-5 outline-none transition focus:border-primary active:border-primary hover:border-primary dark:border-form-strokedark dark:bg-form-input dark:focus:border-primary"
                  required
                >
                  <option value="">Sélectionnez une période</option>
                  {periods.map((period) => (
                    <option key={period} value={period}>
                      {period}
                    </option>
                  ))}
                </select>
                <span className="absolute top-1/2 right-4 z-30 -translate-y-1/2">
                  <svg
                    className="fill-current"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <g opacity="0.8">
                      <path
                        fillRule="evenodd"
                        clipRule="evenodd"
                        d="M5.29289 8.29289C5.68342 7.90237 6.31658 7.90237 6.70711 8.29289L12 13.5858L17.2929 8.29289C17.6834 7.90237 18.3166 7.90237 18.7071 8.29289C19.0976 8.68342 19.0976 9.31658 18.7071 9.70711L12.7071 15.7071C12.3166 16.0976 11.6834 16.0976 11.2929 15.7071L5.29289 9.70711C4.90237 9.31658 4.90237 8.68342 5.29289 8.29289Z"
                        fill=""
                      ></path>
                    </g>
                  </svg>
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-center mt-10 mb-6">
          <button
            type="submit"
            className="inline-flex items-center justify-center rounded-lg bg-primary py-4 px-12 text-center font-medium text-white transition hover:bg-opacity-90 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 lg:px-10 xl:px-12"
          >
            Soumettre
          </button>
        </div>
      </form>
    </div>
  );
};

export default ECommerce;
