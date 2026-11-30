import { useState, useEffect } from "react";
import { useAxios, getFilteredProducts } from "../../apis/index";
import AccordionSection from "../common/AccordionSection";
import { MdSearch, MdClose } from "react-icons/md";

export const CategoryFilters = ({ handleApplyFilters, brand_id, brand_page }) => {

  const [openSections, setOpenSections] = useState({
    filterBy: true,
    sellerName: false,
    sellerLocation: false,
    priceRange: true,
    sortBy: true,
    brandFilter: true
  });
  const get_axios = useAxios({ return_obj: true });

  const [selectedBrands, setSelectedBrands] = useState([]);
  const [brandSearch, setBrandSearch] = useState("");
  const { data, loading, error } = useAxios({ return_obj: true });
  const [filteredBrandFilters, setFilteredBrandFilters] = useState([]);

  useEffect(() => {
    const get_ps = async () => {
      let data = await get_axios.refetch("api/v1/category?page=1&limit=1000" + (brand_id ? '&filterByBrandId=' + brand_id : ''));
      const allBrands = data?.data?.categories || [];

      const filtered = brandSearch
        ? allBrands.filter((b) =>
          b.name.toLowerCase().includes(brandSearch.toLowerCase())
        )
        : allBrands;
      setFilteredBrandFilters(filtered);
    };
    if (brand_page ? brand_id : true) {
      get_ps();
    }
  }, [brandSearch, brand_id, brand_page]);

  const toggleSection = (key) =>
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));

  const toggleBrand = (brandId) => {
    setSelectedBrands((prev) =>
      prev.includes(brandId)
        ? prev.filter((id) => id !== brandId)
        : [...prev, brandId]
    );
  };

  useEffect(() => {
    handleApplyFilters(selectedBrands);
  }, [selectedBrands])



  if (loading || error) return <div></div>;

  return (
    <>
      <AccordionSection
        title="Categories"
        isOpen={openSections.brandFilter}
        onToggle={() => toggleSection("brandFilter")}
      >
        <div className="relative mb-3">
          <input
            type="text"
            placeholder="Search Categories"
            value={brandSearch}
            onChange={(e) => setBrandSearch(e.target.value)}
            className="w-full border border-gray-300 pr-8 pl-2 py-1 text-xs rounded outline-none focus:border-[var(--base-color)]"
          />
          {brandSearch ? (
            <MdClose
              className="absolute top-1/2 right-2 -translate-y-1/2 text-gray-500 text-lg cursor-pointer"
              onClick={() => setBrandSearch("")}
            />
          ) : (
            <MdSearch className="absolute top-1/2 right-2 -translate-y-1/2 text-gray-400 text-lg" />
          )}
        </div>
        <ul className="max-h-[calc(5*2.25rem)] overflow-y-auto space-y-1">
          {filteredBrandFilters.length > 0 ? (
            filteredBrandFilters?.sort((a, b) => {
              return a?.name?.localeCompare(b?.name, undefined, { sensitivity: 'base' });
            })?.map((brand) => (
              <li key={brand.id}>
                <label className="flex items-center gap-2 cursor-pointer text-sm">
                  <input
                    type="checkbox"
                    className="accent-[var(--base-color)] cursor-pointer"
                    checked={selectedBrands.includes(brand.id)}
                    onChange={() => toggleBrand(brand.id)}
                  />
                  <span>{brand.name}</span>
                </label>
              </li>
            ))
          ) : (
            <li className="text-xs text-gray-500">No brands found.</li>
          )}
        </ul>
      </AccordionSection>



      {/* {filteredBrandFilters.length > 0 && (
        <button
          className="mt-2 px-3 py-1 bg-[var(--base-color)] text-white rounded text-sm"
          onClick={() => handleApplyFilters(selectedBrands)}
        >
          Apply Filters
        </button>
      )} */}
    </>
  );
};
