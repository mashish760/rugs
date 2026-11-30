"use client";

import { useState, useEffect } from "react";
import VerticalProductGrid from "../product/VerticalProductGrid";
import AccordionSection from "../common/AccordionSection";
import { MdSearch, MdClose } from "react-icons/md";
import { useAxios, getFilteredProducts } from "../../apis/index";
import { BrandFilters } from '../filters/brandFilters'
import { useDispatch, useSelector } from "react-redux";
import { deviceID } from "../../redux_prog/slices/userSlice";
import { setloading } from "../../redux_prog/slices/loaderSlice";
import AttributesFilters from "../../components/filters/Attribute_Filters";
import Pagination from "../product/Pagination";



const Categories = ({ selected_cat }) => {
  const get_axios = useAxios({ return_obj: true });
  const redux_state = useSelector(state => state?.user_details?.user_detail);
  const dispatch = useDispatch();
  const [filter_array, setfilter_array] = useState([]);
  const [selectedFilters, setSelectedFilters] = useState([]);
  const [selected_brands, setselected_brands] = useState([]);
  const page_size = 12;
  const [c_page, setc_page] = useState(1);
  const [total_size, settotal_size] = useState(0);
  const [sortOption, setSortOption] = useState("");

  async function handleApplyFilters(selectedBrands) {
    dispatch(setloading(true));
    setselected_brands(selectedBrands);
    const response = await get_axios.refetch(`api/v1/product?search&sort=` + sortOption + `&page=${c_page}&limit=${page_size}&category_id=${selected_cat}&brand_id=${(selectedBrands?.length > 0) ? `[${selectedBrands}]` : ''}` + "&platform_id=" + (redux_state?.user?.id || deviceID) + "&attribute_value_ids=" + ((selectedFilters?.length > 0) ? `[${selectedFilters}]` : ''));
    dispatch(setloading(false));
    setProducts(response?.data?.products || []);
    settotal_size(
      Math.ceil((response?.data?.totalRecords || 0) / page_size)
    );
    window?.scroll({
        top: 0,
        left: 0,
        behavior: 'smooth'
      });
  };

  async function handleAttributeFilters(attributes) {
    dispatch(setloading(true));
    const response = await get_axios.refetch(`api/v1/product?search&category_id=${selected_cat}&brand_id=${(selected_brands?.length > 0) ? `[${selected_brands}]` : ''}` + "&platform_id=" + (redux_state?.user?.id || deviceID) + "&attribute_value_ids=" + ((attributes?.length > 0) ? `[${attributes}]` : ''));
    dispatch(setloading(false));
    setProducts(response?.data?.products || []);
  };

  const get_filters = () => {
    get_axios.refetch('api/v1/filter-attribute?catgeory_id=' + selected_cat).then((res) => {
      if (res.status) {
        setfilter_array(res.data?.attributes);
      }
    }).catch((res) => {
    });
  };

  const [products, setProducts] = useState([]);

  useEffect(() => {
    if (selected_cat) {
      handleApplyFilters('');
      get_filters();
      setc_page(1);
    }
  }, [selected_cat, selected_brands]);


  useEffect(() => {
    handleApplyFilters(selected_brands);
  }, [selected_brands, c_page,sortOption]);

  const [openSections, setOpenSections] = useState(0);

  const [brandSearch, setBrandSearch] = useState("");
  const [showFilters, setShowFilters] = useState(true);

  const toggleSection = (key) =>
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));

  const toggleFilters = (item) => {
    setSelectedFilters((prev) =>
      prev.includes(item) ? prev.filter((b) => b !== item) : [...prev, item]
    );
  };

  // Reset page on filter change
  useEffect(() => {
    setc_page(1);
  }, [sortOption, selected_brands]);

  return (
    <section className="px-4 lg:px-14 md:px-14 py-6">
      {/* Mobile toggle filter button */}
      <div className="md:hidden flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">Brands</h2>
        <button
          className="text-sm px-3 py-1 border rounded text-gray-700 border-gray-400 cursor-pointer"
          onClick={() => setShowFilters(!showFilters)}
        >
          {showFilters ? "Hide Filters" : "Show Filters"}
        </button>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        <aside
          className={`w-full md:w-1/4 lg:w-1/5 border  text-sm  border-gray-300  min-h-0 h-fit p-4 bg-white rounded shadow shadow-gray-400 ${showFilters ? "block" : "hidden"} `}
        >
          <BrandFilters cat_id={selected_cat} handleApplyFilters={handleApplyFilters} />
          {
            (filter_array?.length > 0) ?
              filter_array?.map((el, ind) => {
                return <AttributesFilters key={ind} label={el?.name} filteredFilters={el?.attribute_values}
                  handleApplyFilters={(elem) => {
                    const mergedArray = [...new Set([...selectedFilters, ...elem])];
                    const a_values = el?.attribute_values?.filter((li) => {
                      return (elem.includes(li.id) == false);
                    })?.map((li) => {
                      return li?.id;
                    });
                    const filteredArray = mergedArray.filter(item => !(a_values.includes(item)));
                    setSelectedFilters(filteredArray);
                    handleAttributeFilters(filteredArray);
                  }}
                />
              })
              :
              ''
          }
          <div className="bg-white mt-3 rounded-2xl shadow-lg shadow-gray-200/50 border border-gray-200 overflow-hidden">
                {/* <AccordionSection
                  title="Sort By"
                  isOpen={openSections.sortBy}
                  onToggle={() => toggleSection("sortBy")}
                > */}
                  <div className="w-full">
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
                {/* </AccordionSection> */}
              </div>
        </aside>

        <div className="w-full">
          <VerticalProductGrid
            products={products}
            customStyle={"lg:grid-cols-3"}
            useWhileInView={false}
          />
          <Pagination total_size={total_size} c_page={c_page} setc_page={setc_page} />
        </div>
      </div>
    </section>
  );
};

export default Categories;

