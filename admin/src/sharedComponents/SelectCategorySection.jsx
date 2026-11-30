import React, { useEffect, useState } from "react";
import { useSetter } from "../hooks/setter";
import { categoryListApi } from "../constant/url";

const SelectCategorySection = ({
  setAppliesToList,
  selectedCategoriesList,
}) => {
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [showProductPopup, setShowProductPopup] = useState(false);
  const [draggedItem, setDraggedItem] = useState(null);
  const [dragOverIndex, setDragOverIndex] = useState(null);

  const handleProductChange = (categories) => {
    setSelectedCategories(categories);
    if (setAppliesToList) {
      setAppliesToList(categories);
    }
  };

  const removeProduct = (productId) => {
    setSelectedCategories((prev) => {
      const updatedCategories = prev.filter((p) => p.id !== productId);
      if (setAppliesToList) {
        setAppliesToList(updatedCategories);
      }
      return updatedCategories;
    });
  };

  const handleOpenPopup = (e) => {
    e.stopPropagation();
    setShowProductPopup(true);
  };

  // Drag and Drop handlers
  const handleDragStart = (e, index) => {
    setDraggedItem(index);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/html", e.target);
  };

  const handleDragOver = (e, index) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setDragOverIndex(index);
  };

  const handleDragLeave = () => {
    setDragOverIndex(null);
  };

  const handleDrop = (e, dropIndex) => {
    e.preventDefault();
    e.stopPropagation();

    if (draggedItem === null || draggedItem === dropIndex) {
      setDraggedItem(null);
      setDragOverIndex(null);
      return;
    }

    const newCategories = [...selectedCategories];
    const draggedCategory = newCategories[draggedItem];

    // Remove from old position
    newCategories.splice(draggedItem, 1);

    // Insert at new position
    newCategories.splice(dropIndex, 0, draggedCategory);

    setSelectedCategories(newCategories);
    if (setAppliesToList) {
      setAppliesToList(newCategories);
    }

    setDraggedItem(null);
    setDragOverIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedItem(null);
    setDragOverIndex(null);
  };

  const { callSetter } = useSetter();
  const [productList, setProductList] = useState([]);
  const [localSelectedCategories, setLocalSelectedCategories] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (selectedCategories && selectedCategories.length > 0) {
      setLocalSelectedCategories(selectedCategories);
    }
  }, [selectedCategories]);

  useEffect(() => {
    if (selectedCategoriesList && selectedCategoriesList.length > 0) {
      console.log(selectedCategoriesList);
      setLocalSelectedCategories(selectedCategoriesList);
    }
  }, [selectedCategoriesList]);

  const productListFun = async () => {
    try {
      let catIdData = 1;
      let productData = await callSetter({
        url: `${categoryListApi}`,
        bodyData: {
          page: 1,
          limit: 100000,
        },
      });
      if (productData?.status) {
        const categoryList = productData?.data?.categories?.map((category) => ({
          id: category?.id,
          name: category?.name,
          image: category?.image,
        }));
        setProductList(categoryList || []);
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
      setProductList([]);
    }
  };

  useEffect(() => {
    productListFun();
  }, []);

  // Sync local state with parent
  useEffect(() => {
    handleProductChange(localSelectedCategories);
  }, [localSelectedCategories]);

  return (
    <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
      {/* Select category Button */}
      <div className="w-full">
        <label className="block mb-2 text-grey600 text-[14px] font-semibold">
          Select Category
        </label>

        <div
          className="w-full cursor-pointer px-4 py-2 border rounded-xl border-gray-300 bg-white hover:border-blue-500"
          onClick={handleOpenPopup}
        >
          {selectedCategories.length > 0 ? (
            <span className="text-gray-800">
              {selectedCategories.length} categories selected
            </span>
          ) : (
            <span className="text-gray-400">Click to select category</span>
          )}
        </div>

        {/* Tags display with drag and drop */}
        <div className="flex flex-wrap gap-2 mt-3">
          {selectedCategories.map((category, index) => (
            <div
              key={category.id}
              draggable
              onDragStart={(e) => handleDragStart(e, index)}
              onDragOver={(e) => handleDragOver(e, index)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, index)}
              onDragEnd={handleDragEnd}
              className={`flex items-center gap-2 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm cursor-move transition-all ${
                draggedItem === index ? "opacity-50 scale-95" : ""
              } ${
                dragOverIndex === index && draggedItem !== index
                  ? "ring-2 ring-blue-500 scale-105"
                  : ""
              }`}
            >
              <span className="cursor-grab active:cursor-grabbing">⋮⋮</span>
              {category.name}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  removeProduct(category.id);
                }}
                className="text-blue-600 hover:text-red-600"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      </div>

      {showProductPopup && (
        <>
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
            <div className="bg-white rounded-lg shadow-xl w-full lg:w-1/2 max-h-[80vh] flex flex-col">
              <div className="p-4 border-b border-gray-200 flex justify-between items-center">
                <h3 className="text-lg font-medium">Select Categories</h3>
                <button
                  onClick={() => setShowProductPopup(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ×
                </button>
              </div>

              <div className="p-4 border-b border-gray-200">
                <input
                  type="text"
                  placeholder="Search categories..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none"
                />
              </div>

              <div className="flex-1 overflow-y-auto">
                {productList
                  .filter((category) =>
                    category.name
                      .toLowerCase()
                      .includes(searchQuery.toLowerCase())
                  )
                  .map((category) => (
                    <label
                      key={category.id}
                      className="flex items-center p-4 hover:bg-gray-50 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={localSelectedCategories.some(
                          (p) => p.id === category.id
                        )}
                        onChange={() => {
                          if (
                            localSelectedCategories.some(
                              (p) => p.id === category.id
                            )
                          ) {
                            setLocalSelectedCategories(
                              localSelectedCategories.filter(
                                (p) => p.id !== category.id
                              )
                            );
                          } else {
                            setLocalSelectedCategories([
                              ...localSelectedCategories,
                              category,
                            ]);
                          }
                        }}
                        className="w-4 h-4 border-gray-300 rounded text-primary focus:ring-primary"
                      />
                      <div className="ml-3">
                        <div>{category.name}</div>
                        <div className="text-sm text-gray-500">
                          {category.price}
                        </div>
                        <img
                          className="w-12 mt-1"
                          src={category.image}
                          alt={JSON.stringify(category)}
                        />
                      </div>
                    </label>
                  ))}
              </div>

              <div className="p-4 border-t border-gray-200 flex justify-end">
                <button
                  onClick={() => setShowProductPopup(false)}
                  className="black-button"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default SelectCategorySection;
