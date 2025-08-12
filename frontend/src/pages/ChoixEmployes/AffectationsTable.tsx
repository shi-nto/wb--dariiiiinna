import React, { useState, useEffect, useRef } from 'react';
import getApiBaseUrl from '../../config/api';
import { useNotification } from '../../contexts/NotificationContext';
import html2canvas from 'html2canvas';
import logo2M from '../../images/2M_Logo.svg.png';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';

interface Periode {
  id: number;
  libelle: string;
  date_debut: string;
  date_fin: string;
}

interface Appartement {
  id: number;
  place_id: number;
  numero_appartement: string;
}

interface Place {
  id: number;
  nom: string;
  appartements: Appartement[];
}

interface Estivage {
  id: number;
  nom: string;
  places: Place[];
}

interface Employe {
  id: number;
  nom: string;
  prenom: string;
  matricule: string;
}

interface Affectation {
  id: number;
  employe_id: number;
  estivage_id: number;
  periode_id: number;
  appartement_id: number;
  notes: string | null;
  statut: string;
  employe: Employe;
  estivage: any;
  periode: any;
  appartement: any;
}

interface AffectationsTableProps {
  onClose: () => void;
}

const AffectationsTable: React.FC<AffectationsTableProps> = ({ onClose }) => {
  const { showNotification } = useNotification();
  const [periodes, setPeriodes] = useState<Periode[]>([]);
  const [estivages, setEstivages] = useState<Estivage[]>([]);
  const [affectationsMap, setAffectationsMap] = useState<Record<string, Affectation>>({});
  const [loading, setLoading] = useState<boolean>(true);
  const [isAffectationAutomatiqueLoading, setIsAffectationAutomatiqueLoading] = useState<boolean>(false);
  const [generatingPDF, setGeneratingPDF] = useState<boolean>(false);
  const tableRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${getApiBaseUrl()}/affectations-table`);
      
      if (!response.ok) {
        throw new Error('Erreur lors de la récupération des données');
      }
      
      const data = await response.json();
      
      if (data.success) {
        setPeriodes(data.data.periodes);
        setEstivages(data.data.estivages);
        setAffectationsMap(data.data.affectationsMap);
      } else {
        showNotification('error', 'Erreur', data.message || 'Erreur lors de la récupération des données');
      }
    } catch (error) {
      console.error('Erreur:', error);
      showNotification('error', 'Erreur', 'Erreur lors de la récupération des données');
    } finally {
      setLoading(false);
    }
  };

  // Fonction pour obtenir l'affectation pour un appartement et une période donnés
  const getAffectation = (appartementId: number, periodeId: number) => {
    // Assurer que les IDs sont des nombres pour la génération de la clé
    const appId = typeof appartementId === 'string' ? parseInt(appartementId, 10) : appartementId;
    const perId = typeof periodeId === 'string' ? parseInt(periodeId, 10) : periodeId;
    const key = `${appId}-${perId}`;
    return affectationsMap[key] || null;
  };

  const handleAffectationAutomatique = async () => {
    try {
      setIsAffectationAutomatiqueLoading(true);
      const response = await fetch(`${getApiBaseUrl()}/affectations/automatique`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (data.success) {
        showNotification(
          'success',
          'Succès',
          `Affectation automatique terminée. ${data.data.affectations_creees.length} affectations créées.`
        );
        
        // Rafraîchir les données
        await fetchData();
        
        // Afficher un résumé des résultats
        if (data.data.employes_non_affectes.length > 0) {
          showNotification(
            'warning',
            'Attention',
            `${data.data.employes_non_affectes.length} employés n'ont pas pu être affectés.`
          );
        }
      } else {
        showNotification('error', 'Erreur', data.message || 'Erreur lors de l\'affectation automatique');
      }
    } catch (error) {
      console.error('Erreur:', error);
      showNotification('error', 'Erreur', 'Erreur lors de l\'affectation automatique');
    } finally {
      setIsAffectationAutomatiqueLoading(false);
    }
  };

  const exportToExcel = () => {
    try {
      // Créer les données pour Excel
      const data: (string | number)[][] = [];
      
      // Ajouter l'en-tête
      const header: string[] = ['Appartement'];
      periodes.forEach(periode => {
        header.push(`${periode.libelle} (${new Date(periode.date_debut).toLocaleDateString()} - ${new Date(periode.date_fin).toLocaleDateString()})`);
      });
      data.push(header);

      // Ajouter les données
      estivages.forEach(estivage => {
        estivage.places.forEach(place => {
          place.appartements.forEach((appartement, index) => {
            const row = [`${place.nom} ${index + 1}`];
            
            periodes.forEach(periode => {
              const affectation = getAffectation(appartement.id, periode.id);
              if (affectation) {
                let cellContent = `${affectation.employe.prenom} ${affectation.employe.nom} (${affectation.employe.matricule})`;
                if (affectation.notes) {
                  cellContent += `\n${affectation.notes}`;
                }
                row.push(cellContent);
              } else {
                row.push('-');
              }
            });
            
            data.push(row);
          });
        });
      });

      // Créer un workbook et une worksheet
      const ws = XLSX.utils.aoa_to_sheet(data);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Affectations");

      // Ajuster la largeur des colonnes
      const colWidths = data[0].map((_, i) => ({
        wch: Math.max(...data.map(row => row[i]?.toString().length || 10))
      }));
      ws['!cols'] = colWidths;

      // Sauvegarder le fichier
      XLSX.writeFile(wb, `tableau-affectations-${new Date().toISOString().split('T')[0]}.xlsx`);
      
      showNotification('success', 'Succès', 'Fichier Excel généré avec succès');
    } catch (error) {
      console.error('Erreur lors de la génération du fichier Excel:', error);
      showNotification('error', 'Erreur', 'Erreur lors de la génération du fichier Excel');
    }
  };

  const generatePDF = async () => {
    try {
      setGeneratingPDF(true);
      showNotification('info', 'Génération en cours', 'Génération du PDF en cours...');

      // Créer les données pour le tableau
      const data: string[][] = [];
      
      // Formater les dates dans un format court
      const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);
        return date.toLocaleDateString('fr-FR', {
          day: '2-digit',
          month: '2-digit'
        });
      };

      // Obtenir l'année à partir de la première période
      const getYear = () => {
        if (periodes && periodes.length > 0) {
          return new Date(periodes[0].date_debut).getFullYear();
        }
        return new Date().getFullYear();
      };
      
      // Ajouter l'en-tête
      const header: string[] = ['Appartement'];
      periodes.forEach(periode => {
        const dateDebut = formatDate(periode.date_debut);
        const dateFin = formatDate(periode.date_fin);
        header.push(`${dateDebut} - ${dateFin}`);
      });
      data.push(header);

      // Ajouter les données
      estivages.forEach(estivage => {
        estivage.places.forEach(place => {
          place.appartements.forEach((appartement, index) => {
            const row: string[] = [`${place.nom} ${index + 1}`];
            
            periodes.forEach(periode => {
              const affectation = getAffectation(appartement.id, periode.id);
              if (affectation) {
                let cellContent = `${affectation.employe.prenom} ${affectation.employe.nom} (${affectation.employe.matricule})`;
                if (affectation.notes) {
                  cellContent += `\n${affectation.notes}`;
                }
                row.push(cellContent);
              } else {
                row.push('-');
              }
            });
            
            data.push(row);
          });
        });
      });

      // Créer le PDF en mode paysage
      const pdf = new jsPDF('l', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margins = {
        top: 15,
        bottom: 15,
        left: 10,
        right: 10
      };

      // Constantes pour la mise en page
      const ROWS_PER_PAGE = 25;
      const rowHeight = 7;
      
      // Fonction pour ajouter l'en-tête de page
      const addPageHeader = () => {
        // Ajouter le logo
        const logoWidth = 25;
        const logoHeight = (logoWidth * 96) / 200;
        pdf.addImage(logo2M, 'PNG', (pageWidth - logoWidth) / 2, margins.top, logoWidth, logoHeight);

        // Ajouter le titre
        pdf.setFontSize(14);
        pdf.setFont('helvetica', 'bold');
        pdf.text('Tableau des Affectations', pageWidth / 2, margins.top + logoHeight + 5, { align: 'center' });

        // Ajouter l'année
        pdf.setFontSize(12);
        pdf.setFont('helvetica', 'normal');
        pdf.text(`Année ${getYear()}`, pageWidth / 2, margins.top + logoHeight + 12, { align: 'center' });

        return margins.top + logoHeight + 17; // Ajusté pour tenir compte de la ligne supplémentaire
      };

      // Configuration du tableau
      const columnsCount = header.length;
      const columnWidth = (pageWidth - margins.left - margins.right) / columnsCount;
      const fontSize = 8;
      pdf.setFontSize(fontSize);

      // Dessiner l'en-tête du tableau
      const drawTableHeader = (y: number) => {
        pdf.setFillColor(240, 240, 240);
        pdf.rect(margins.left, y, pageWidth - margins.left - margins.right, rowHeight, 'F');
        pdf.setFont('helvetica', 'bold');
        
        header.forEach((text, i) => {
          const x = margins.left + (i * columnWidth);
          pdf.rect(x, y, columnWidth, rowHeight, 'S');
          
          // Centrer le texte horizontalement et verticalement
          const textWidth = pdf.getStringUnitWidth(text) * fontSize / pdf.internal.scaleFactor;
          const xOffset = (columnWidth - textWidth) / 2;
          const yOffset = (rowHeight + fontSize * 0.3) / 2;
          
          pdf.text(text, x + xOffset, y + yOffset);
        });
        
        pdf.setFont('helvetica', 'normal');
        return y + rowHeight;
      };

      // Dessiner une ligne du tableau
      const drawTableRow = (row: string[], y: number, isEmpty: boolean = false) => {
        row.forEach((text, i) => {
          const x = margins.left + (i * columnWidth);
          pdf.rect(x, y, columnWidth, rowHeight, 'S');
          if (!isEmpty) {
            const lines = pdf.splitTextToSize(text, columnWidth - 2);
            pdf.text(lines, x + 1, y + 5);
          }
        });
        return y + rowHeight;
      };

      // Calculer le nombre total de pages nécessaires
      const totalRows = data.length - 1;
      const totalPages = Math.ceil(totalRows / (ROWS_PER_PAGE - 1));

      let currentRow = 1;
      
      // Pour chaque page
      for (let page = 0; page < totalPages; page++) {
        if (page > 0) {
          pdf.addPage();
        }

        let startY = addPageHeader();
        let currentY = drawTableHeader(startY);
        let rowsOnThisPage = 1;

        // Dessiner les lignes de données pour cette page
        while (rowsOnThisPage < ROWS_PER_PAGE && currentRow < data.length) {
          currentY = drawTableRow(data[currentRow], currentY);
          currentRow++;
          rowsOnThisPage++;
        }

        // Ajouter des lignes vides si nécessaire pour atteindre 25 lignes
        while (rowsOnThisPage < ROWS_PER_PAGE) {
          const emptyRow = new Array(columnsCount).fill('');
          currentY = drawTableRow(emptyRow, currentY, true);
          rowsOnThisPage++;
        }
      }

      // Sauvegarder le PDF
      pdf.save(`tableau-affectations-${new Date().toISOString().split('T')[0]}.pdf`);
      
      showNotification('success', 'Succès', 'PDF généré avec succès');
    } catch (error) {
      console.error('Erreur lors de la génération du PDF:', error);
      showNotification('error', 'Erreur', 'Erreur lors de la génération du PDF');
    } finally {
      setGeneratingPDF(false);
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 z-999 flex items-center justify-center bg-black bg-opacity-70">
        <div className="relative w-full max-w-5xl max-h-[90vh] overflow-y-auto rounded-lg bg-white p-8 dark:bg-boxdark">
          <div className="flex justify-center items-center h-40">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-999 flex items-center justify-center bg-black bg-opacity-70">
      <div className="relative w-full max-w-5xl max-h-[90vh] overflow-y-auto rounded-lg bg-white p-8 dark:bg-boxdark">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-500 hover:text-primary"
        >
          <svg
            className="fill-current"
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M11.8913 10.0002L19.5043 2.38703C20.1623 1.72903 20.1623 0.67103 19.5043 0.01303C18.8463 -0.64497 17.7883 -0.64497 17.1303 0.01303L9.51731 7.62623L1.90431 0.01303C1.24631 -0.64497 0.188312 -0.64497 -0.469688 0.01303C-1.12769 0.67103 -1.12769 1.72903 -0.469688 2.38703L7.14331 10.0002L-0.469688 17.6132C-1.12769 18.2712 -1.12769 19.3292 -0.469688 19.9872C-0.140688 20.3162 0.304312 20.4812 0.717312 20.4812C1.13031 20.4812 1.57531 20.3162 1.90431 19.9872L9.51731 12.3742L17.1303 19.9872C17.4593 20.3162 17.9043 20.4812 18.3173 20.4812C18.7303 20.4812 19.1753 20.3162 19.5043 19.9872C20.1623 19.3292 20.1623 18.2712 19.5043 17.6132L11.8913 10.0002Z"
              fill=""
            />
          </svg>
        </button>

        <div className="mb-6 pt-4 flex justify-between items-center">
          <h3 className="text-xl font-semibold text-black dark:text-white pr-8">
            Tableau des affectations
          </h3>
          <div className="flex gap-4">
            <button
              onClick={handleAffectationAutomatique}
              disabled={isAffectationAutomatiqueLoading}
              className={`inline-flex items-center justify-center rounded-md bg-primary py-2 px-6 text-center font-medium text-white ${
                isAffectationAutomatiqueLoading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-opacity-90'
              }`}
            >
              {isAffectationAutomatiqueLoading ? (
                <span className="flex items-center">
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Affectation en cours...
                </span>
              ) : (
                'Affectation automatique'
              )}
            </button>
            <button
              onClick={exportToExcel}
              className="inline-flex items-center justify-center rounded-md bg-success py-2 px-6 text-center font-medium text-white hover:bg-opacity-90"
            >
              Exporter en Excel
            </button>
            <button
              onClick={generatePDF}
              disabled={generatingPDF}
              className={`inline-flex items-center justify-center rounded-md bg-danger py-2 px-6 text-center font-medium text-white ${
                generatingPDF ? 'opacity-50 cursor-not-allowed' : 'hover:bg-opacity-90'
              }`}
            >
              {generatingPDF ? (
                <span className="flex items-center">
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Génération PDF...
                </span>
              ) : (
                'Exporter en PDF'
              )}
            </button>
          </div>
        </div>

        <div className="overflow-auto" ref={tableRef} style={{ maxHeight: '600px', maxWidth: '100%' }}>
          <div className="flex justify-center mb-6">
            <img src={logo2M} alt="Logo 2M" className="h-24" />
          </div>

          <h2 className="text-2xl font-bold mb-6 text-center">Tableau des Affectations</h2>
          
          <table className="w-full table-auto border-collapse text-sm">
            <thead>
              <tr className="bg-gray-2 text-center dark:bg-meta-4">
                <th className="py-4 px-4 font-medium text-black dark:text-white border border-stroke">
                  Appartements / Périodes
                </th>
                {periodes.map((periode) => (
                  <th key={periode.id} className="py-4 px-4 font-medium text-black dark:text-white border border-stroke">
                    {new Date(periode.date_debut).toLocaleDateString('fr-FR')} - {new Date(periode.date_fin).toLocaleDateString('fr-FR')}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {estivages.map((estivage) => (
                <React.Fragment key={estivage.id}>
                  {estivage.places.map((place) => (
                    place.appartements.map((appartement, index) => (
                    <tr key={appartement.id}>
                      <td className="border border-stroke py-3 px-4 dark:border-strokedark font-medium">
                          {place.nom} {index + 1}
                      </td>
                      {periodes.map((periode) => {
                        const affectation = getAffectation(appartement.id, periode.id);
                        return (
                          <td key={periode.id} className="border border-stroke py-3 px-4 dark:border-strokedark text-center">
                            {affectation ? (
                              <div>
                                <p className="font-medium">{affectation.employe.prenom} {affectation.employe.nom}</p>
                                {affectation.notes && (
                                  <p className="text-xs italic mt-1">{affectation.notes}</p>
                                )}
                              </div>
                            ) : (
                              <span className="text-gray-400">-</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                    ))
                  ))}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-8 flex justify-end">
          <button
            onClick={onClose}
            className="inline-flex items-center justify-center rounded-md bg-primary py-2 px-6 text-center font-medium text-white hover:bg-opacity-90"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
};

export default AffectationsTable;
