import React, { useEffect, useState } from "react";
import { useSetter } from "../hooks/setter";
import { brandListApi } from "../constant/url";

const SelectedBrandSection = ({ setAppliesToList, selectedBrandsList }) => {
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [showProductPopup, setShowProductPopup] = useState(false);
  const [draggedItem, setDraggedItem] = useState(null);
  const [dragOverIndex, setDragOverIndex] = useState(null);

  const handleProductChange = (brands) => {
    setSelectedBrands(brands);
    if (setAppliesToList) {
      setAppliesToList(brands);
    }
  };

  const removeProduct = (productId) => {
    setSelectedBrands((prev) => {
      const updatedBrands = prev.filter((p) => p.id !== productId);
      if (setAppliesToList) {
        setAppliesToList(updatedBrands);
      }
      return updatedBrands;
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

    const newBrands = [...selectedBrands];
    const draggedBrand = newBrands[draggedItem];

    // Remove from old position
    newBrands.splice(draggedItem, 1);

    // Insert at new position
    newBrands.splice(dropIndex, 0, draggedBrand);

    setSelectedBrands(newBrands);
    if (setAppliesToList) {
      setAppliesToList(newBrands);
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
  const [localSelectedBrands, setLocalSelectedBrands] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (selectedBrands && selectedBrands.length > 0) {
      setLocalSelectedBrands(selectedBrands);
    }
  }, [selectedBrands]);

  useEffect(() => {
    if (selectedBrandsList && selectedBrandsList.length > 0) {
      console.log(selectedBrandsList);
      setLocalSelectedBrands(selectedBrandsList);
    }
  }, [selectedBrandsList]);

  const productListFun = async () => {
    try {
      let catIdData = 1;
      let productData = await callSetter({
        url: `${brandListApi}`,
        bodyData: {
          page: 1,
          limit: 100000,
        },
      });
      if (productData?.status) {
        const categoryList = productData?.data?.brands?.map((brand) => ({
          id: brand?.id,
          name: brand?.name,
          image: brand?.brandImage?.file,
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
    handleProductChange(localSelectedBrands);
  }, [localSelectedBrands]);

  return (
    <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
      {/* Select brand Button */}
      <div className="w-full">
        <label className="block mb-2 text-grey600 text-[14px] font-semibold">
          Select Brands
        </label>

        <div
          className="w-full cursor-pointer px-4 py-2 border rounded-xl border-gray-300 bg-white hover:border-blue-500"
          onClick={handleOpenPopup}
        >
          {selectedBrands.length > 0 ? (
            <span className="text-gray-800">
              {selectedBrands.length} brand(s) selected
            </span>
          ) : (
            <span className="text-gray-400">Click to select brands</span>
          )}
        </div>

        {/* Tags display with drag and drop */}
        <div className="flex flex-wrap gap-2 mt-3">
          {selectedBrands.map((brand, index) => (
            <div
              key={brand.id}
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
              {brand.name}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  removeProduct(brand.id);
                }}
                className="text-blue-600 hover:text-red-600"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Brand Popup */}
      {showProductPopup && (
        <>
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
            <div className="bg-white rounded-lg shadow-xl w-full lg:w-1/2 max-h-[80vh] flex flex-col">
              <div className="p-4 border-b border-gray-200 flex justify-between items-center">
                <h3 className="text-lg font-medium">Select Brands</h3>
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
                  placeholder="Search brands..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none"
                />
              </div>

              <div className="flex-1 overflow-y-auto">
                {productList
                  .filter((brand) =>
                    brand.name.toLowerCase().includes(searchQuery.toLowerCase())
                  )
                  .map((brand) => (
                    <label
                      key={brand.id}
                      className="flex items-center p-4 hover:bg-gray-50 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={localSelectedBrands.some(
                          (p) => p.id === brand.id
                        )}
                        onChange={() => {
                          if (
                            localSelectedBrands.some((p) => p.id === brand.id)
                          ) {
                            setLocalSelectedBrands(
                              localSelectedBrands.filter(
                                (p) => p.id !== brand.id
                              )
                            );
                          } else {
                            setLocalSelectedBrands([
                              ...localSelectedBrands,
                              brand,
                            ]);
                          }
                        }}
                        className="w-4 h-4 border-gray-300 rounded text-primary focus:ring-primary"
                      />
                      <div className="ml-3">
                        <div>{brand.name}</div>
                        <div className="text-sm text-gray-500">
                          {brand.price}
                        </div>
                        <img
                          className="w-12 mt-1"
                          src={brand.image}
                          alt={brand.name}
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

export default SelectedBrandSection;
