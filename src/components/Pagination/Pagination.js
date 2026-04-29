import React from 'react';
import { Button } from 'antd'; // Replace with your Button component

const Pagination = ({ currentPage, totalPages, setCurrentPage }) => {
  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 3; // Number of pages to show at the start and end

    // Add the first few pages
    for (let i = 1; i <= Math.min(maxVisible, totalPages); i++) {
      pages.push(i);
    }

    // Add ellipsis if necessary
    if (currentPage > maxVisible + 1) {
      pages.push('...');
    }

    // Add the middle page (current page and surrounding pages)
    const start = Math.max(maxVisible + 1, currentPage - 1);
    const end = Math.min(totalPages - maxVisible, currentPage + 1);
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    // Add ellipsis if necessary
    if (currentPage < totalPages - maxVisible - 1) {
      pages.push('...');
    }

    // Add the last few pages
    for (let i = Math.max(totalPages - maxVisible + 1, maxVisible + 1); i <= totalPages; i++) {
      if (i > 0) pages.push(i);
    }

    return pages;
  };

  const pageNumbers = getPageNumbers();

  return (
    <div className="pagination-controls" style={{ marginTop: '20px' }}>
      <Button
        onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
        disabled={currentPage === 1}
        style={{ marginRight: '10px' }}
      >
        Previous
      </Button>

      {pageNumbers.map((number, index) =>
        number === '...' ? (
          <span key={`ellipsis-${index}`} style={{ margin: '0 5px' }}>
            ...
          </span>
        ) : (
          <Button
            key={number}
            onClick={() => setCurrentPage(number)}
            type={number === currentPage ? 'primary' : 'default'}
            style={{ marginRight: '10px' }}
          >
            {number}
          </Button>
        )
      )}

      <Button
        onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
        disabled={currentPage === totalPages}
      >
        Next
      </Button>
    </div>
  );
};

export default Pagination;
