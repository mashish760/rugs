"use client";

import { useState, useEffect } from "react";
import VerticalProductGrid from "../product/VerticalProductGrid";
import AccordionSection from "../common/AccordionSection";
import { useAxios } from "../../apis/index";
import { BrandFilters } from "../filters/brandFilters";
import { CategoryFilters } from "../filters/categoriesFilter";
import { useDispatch, useSelector } from "react-redux";
import { deviceID } from "../../redux_prog/slices/userSlice";
import { setloading } from "../../redux_prog/slices/loaderSlice";
import Pagination from "./Pagination";
import Not_Found from "../../utilities/Not_Found";
import { useSearchParams } from "next/navigation";

const Products = () => {

  const search_params = useSearchParams();
  // console.warn();
  const search_text = search_params?.get('search');


  const [openSections, setOpenSections] = useState({
    priceRange: true,
    sortBy: true,
  });

  const get_axios = useAxios({ return_obj: true });
  const dispatch = useDispatch();



  const redux_state = useSelector(
    (state) => state?.user_details?.user_detail
  );

  const page_size = 12;

  const [products, setProducts] = useState([]);
  const [priceRange, setPriceRange] = useState([0, 10000]);
  const [sortOption, setSortOption] = useState("id");
  const [selected_cats, setselected_cats] = useState([]);
  const [selected_brands, setselected_brands] = useState([]);
  const [showFilters, setShowFilters] = useState(true);

  const [c_page, setc_page] = useState(1);
  const [total_size, settotal_size] = useState(0);

  /* ---------------- FETCH PRODUCTS ---------------- */
  async function get_products() {
    dispatch(setloading(true));

    const response = await get_axios.refetch(
      `api/v1/product?search=${search_text || ''}&page=${c_page}&limit=${page_size}&category_id=${(selected_cats?.length > 0) ? `[${selected_cats || ''}]` : ''}&brand_id=${(selected_brands?.length > 0) ? `[${selected_brands || ''}]` : ''}&sort=${sortOption}&price_range=${priceRange}&platform_id=${redux_state?.user?.id || deviceID
      }`
    );


    setProducts(response?.data?.products || []);
    settotal_size(
      Math.ceil((response?.data?.totalRecords || 0) / page_size)
    );
    dispatch(setloading(false));
    window?.scroll({
        top: 0,
        left: 0,
        behavior: 'smooth'
      });
  }

  /* ---------------- EFFECTS ---------------- */
  useEffect(() => {
    get_products();
  }, [priceRange, sortOption, selected_cats, selected_brands, c_page, search_text]);

  useEffect(() => {
    setc_page(1);
  }, [selected_brands, selected_cats]);


  // Reset page on filter change
  // useEffect(() => {
  //   setc_page(1);
  // }, [priceRange, sortOption, selected_cats, selected_brands]);

  /* ---------------- HELPERS ---------------- */
  const toggleSection = (key) =>
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));



  /* ---------------- RENDER ---------------- */
  return (
    <section className="px-4 lg:px-16 py-8 w-full mx-auto">
      {/* <section className="w-full px-4 py-4"> */}
      {/* Mobile Header */}
      <div className="md:hidden flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">Products</h2>
        <button
          className="text-sm px-3 py-1 border rounded text-gray-700"
          onClick={() => setShowFilters(!showFilters)}
        >
          {showFilters ? "Hide Filters" : "Show Filters"}
        </button>
      </div>

      <div className="flex w-full flex-col md:flex-row gap-6">
        {/* ---------------- FILTERS ---------------- */}
        <aside
          className={`w-full md:w-1/4 lg:w-1/5 border border-gray-300 p-4 bg-white rounded shadow ${showFilters ? "block" : "hidden"
            }`}
        >
          <BrandFilters handleApplyFilters={setselected_brands} />
          <CategoryFilters handleApplyFilters={setselected_cats} />

          {/* <AccordionSection
            title="Price Range"
            isOpen={openSections.priceRange}
            onToggle={() => toggleSection("priceRange")}
          >
            <div className="flex gap-2 mb-2">
              <input
                className="border rounded w-1/2 px-2 text-xs"
                type="number"
                value={priceRange[0]}
                onChange={(e) =>
                  setPriceRange([+e.target.value, priceRange[1]])
                }
              />
              <input
                className="border rounded w-1/2 px-2 text-xs"
                type="number"
                value={priceRange[1]}
                onChange={(e) =>
                  setPriceRange([priceRange[0], +e.target.value])
                }
              />
            </div>
          </AccordionSection> */}

          <AccordionSection
            title="Sort By"
            isOpen={openSections.sortBy}
            onToggle={() => toggleSection("sortBy")}
          >
            <select
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value)}
              className="w-full border px-2 py-1 text-xs rounded"
            >
              <option value="">Select</option>
              <option value="price_low_to_high">Price: Low to High</option>
              <option value="price_high_to_low">Price: High to Low</option>
              <option value="just_lunch">Just Launched</option>
            </select>
          </AccordionSection>
        </aside>

        {/* ---------------- PRODUCTS ---------------- */}
        {(products?.length > 0) ? (
          <div className="flex-1">
            <VerticalProductGrid
              products={products}
              customStyle="sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 [@media(min-width:1440px)]:grid-cols-4"
              useWhileInView={false}
            />

            {/* ---------------- PAGINATION ---------------- */}
            <Pagination total_size={total_size} c_page={c_page} setc_page={setc_page} />
          </div>
        )
          :
          <div style={{ flex: 1, maxHeight: "250px" }} className="w-full flex justify-center">
            <Not_Found heading={'No products found'} />
          </div>
        }
      </div>
    </section>
  );
};

export default Products;
