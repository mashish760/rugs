"use client";

const Pagination = ({
  currentPage = 1,
  totalPages = 1,
  perPage = 10,
  totalItems = 0,
  onPageChange = () => {},
  onPerPageChange = () => {},
}) => {
  const getPageNumbers = () => {
    const pages = [];

    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      if (currentPage <= 3) {
        pages.push(1, 2, 3, 4, "...", totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(
          1,
          "...",
          totalPages - 3,
          totalPages - 2,
          totalPages - 1,
          totalPages
        );
      } else {
        pages.push(
          1,
          "...",
          currentPage - 1,
          currentPage,
          currentPage + 1,
          "...",
          totalPages
        );
      }
    }

    return pages;
  };

  const pages = getPageNumbers();

  const start = (currentPage - 1) * perPage + 1;
  const end = Math.min(currentPage * perPage, totalItems);

  return (totalItems>0)? (
    <div className="flex flex-col gap-4 mt-6 sm:flex-row sm:justify-between sm:items-center">
      {/* Left: Summary */}
      <div className="text-sm text-gray-600 text-center sm:text-left">
        Showing <span className="font-medium">{start}</span>–
        <span className="font-medium">{end}</span> of{" "}
        <span className="font-medium">{totalItems}</span> orders
      </div>

      {/* Right: Per page + pagination */}
      <div className="flex flex-col gap-2 items-center sm:flex-row sm:gap-4 sm:items-center w-full sm:w-auto">
        {/* Per page */}
        <div className="flex items-center gap-2">
          <label htmlFor="perPage" className="text-sm text-gray-600">
            Per page:
          </label>
          <select
            id="perPage"
            value={perPage}
            onChange={(e) => onPerPageChange(Number(e.target.value))}
            className="border border-gray-300 rounded px-2 py-1 text-sm cursor-pointer"
          >
            <option className="cursor-pointer" value={5}>
              5
            </option>
            <option className="cursor-pointer" value={10}>
              10
            </option>
            <option className="cursor-pointer" value={20}>
              20
            </option>
          </select>
        </div>

        {/* Page buttons */}
        <div className="flex flex-wrap items-center gap-1 justify-center sm:justify-start">
          <button
            className="w-8 h-8 flex items-center cursor-pointer justify-center rounded text-gray-600 hover:bg-gray-100 disabled:opacity-50"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
          >
            &#x276E;
          </button>

          {pages.map((p, index) =>
            p === "..." ? (
              <span
                key={index}
                className="w-8 h-8 flex items-center justify-center text-gray-500"
              >
                ...
              </span>
            ) : (
              <button
                key={index}
                onClick={() => onPageChange(p)}
                className={`w-8 h-8 flex items-center justify-center rounded cursor-pointer ${
                  currentPage === p
                    ? "bg-[var(--base-color)] cursor-pointer text-white font-semibold"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                {p}
              </button>
            )
          )}

          <button
            className="w-8 h-8 flex items-center cursor-pointer justify-center rounded text-gray-600 hover:bg-gray-100 disabled:opacity-50"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            &#x276F;
          </button>
        </div>
      </div>
    </div>
  ):<></>;
};

export default Pagination;
