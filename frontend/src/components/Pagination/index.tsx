import React from 'react';
import ReactPaginate from 'react-paginate';

interface PaginationComponentProps {
  pageCount: number;
  currentPage: number;
  onPageChange: (selectedItem: { selected: number }) => void;
}

/**
 * Composant de pagination réutilisable
 */
const PaginationComponent: React.FC<PaginationComponentProps> = ({
  pageCount,
  currentPage,
  onPageChange
}) => {
  if (pageCount <= 1) {
    return null;
  }

  return (
    <div className="flex justify-center mt-6">
      <ReactPaginate
        previousLabel={
          <svg width="8" height="12" viewBox="0 0 8 12" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M7.29 1.71C7.68 1.32 7.68 0.69 7.29 0.3C6.9 -0.09 6.27 -0.09 5.88 0.3L0.29 5.88C-0.1 6.27 -0.1 6.9 0.29 7.29L5.88 12.88C6.27 13.27 6.9 13.27 7.29 12.88C7.68 12.49 7.68 11.86 7.29 11.47L2.41 6.59L7.29 1.71Z" fill="currentColor"/>
          </svg>
        }
        nextLabel={
          <svg width="8" height="12" viewBox="0 0 8 12" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0.71 1.71C0.32 1.32 0.32 0.69 0.71 0.3C1.1 -0.09 1.73 -0.09 2.12 0.3L7.71 5.88C8.1 6.27 8.1 6.9 7.71 7.29L2.12 12.88C1.73 13.27 1.1 13.27 0.71 12.88C0.32 12.49 0.32 11.86 0.71 11.47L5.59 6.59L0.71 1.71Z" fill="currentColor"/>
          </svg>
        }
        breakLabel="..."
        pageCount={pageCount}
        forcePage={currentPage}
        marginPagesDisplayed={1}
        pageRangeDisplayed={3}
        onPageChange={onPageChange}
        containerClassName="flex items-center gap-1"
        pageClassName="w-10 h-10 flex items-center justify-center rounded-md border border-stroke dark:border-strokedark hover:border-primary hover:bg-primary hover:text-white dark:hover:border-primary"
        pageLinkClassName="w-full h-full flex items-center justify-center"
        previousClassName="w-10 h-10 flex items-center justify-center rounded-md border border-stroke dark:border-strokedark hover:border-primary hover:bg-primary hover:text-white dark:hover:border-primary"
        previousLinkClassName="w-full h-full flex items-center justify-center"
        nextClassName="w-10 h-10 flex items-center justify-center rounded-md border border-stroke dark:border-strokedark hover:border-primary hover:bg-primary hover:text-white dark:hover:border-primary"
        nextLinkClassName="w-full h-full flex items-center justify-center"
        breakClassName="w-10 h-10 flex items-center justify-center rounded-md border border-stroke dark:border-strokedark"
        breakLinkClassName="w-full h-full flex items-center justify-center"
        activeClassName="!bg-primary text-white border-primary"
      />
    </div>
  );
};

export default PaginationComponent;
