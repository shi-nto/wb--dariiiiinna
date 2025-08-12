import React from 'react';

interface PaginationProps {
  pageCount: number;
  currentPage: number;
  onPageChange: (event: { selected: number }) => void;
}

const Pagination: React.FC<PaginationProps> = ({ pageCount, currentPage, onPageChange }) => {
  // Si une seule page, ne pas afficher la pagination
  if (pageCount <= 1) {
    return null;
  }

  // Générer les numéros de page
  const renderPageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;
    let startPage = Math.max(0, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(pageCount - 1, startPage + maxVisiblePages - 1);

    // Ajuster si on est proche de la fin
    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(0, endPage - maxVisiblePages + 1);
    }

    // Ajouter le premier numéro de page si nécessaire
    if (startPage > 0) {
      pages.push(
        <button
          key="first"
          onClick={() => onPageChange({ selected: 0 })}
          className="inline-flex h-9 min-w-[36px] items-center justify-center rounded-md border border-stroke bg-white px-4 text-base text-black hover:border-primary hover:bg-primary hover:text-white dark:border-strokedark dark:bg-meta-4 dark:text-white dark:hover:border-primary dark:hover:bg-primary"
        >
          1
        </button>
      );

      // Ajouter des points de suspension si nécessaire
      if (startPage > 1) {
        pages.push(
          <span key="ellipsis1" className="px-2">
            ...
          </span>
        );
      }
    }

    // Ajouter les numéros de page
    for (let i = startPage; i <= endPage; i++) {
      pages.push(
        <button
          key={i}
          onClick={() => onPageChange({ selected: i })}
          className={`inline-flex h-9 min-w-[36px] items-center justify-center rounded-md border ${
            i === currentPage
              ? 'border-primary bg-primary text-white'
              : 'border-stroke bg-white text-black hover:border-primary hover:bg-primary hover:text-white dark:border-strokedark dark:bg-meta-4 dark:text-white dark:hover:border-primary dark:hover:bg-primary'
          } px-4 text-base`}
        >
          {i + 1}
        </button>
      );
    }

    // Ajouter des points de suspension si nécessaire
    if (endPage < pageCount - 2) {
      pages.push(
        <span key="ellipsis2" className="px-2">
          ...
        </span>
      );
    }

    // Ajouter le dernier numéro de page si nécessaire
    if (endPage < pageCount - 1) {
      pages.push(
        <button
          key="last"
          onClick={() => onPageChange({ selected: pageCount - 1 })}
          className="inline-flex h-9 min-w-[36px] items-center justify-center rounded-md border border-stroke bg-white px-4 text-base text-black hover:border-primary hover:bg-primary hover:text-white dark:border-strokedark dark:bg-meta-4 dark:text-white dark:hover:border-primary dark:hover:bg-primary"
        >
          {pageCount}
        </button>
      );
    }

    return pages;
  };

  return (
    <div className="flex justify-center mt-7">
      <div className="flex items-center gap-3">
        {/* Bouton Précédent */}
        <button
          onClick={() => onPageChange({ selected: Math.max(0, currentPage - 1) })}
          disabled={currentPage === 0}
          className={`flex h-9 items-center justify-center rounded-md border border-stroke px-4 text-base ${
            currentPage === 0
              ? 'cursor-not-allowed opacity-50'
              : 'hover:border-primary hover:bg-primary hover:text-white dark:border-strokedark dark:hover:border-primary dark:hover:bg-primary'
          } bg-white text-black dark:border-strokedark dark:bg-meta-4 dark:text-white`}
        >
          &lt;
        </button>

        {/* Numéros de page */}
        <div className="flex items-center gap-1">{renderPageNumbers()}</div>

        {/* Bouton Suivant */}
        <button
          onClick={() => onPageChange({ selected: Math.min(pageCount - 1, currentPage + 1) })}
          disabled={currentPage === pageCount - 1}
          className={`flex h-9 items-center justify-center rounded-md border border-stroke px-4 text-base ${
            currentPage === pageCount - 1
              ? 'cursor-not-allowed opacity-50'
              : 'hover:border-primary hover:bg-primary hover:text-white dark:border-strokedark dark:hover:border-primary dark:hover:bg-primary'
          } bg-white text-black dark:border-strokedark dark:bg-meta-4 dark:text-white`}
        >
          &gt;
        </button>
      </div>
    </div>
  );
};

export default Pagination;
