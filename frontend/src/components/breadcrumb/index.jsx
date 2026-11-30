"use client";
import Link from "next/link";
import { MdKeyboardArrowRight, MdHome } from "react-icons/md";

const Breadcrumb = ({ items }) => {
  return (
    <div className="bg-[#EBEBEB] border-b border-gray-200">
    {/* <div className="bg-gradient-to-r from-gray-50 via-white to-gray-50 border-b border-gray-200"> */}
      
      <div className="w-full mx-auto px-4 md:px-16 py-4">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
          {/* Left side - Current Page Title */}
          <div className="flex items-center gap-2">
            <div className="hidden sm:block w-1 h-6 bg-gradient-to-b from-blue-500 to-blue-600 rounded-full"></div>
            <h1 className="text-lg md:text-xl font-bold text-gray-900">
              {items[items.length - 1].label}
            </h1>
          </div>

          {/* Right side - Breadcrumb Navigation */}
          <nav 
            className="flex items-center gap-1 text-xs md:text-sm overflow-x-auto no-scrollbar pb-1 sm:pb-0"
            aria-label="Breadcrumb"
          >
            {/* Home Link */}
            <Link 
              href="/"
              prefetch={false}
              className="flex items-center justify-center min-w-[32px] h-8 px-2 rounded-lg hover:bg-gray-100 transition-all duration-200 group"
              aria-label="Home"
            >
              <MdHome className="w-4 h-4 text-gray-600 group-hover:text-blue-600 transition-colors" />
            </Link>

            {/* Breadcrumb Items */}
            {items.map((item, index) => {
              const isLast = index === items.length - 1;
              
              return (
                <div key={index} className="flex items-center gap-1 flex-shrink-0">
                  {/* Separator */}
                  <MdKeyboardArrowRight className="w-4 h-4 text-gray-400 flex-shrink-0" />
                  
                  {/* Breadcrumb Link/Text */}
                  {item.href && !isLast ? (
                    <Link 
                      href={item.href}
                      prefetch={false}
                      className="px-2 py-1 rounded-lg hover:bg-gray-100 text-gray-600 hover:text-blue-600 font-medium transition-all duration-200 whitespace-nowrap"
                    >
                      {item.label}
                    </Link>
                  ) : (
                    <span 
                      className={`px-2 py-1 rounded-lg whitespace-nowrap ${
                        isLast 
                          ? 'bg-blue-50 text-blue-700 font-semibold border border-blue-200' 
                          : 'text-gray-600 font-medium'
                      }`}
                      aria-current={isLast ? "page" : undefined}
                    >
                      {item.label}
                    </span>
                  )}
                </div>
              );
            })}
          </nav>
        </div>

        {/* Optional: Item Count or Additional Info */}
        {items.length > 3 && (
          <div className="mt-2 pt-2 border-t border-gray-100">
            <p className="text-xs text-gray-500">
              Navigation depth: {items.length} {items.length === 1 ? 'level' : 'levels'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Breadcrumb;
