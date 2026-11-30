import React, { useState, useRef, useEffect } from "react";
import { useSetter } from "../../hooks/setter";
import { categoryListApi } from "../../constant/url";

export default function CategorySection({
  onVariantsChange,
  selectedCategories = [],
  flag = null,
}) {
  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedSubCategory, setSelectedSubCategory] = useState(null);
  const [showSubCategory, setShowSubCategory] = useState(false);
  const { callSetter } = useSetter();

  useEffect(() => {
    if (selectedCategories && selectedCategories.length > 0) {
      // Changed from level to lavel to match your JSON data
      const category = selectedCategories.find((c) => c.level === "category");
      const subCategory = selectedCategories.find(
        (c) => c.level === "subCategory"
      ); // Note subCategory vs subcategory

      if (category) {
        setSelectedCategory(category.id);
        fetchSubCategories(category.id).then((hasSubCategories) => {
          setShowSubCategory(hasSubCategories);
          if (hasSubCategories && subCategory) {
            setSelectedSubCategory(subCategory.id);
          }
        });
      }
    }
  }, [selectedCategories]);

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    const selected = [];
    if (selectedCategory) {
      selected.push({
        id: selectedCategory,
        level: "category", // Changed to match your JSON
      });
    }
    if (showSubCategory && selectedSubCategory) {
      selected.push({
        id: selectedSubCategory,
        level: "subCategory", // Changed to match your JSON
      });
    }
    onVariantsChange(selected);
  }, [selectedCategory, selectedSubCategory, showSubCategory]);

  const fetchCategories = async () => {
    try {
      const categoryData = await callSetter({
        url: categoryListApi,
        bodyData: { flag: flag ? flag : "category", limit: 1000000, page: 1 },
      });

      if (categoryData?.status) {
        setCategories(categoryData?.data?.categories || []);
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
      setCategories([]);
    }
  };

  const fetchSubCategories = async (parentId) => {
    try {
      const categoryData = await callSetter({
        url: categoryListApi,
        bodyData: {
          flag: "subcategoryParent",
          parentId,
          limit: 1000000,
          page: 1,
        },
      });

      if (categoryData?.status) {
        const subCats = categoryData?.data?.categories || [];
        setSubCategories(subCats);
        return subCats.length > 0;
      }
      return false;
    } catch (error) {
      console.error("Error fetching subcategories:", error);
      setSubCategories([]);
      return false;
    }
  };

  const handleCategoryChange = async (e) => {
    const categoryId = e.target.value;
    setSelectedCategory(categoryId);
    setSelectedSubCategory(null);

    const hasSubCategories = await fetchSubCategories(categoryId);
    setShowSubCategory(hasSubCategories);
  };

  const handleSubCategoryChange = (e) => {
    setSelectedSubCategory(e.target.value);
  };

  return (
    <div className="w-full">
      <div className="mb-4">
        <select
          id="category"
          className="block w-full text-gray-700 border border-[#CFCFD0] rounded py-3 px-3 mb-1 leading-tight focus:outline-none focus:bg-white"
          value={selectedCategory || ""}
          onChange={handleCategoryChange}
          required
        >
          <option value="">Select a category</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      {showSubCategory && !flag && (
        <div className="mb-4">
          <label
            htmlFor="subCategory"
            className="block mb-2  text-grey600 text-[14px]"
          >
            Subcategory
          </label>
          <select
            id="subCategory"
            className="block w-full text-gray-700 border border-[#CFCFD0] rounded py-3 px-3 mb-1 leading-tight focus:outline-none focus:bg-white"
            value={selectedSubCategory || ""}
            onChange={handleSubCategoryChange}
          >
            <option value="">Select a subcategory</option>
            {subCategories.map((subCategory) => (
              <option key={subCategory.id} value={subCategory.id}>
                {subCategory.name}
              </option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
}
