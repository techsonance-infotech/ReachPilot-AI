import React, { useEffect, useState } from "react";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number, searchInput?: string) => void;
  pageSize: number;
  totalRecords: number;
}

const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
  pageSize,
  totalRecords,
}) => {
  const [inputValue, setInputValue] = useState<number | string>(currentPage);

  useEffect(() => {
    setInputValue(currentPage);
  }, [currentPage]);

  const handlePrevious = () => {
    if (currentPage > 1) {
      const newPage = currentPage - 1;
      onPageChange(newPage);
      setInputValue(newPage);
    }
  };

  const handleNext = () => {
    if (currentPage < totalPages) {
      const newPage = currentPage + 1;
      onPageChange(newPage);
      setInputValue(newPage);
    }
  };

  const startRecord = (currentPage - 1) * pageSize + 1;
  const endRecord = Math.min(currentPage * pageSize, totalRecords);

  return (
    <div className="mt-4 flex w-full items-center justify-between rounded-lg bg-zinc-900 px-4 py-3 shadow-inner">
      <button
        onClick={handlePrevious}
        className="flex items-center gap-1 rounded-md px-4 py-2 text-sm text-zinc-400 transition hover:bg-zinc-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
        disabled={currentPage === 1}>
        ← Previous
      </button>

      <div className="flex flex-col items-center text-center">
        <span className="text-sm text-white">
          Page{" "}
          <span className="inline-block rounded-md bg-zinc-800 px-3 py-1">
            {inputValue}
          </span>{" "}
          of {isNaN(totalPages) ? 1 : totalPages}
        </span>

        <span className="mt-1 text-xs text-zinc-400">
          {totalRecords === 0
            ? "0 of 0"
            : `${startRecord}–${endRecord} of ${totalRecords} results`}
        </span>
      </div>

      <button
        onClick={handleNext}
        className="flex items-center gap-1 rounded-md px-4 py-2 text-sm text-zinc-400 transition hover:bg-zinc-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
        disabled={currentPage === totalPages}>
        Next →
      </button>
    </div>
  );
};

export default Pagination;
