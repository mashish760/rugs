import React, { useState, useRef, useEffect } from "react";
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
export default function ParentCategorySection() {
    const [attributes, setAttributes] = useState([{ fname: "", values: [], showSuggestions: false }]);
    const dropdownRef = useRef(null);

    const categoryOptions = [
        { value: "Re-charge Pro - Braided Cable", label: "Re-charge Pro - Braided Cable" },
        { value: "Eco-protect - iPhone 16 Pro - Clear", label: "Eco-protect - iPhone 16 Pro - Clear" },
        { value: "Amsterdam - 15 Tote - Night Black", label: "Amsterdam - 15 Tote - Night Black" },
        { value: "Kastrup Weekender Bag - Black", label: "Kastrup Weekender Bag - Black" },
        { value: "Re-charge - Car Holder - MagSafe - Black", label: "Re-charge - Car Holder - MagSafe - Black" }
    ];

    useEffect(() => {
        function handleClickOutside(event) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setAttributes(prev =>
                    prev.map(attr => ({ ...attr, showSuggestions: false }))
                );
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleAttributeChange = (index, value) => {
        const updatedAttributes = [...attributes];
        updatedAttributes[index].fname = value;
        updatedAttributes[index].showSuggestions = true;
        setAttributes(updatedAttributes);
    };

    const handleCheckboxChange = (attrIndex, category) => {
        const updatedAttributes = [...attributes];
        if (updatedAttributes[attrIndex].values.includes(category)) {
            updatedAttributes[attrIndex].values = updatedAttributes[attrIndex].values.filter(item => item !== category);
        } else {
            updatedAttributes[attrIndex].values.push(category);
        }
        setAttributes(updatedAttributes);
    };

    const removeTag = (attrIndex, tag) => {
        const updatedAttributes = [...attributes];
        updatedAttributes[attrIndex].values = updatedAttributes[attrIndex].values.filter(item => item !== tag);
        setAttributes(updatedAttributes);
    };

    const addCustomTag = (attrIndex) => {
        const updatedAttributes = [...attributes];
        const tag = updatedAttributes[attrIndex].fname.trim();
        if (tag && !updatedAttributes[attrIndex].values.includes(tag)) {
            updatedAttributes[attrIndex].values.push(tag);
        }
        updatedAttributes[attrIndex].fname = "";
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
            <form className="w-full   relative  max-w-lg">
                <div className="w-full ">
                    <div className="mt-4">
                        {attributes.map((attr, attrIndex) => (
                            <div key={attrIndex} className="mb-4 rounded relative" ref={dropdownRef}>
                                {/* Input Field */}
                                <input
                                    className="appearance-none block w-full text-gray-700 border border-[#CFCFD0] rounded py-3 px-3 mb-1 leading-tight focus:outline-none focus:bg-white"
                                    type="text"
                                    placeholder=""
                                    value={attr.fname}
                                    onChange={(e) => handleAttributeChange(attrIndex, e.target.value)}
                                    onKeyDown={(e) => handleKeyDown(e, attrIndex)}
                                    required
                                    onFocus={() => {
                                        const updatedAttributes = [...attributes];
                                        updatedAttributes[attrIndex].showSuggestions = true;
                                        setAttributes(updatedAttributes);
                                    }}
                                />

                                {/* Tags Below Input */}
                                <div className="flex flex-wrap gap-2 mb-2">
                                    {attr.values.map((tag, tagIndex) => (
                                        <div key={tagIndex} className="bg-gray-200 px-3 py-1 rounded flex items-center space-x-2">
                                            <span>{tag}</span>
                                            <button
                                                type="button"
                                                className="text-red-500 font-bold"
                                                onClick={() => removeTag(attrIndex, tag)}
                                            >
                                                ✖
                                            </button>
                                        </div>
                                    ))}
                                </div>

                                {/* Suggestions Dropdown */}
                                {attr.showSuggestions && (
                                    <div className="mt-2 bg-white shadow-lg rounded p-3 absolute z-10 w-full border border-gray-200">
                                        {categoryOptions
                                            .filter((category) => category.value.toLowerCase().includes(attr.fname.toLowerCase()))
                                            .map((category, idx) => (
                                                <div key={idx} className="flex items-center mb-2">
                                                    <input
                                                        type="checkbox"
                                                        id={`checkbox-${attrIndex}-${idx}`}
                                                        className="h-5 w-5 text-black border-gray-300 rounded cursor-pointer"
                                                        checked={attr.values.includes(category.value)}
                                                        onChange={() => handleCheckboxChange(attrIndex, category.value)}
                                                    />
                                                    <label htmlFor={`checkbox-${attrIndex}-${idx}`} className="ml-2 text-gray-700 cursor-pointer">
                                                        {category.label}
                                                    </label>
                                                </div>
                                            ))}

                                        {/* Add Custom Tag */}
                                        {attr.fname.trim() && !categoryOptions.some(opt => opt.value.toLowerCase() === attr.fname.toLowerCase()) && (
                                            <button
                                                type="button"
                                                className="w-full flex items-center gap-2 text-left text-black-100 font-semibold"
                                                onClick={() => addCustomTag(attrIndex)}
                                            >
                                               <AddCircleOutlineIcon sx={{ fontSize: "16px" }} />  Add "{attr.fname}"
                                            </button>
                                        )}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </form>
            {/* <div className="w-full relative ms-4  mb-2 mt-2 px-3 max-w-lg">
                <button className="bg-blue-500 hover:bg-blue-700 text-white font-normal py-2 px-4 rounded">
                    Save
                </button>
            </div> */}
        </div>
    );
}