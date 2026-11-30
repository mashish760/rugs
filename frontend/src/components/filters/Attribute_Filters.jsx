import { useState, useEffect } from "react";
import { useAxios, getFilteredProducts } from "../../apis/index";
import AccordionSection from "../common/AccordionSection";
import { MdSearch, MdClose } from "react-icons/md";

const AttributesFilters = ({ handleApplyFilters, filteredFilters, label }) => {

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
    const [display_brands, setdisplay_brands] = useState([]);
    const [brandSearch, setBrandSearch] = useState("");
    const { data, loading, error } = useAxios({ return_obj: true });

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
        // if (selectedBrands?.length > 0) {
        handleApplyFilters(selectedBrands);
        // }
    }, [selectedBrands]);

    useEffect(() => {
        // filter brands based on search input
        const allBrands = filteredFilters || [];
        const filtered = brandSearch
            ? allBrands.filter((b) =>
                b.name.toLowerCase().includes(brandSearch.toLowerCase())
            )
            : allBrands;
        setdisplay_brands(filtered);
    }, [filteredFilters, brandSearch]);


    if (loading || error) return <div></div>;

    return (
        <>
            <AccordionSection
                title={label}
                className="bg-[red]"
                isOpen={openSections.brandFilter}
                onToggle={() => toggleSection("brandFilter")}
            >
                <div className="relative mb-3">
                    <input
                        type="text"
                        placeholder="Search.."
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
                    {display_brands?.length > 0 ?
                        (
                            display_brands?.map((brand) => (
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
                        ) :
                        <></>}
                </ul>

            </AccordionSection >


            {/* {
                filteredFilters.length > 0 && (
                    <button
                        className="mt-2 px-3 py-1 bg-[var(--base-color)] text-white rounded text-sm"
                        onClick={() => handleApplyFilters(selectedBrands)}
                    >
                        Apply Filters
                    </button>
                )
            } */}
        </>
    );
};

export default AttributesFilters;
