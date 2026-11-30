import React, { useState, useRef, useEffect } from "react";
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import { useSetter } from "../../hooks/setter";
import { tagListApi } from "../../constant/url";

export default function TagSection({ onTagChange, selectedTags }) {
    const [attributes, setAttributes] = useState([{ values: [] }]);
    const containerRefs = useRef([]);
    const { callSetter } = useSetter();
    const [tagOptions, setTagOptions] = useState([]);

    useEffect(() => {
        if (selectedTags && selectedTags.length > 0) {
            setAttributes([{ values: selectedTags.map(tag => tag.id) }]);
        }
    }, [selectedTags]);

    useEffect(() => {
        tagListFun();
    }, []);

    const tagListFun = async () => {
        try {
            const tagData = await callSetter({
                url: tagListApi,
                bodyData: {}
            });
            if (tagData?.status) {
                const tagList = tagData?.data?.tags?.map((tag) => ({
                    value: tag?.id,
                    label: tag?.name
                }));
                setTagOptions(tagList || []);
            }
        } catch (error) {
            console.error("Error fetching Tags:", error);
            setTagOptions([]);
        }
    };

    // Notify parent on change
    useEffect(() => {
        if (onTagChange) {
            onTagChange(attributes);
        }
    }, [attributes]);

    // Close suggestions on outside click
    useEffect(() => {
        const handleClickOutside = (event) => {
            const updatedAttributes = [...attributes];
            let shouldUpdate = false;

            updatedAttributes.forEach((attr, index) => {
                const ref = containerRefs.current[index];
                if (ref && !ref.contains(event.target) && attr.showSuggestions) {
                    updatedAttributes[index].showSuggestions = false;
                    shouldUpdate = true;
                }
            });

            if (shouldUpdate) setAttributes(updatedAttributes);
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [attributes]);

    const handleAttributeChange = (index, value) => {
        const updatedAttributes = [...attributes];
        updatedAttributes[index].name = value;
        updatedAttributes[index].showSuggestions = true;
        setAttributes(updatedAttributes);
    };

    const handleCheckboxChange = (attrIndex, tag) => {
        const updatedAttributes = [...attributes];
        if (updatedAttributes[attrIndex].values.includes(tag)) {
            updatedAttributes[attrIndex].values = updatedAttributes[attrIndex].values.filter(item => item !== tag);
        } else {
            updatedAttributes[attrIndex].values.push(tag);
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
        const tag = updatedAttributes[attrIndex].name.trim();
        if (tag && !updatedAttributes[attrIndex].values.includes(tag)) {
            updatedAttributes[attrIndex].values.push(tag);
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
                            <div
                                key={attrIndex}
                                className="mb-4 rounded relative"
                                ref={el => (containerRefs.current[attrIndex] = el)}
                            >
                                <input
                                    className="appearance-none block w-full text-gray-700 border border-[#CFCFD0] rounded py-3 px-3 mb-1 leading-tight focus:outline-none focus:bg-white"
                                    type="text"
                                    value={attr.name || ""}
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
                                    {attr.values.map((tag, tagIndex) => (
                                        <div key={tagIndex} className="bg-gray-200 px-3 py-1 rounded flex items-center space-x-2">
                                            <span>{tagOptions.find(opt => opt.value === tag)?.label || tag}</span>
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

                                {attr.showSuggestions && (
                                    <div className="mt-2 bg-white shadow-lg rounded p-3 absolute z-10 w-full border border-gray-200 max-h-60 overflow-auto">
                                        {tagOptions
                                            .filter((tag) =>
                                                String(tag?.label || '').toLowerCase().includes(
                                                    String(attr?.name || '').toLowerCase()
                                                )
                                            )
                                            .map((tag) => (
                                                <div key={`${attrIndex}-${tag.value}`} className="flex items-center mb-2">
                                                    <input
                                                        type="checkbox"
                                                        id={`checkbox-${attrIndex}-${tag.value}`}
                                                        className="h-5 w-5 text-black border-gray-300 rounded cursor-pointer"
                                                        checked={attr.values?.includes(tag.value) || false}
                                                        onChange={() => handleCheckboxChange(attrIndex, tag.value)}
                                                    />
                                                    <label
                                                        htmlFor={`checkbox-${attrIndex}-${tag.value}`}
                                                        className="ml-2 text-gray-700 cursor-pointer"
                                                    >
                                                        {tag.label}
                                                    </label>
                                                </div>
                                            ))}

                                        {attr?.name?.trim() &&
                                            !tagOptions.some(opt =>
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
