import { useState } from 'react';

/**
 * Hook personnalisé pour gérer la pagination
 * @param items Tableau complet des éléments à paginer
 * @param itemsPerPage Nombre d'éléments par page
 * @param initialPage Page initiale (0-indexed)
 * @returns Objet contenant les éléments de la page courante et les fonctions de pagination
 */
const usePagination = <T>(
  items: T[],
  itemsPerPage: number = 5,
  initialPage: number = 0
) => {
  const [currentPage, setCurrentPage] = useState<number>(initialPage);
  const [perPage, setPerPage] = useState<number>(itemsPerPage);

  // Calculer le nombre total de pages
  const pageCount = Math.ceil(items.length / perPage);

  // Calculer l'offset et les éléments de la page courante
  const offset = currentPage * perPage;
  const currentItems = items.slice(offset, offset + perPage);

  // Gérer le changement de page
  const handlePageClick = (event: { selected: number }) => {
    setCurrentPage(event.selected);
  };

  // Changer le nombre d'éléments par page
  const setItemsPerPage = (newPerPage: number) => {
    setPerPage(newPerPage);
    setCurrentPage(0); // Réinitialiser à la première page
  };

  return {
    currentPage,
    pageCount,
    currentItems,
    handlePageClick,
    setItemsPerPage,
  };
};

export default usePagination;
