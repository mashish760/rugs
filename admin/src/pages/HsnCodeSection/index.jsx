import React, { useState, useRef, useEffect } from "react";
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import { useSetter } from "../../hooks/setter";
import { hsnCodeListAPI } from "../../constant/url";

export default function CategorySection({ onHsnCodeChange, selectedCategories = [] }) {
    const [cateData, setCateData] = useState([]);
    const [attributes, setAttributes] = useState([{ name: "", values: [], showSuggestions: false }]);
    const dropdownRef = useRef(null);
    const { callSetter } = useSetter();
    const [categoryOptions, setCategoryOptions] = useState([]);
    const isFirstRun = useRef(true);
    const normalizedCategories = Array.isArray(selectedCategories) ? selectedCategories : [selectedCategories];

    useEffect(() => {
        if (normalizedCategories && normalizedCategories.length > 0) {
            const cateDataNew = normalizedCategories.map(category => category?.id);
            if (JSON.stringify(cateDataNew.sort()) !== JSON.stringify(cateData.sort())) {
                setCateData(cateDataNew);
            }
        } else if (cateData.length > 0) {
            setCateData([]);
        }
    }, [selectedCategories]);

    useEffect(() => {
        function handleClickOutside(event) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setAttributes(prev => prev.map(attr => ({ ...attr, showSuggestions: false })));
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    useEffect(() => {
        createCategoryFun();
    }, []);

    useEffect(() => {
        if (cateData.length > 0) {
            setAttributes(prev => {
                const currentValues = prev.flatMap(attr => attr.values);
                if (JSON.stringify(currentValues.sort()) !== JSON.stringify(cateData.sort())) {
                    return [{
                        name: "",
                        values: [...cateData],
                        showSuggestions: false
                    }];
                }
                return prev;
            });
        } else if (attributes[0].values.length > 0) {
            setAttributes([{ name: "", values: [], showSuggestions: false }]);
        }
    }, [cateData]);

    const createCategoryFun = async () => {
        try {
            const categoryData = await callSetter({
                url: hsnCodeListAPI,
                bodyData: { "flag": "both" }
            });

            if (categoryData?.status) {
                const categoryList = categoryData?.data?.hsnCodes?.map((category) => ({
                    value: category?.id,
                    label: category?.code
                }));
                setCategoryOptions(categoryList || []);
            }
        } catch (error) {
            console.error("Error fetching categories:", error);
            setCategoryOptions([]);
        }
    };

    useEffect(() => {
        if (isFirstRun.current) {
            isFirstRun.current = false;
            return;
        }
        if (onHsnCodeChange) {
            onHsnCodeChange(attributes);
        }
    }, [attributes]);

    const handleAttributeChange = (index, value) => {
        const updatedAttributes = [...attributes];
        updatedAttributes[index].name = value;
        updatedAttributes[index].showSuggestions = true;
        setAttributes(updatedAttributes);
    };

    const handleCheckboxChange = (attrIndex, category) => {
        const updatedAttributes = [...attributes];
        // Clear all values and set only the selected category
        updatedAttributes[attrIndex].values = [category];
        setAttributes(updatedAttributes);
    };

    const removeTag = (attrIndex) => {
        const updatedAttributes = [...attributes];
        updatedAttributes[attrIndex].values = [];
        setAttributes(updatedAttributes);
    };

    const addCustomTag = (attrIndex) => {
        const updatedAttributes = [...attributes];
        const tag = updatedAttributes[attrIndex].name.trim();
        if (tag) {
            // Clear all values and set only the new custom tag
            updatedAttributes[attrIndex].values = [tag];
        }
        updatedAttributes[attrIndex].name = "";
        updatedAttributes[attrIndex].showSuggestions = false;
        setAttributes(updatedAttributes);
    };

    const handleKeyDown = (e, attrIndex) => {
        if (e.key === "Enter") {
            e.preventDefault();
            addCustomTag(attrIndex);
        }
    };

    return (
        <div>
            <form className="w-full relative max-w-lg">
                <div className="w-full">
                    <div className="mt-4">
                        {attributes.map((attr, attrIndex) => (
                            <div key={attrIndex} className="mb-4 rounded relative" ref={dropdownRef}>
                                <input
                                    className="appearance-none block w-full text-gray-700 border border-[#CFCFD0] rounded py-3 px-3 mb-1 leading-tight focus:outline-none focus:bg-white"
                                    type="text"
                                    value={attr.name}
                                    onChange={(e) => handleAttributeChange(attrIndex, e.target.value)}
                                    onKeyDown={(e) => handleKeyDown(e, attrIndex)}
                                    onFocus={() => {
                                        const updatedAttributes = [...attributes];
                                        updatedAttributes[attrIndex].showSuggestions = true;
                                        setAttributes(updatedAttributes);
                                    }}
                                    required
                                />

                                <div className="flex flex-wrap gap-2 mb-2">
                                    {attr.values.slice(0, 1).map((tag, tagIndex) => {
                                        const categoryLabel = categoryOptions.find(opt => opt.value == tag)?.label;
                                        return (
                                            <div key={tagIndex} className="bg-gray-200 px-3 py-1 rounded flex items-center space-x-2">
                                                <span>{categoryLabel || selectedCategories[0]?.name || tag}</span>
                                                <button
                                                    type="button"
                                                    className="text-red-500 font-bold"
                                                    onClick={() => removeTag(attrIndex)}
                                                >
                                                    ✖
                                                </button>
                                            </div>
                                        );
                                    })}
                                </div>

                                {attr.showSuggestions && (
                                    <div className="mt-2 bg-white shadow-lg rounded p-3 absolute z-10 w-full border border-gray-200">
                                        {categoryOptions
                                            .filter((category) =>
                                                String(category?.label || '').toLowerCase().includes(
                                                    String(attr?.name || '').toLowerCase()
                                                )
                                            )
                                            .map((category) => (
                                                <div key={`${attrIndex}-${category.value}`} className="flex items-center mb-2">
                                                    <input
                                                        type="radio"  // Changed from checkbox to radio
                                                        id={`radio-${attrIndex}-${category.value}`}
                                                        className="h-5 w-5 text-black border-gray-300 rounded cursor-pointer"
                                                        checked={attr.values.includes(category.value)}
                                                        onChange={() => handleCheckboxChange(attrIndex, category.value)}
                                                        name={`category-selection-${attrIndex}`}  // Radio buttons need the same name to be mutually exclusive
                                                    />
                                                    <label
                                                        htmlFor={`radio-${attrIndex}-${category.value}`}
                                                        className="ml-2 text-gray-700 cursor-pointer"
                                                    >
                                                        {category.label}
                                                    </label>
                                                </div>
                                            ))}

                                        {attr?.name?.trim() &&
                                            !categoryOptions.some(opt =>
                                                String(opt?.label || '').toLowerCase() ===
                                                String(attr?.name || '').toLowerCase()
                                            ) && (
                                                <button
                                                    type="button"
                                                    className="w-full flex items-center gap-2 text-left text-blue-600 font-semibold hover:text-blue-800"
                                                    onClick={() => addCustomTag(attrIndex)}
                                                >
                                                    <AddCircleOutlineIcon sx={{ fontSize: "16px" }} />
                                                    Add "{attr.name.trim()}"
                                                </button>
                                            )}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </form>
        </div>
    );
}