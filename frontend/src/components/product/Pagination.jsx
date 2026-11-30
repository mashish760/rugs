import React from 'react'

const Pagination = ({ c_page, total_size, setc_page }) => {

    const getPageNumbers = () => {
        const delta = 2;
        const pages = [];

        for (
            let i = Math.max(1, c_page - delta);
            i <= Math.min(total_size, c_page + delta);
            i++
        ) {
            pages.push(i);
        }

        return pages;
    };

    return (total_size > 1) ? (
        <div className="flex justify-center gap-2 pt-6 flex-wrap">
            {c_page > 3 && (
                <button
                    onClick={() => setc_page(1)}
                    className="px-3 py-1 bg-gray-200 rounded cursor-pointer"
                >
                    1
                </button>
            )}

            {(c_page > 4) && <span className="px-2">...</span>}

            {getPageNumbers().map((page) => (
                <button
                    key={page}
                    onClick={() => setc_page(page)}
                    className={`px-3 py-1 rounded text-sm cursor-pointer font-medium ${c_page === page
                        ? "bg-[#ec4429] text-white"
                        : "bg-gray-200 hover:bg-gray-300"
                        }`}
                >
                    {page}
                </button>
            ))}

            {c_page < (total_size - 3) && <span className="px-2">...</span>}

            {c_page < (total_size - 2) && (
                <button
                    onClick={() => setc_page(total_size)}
                    className="px-3 py-1 bg-gray-200 cursor-pointer rounded"
                >
                    {total_size}
                </button>
            )}
        </div>
    ) : <></>
}

export default Pagination