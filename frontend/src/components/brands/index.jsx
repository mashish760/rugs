"use client";

import { useEffect, useState } from "react";
import VerticalProductGrid from "../product/VerticalProductGrid";
import AccordionSection from "../common/AccordionSection";
import { MdSearch, MdClose, MdFilterList, MdTune } from "react-icons/md";
import { useAxios, getFilteredProducts } from "../../apis";
import { CategoryFilters } from "../filters/categoriesFilter";
import { useDispatch, useSelector } from "react-redux";
import { deviceID } from "../../redux_prog/slices/userSlice";
import { setloading } from "../../redux_prog/slices/loaderSlice";
import Pagination from "../product/Pagination";

const Brands = ({ selected_cat }) => {
  const [openSections, setOpenSections] = useState({
    brandFilter: true,
    sortBy: true,
  });
  const [products, setProducts] = useState([]);
  const [sortOption, setSortOption] = useState("");
  const [showFilters, setShowFilters] = useState(true);
  const [cats, setcats] = useState([]);
  const redux_state = useSelector(state => state?.user_details?.user_detail);
  const dispatch = useDispatch();
  // console.log('Selected Cat in Brands comp:', selected_cat);
  const page_size = 12;
  const [c_page, setc_page] = useState(1);
  const [total_size, settotal_size] = useState(0);
  const get_axios = useAxios({ return_obj: true });
  const get_ps = async () => {
    if (selected_cat) {
      dispatch(setloading(true));
      let data = await get_axios.refetch("api/v1/product?brand_id=" + selected_cat + `&page=${c_page}&limit=${page_size}&category_id=${(cats?.length > 0) ? `[` + cats + `]` : ``}&sort=` + sortOption + "&platform_id=" + (redux_state?.token ? '' : deviceID));
      dispatch(setloading(false));
      setProducts(data?.data?.products || []);
      settotal_size(
        Math.ceil((data?.data?.totalRecords || 0) / page_size)
      );
      window?.scroll({
        top: 0,
        left: 0,
        behavior: 'smooth'
      });
    }
  }

  useEffect(() => {
    get_ps();
  }, [selected_cat, sortOption, cats, c_page]);

  useEffect(() => {
    if (selected_cat) {
      setc_page(1);
    }
  }, [selected_cat, cats]);

  const toggleSection = (key) => {
    setOpenSections((prev) => ({ ...prev, [key]: !(prev[key]) }));
  };

  return (
    <section className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100/50">
      <div className="px-4 lg:px-16 py-8 w-full mx-auto">

        {/* Header Section */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-2">
            {/* <div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
                Browse Brands
              </h1>
              <p className="text-gray-600 text-sm md:text-base">
                Discover premium products from top brands
              </p>
            </div> */}

            {/* Mobile Filter Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="md:hidden flex items-center gap-2 px-5 py-2.5 bg-white border-2 border-gray-300 rounded-xl text-gray-700 font-medium hover:border-gray-400 hover:shadow-md transition-all duration-200 active:scale-95 w-fit"
            >
              <MdTune className="text-xl" />
              {showFilters ? "Hide Filters" : "Show Filters"}
            </button>
          </div>

          {/* Results Count */}
          {/* <div className="flex items-center gap-2 text-sm text-gray-600 mt-4">
            <span className="font-semibold text-gray-900">{products.length}</span>
            <span>products found</span>
          </div> */}
        </div>

        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
          {/* Sidebar Filters */}
          <aside
            className={`${showFilters ? "block" : "hidden"
              } w-full lg:w-80 flex-shrink-0`}
          >
            <div className="sticky top-6 space-y-4">
              {/* Filter Card */}
              <div className="bg-white rounded-2xl shadow-lg shadow-gray-200/50 border border-gray-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
                  <div className="flex items-center gap-2">
                    <MdFilterList className="text-xl text-gray-700" />
                    <h2 className="text-lg font-bold text-gray-900">Filters</h2>
                  </div>
                </div>

                <div className="p-6">
                  <CategoryFilters brand_id={selected_cat} brand_page={true} handleApplyFilters={(e) => {
                    console.warn(e);
                    setcats(e);
                  }} />
                </div>
              </div>

              {/* Sort Card */}
              <div className="px-6 bg-white rounded-2xl shadow-lg shadow-gray-200/50 border border-gray-200 overflow-hidden">
                <AccordionSection
                  title="Sort By"
                  isOpen={openSections.sortBy}
                  onToggle={() => toggleSection("sortBy")}
                >
                  <div className=" pb-3">
                    <div className="relative">
                      <select
                        value={sortOption}
                        onChange={(e) => setSortOption(e.target.value)}
                        className="w-full appearance-none bg-gray-50 border-2 border-gray-200 rounded-xl px-4 py-3 pr-10 text-sm text-gray-700 font-medium cursor-pointer transition-all duration-200 hover:border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                      >
                        <option value="">Default Sorting</option>
                        <option value="price_low_to_high">Price: Low to High</option>
                        <option value="price_high_to_low">Price: High to Low</option>
                        <option value="just_lunch">Just Launched</option>
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-600">
                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    </div>
                  </div>
                </AccordionSection>
              </div>

              {/* Active Filters Summary (Optional Enhancement) */}
              {/* {sortOption && (
                <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-blue-900 font-medium">
                      Active Filter
                    </span>
                    <button
                      onClick={() => setSortOption("")}
                      className="text-blue-600 hover:text-blue-800 transition-colors"
                    >
                      <MdClose className="text-lg" />
                    </button>
                  </div>
                  <p className="text-xs text-blue-700 mt-1">
                    {sortOption === "price_low_to_high" && "Price: Low to High"}
                    {sortOption === "price_high_to_low" && "Price: High to Low"}
                    {sortOption === "just_lunch" && "Just Launched"}
             
                  </p>
                </div>
              )} */}
            </div>
          </aside>

          {/* Product Grid Section */}
          <main className="flex-1 min-w-0">
            {(products.length > 0) ? (
              <div className="w-full bg-white">
                {/* <div className="w-full bg-white rounded-2xl shadow-lg shadow-gray-200/50 border border-gray-200 p-6 md:p-8"> */}
                <VerticalProductGrid
                  products={products}
                  customStyle={"lg:grid-cols-3"}
                  // customStyle={"lg:grid-cols-3 xl:grid-cols-3"}
                  useWhileInView={false}
                />

              </div>
            ) : (
              <div className="bg-white rounded-2xl shadow-lg shadow-gray-200/50 border border-gray-200 p-12 text-center">
                <div className="max-w-md mx-auto">
                  <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <MdSearch className="text-4xl text-gray-400" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">
                    No products found
                  </h3>
                  <p className="text-gray-600 text-sm">
                    Try adjusting your filters or check back later for new arrivals
                  </p>
                </div>
              </div>
            )}
            {/* jsfsadfhag */}
            {/* {total_size+'-'+c_page} */}
            <Pagination total_size={total_size} c_page={c_page} setc_page={setc_page} />
          </main>
        </div>
      </div>
    </section>
  );
};

export default Brands;