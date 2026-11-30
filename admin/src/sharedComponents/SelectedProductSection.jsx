import React, { useEffect, useState } from "react";
import ProductSpeciality from "../sharedComponents/ProductSpeciality";
import { useSetter } from "../hooks/setter";
import { productListApi } from "../constant/url";

const SelectedProductSection = ({ setAppliesToList, selectedProductsList }) => {
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [showProductPopup, setShowProductPopup] = useState(false);
  const [draggedItem, setDraggedItem] = useState(null);
  const [dragOverIndex, setDragOverIndex] = useState(null);

  const handleProductChange = (products) => {
    setSelectedProducts(products);
    if (setAppliesToList) {
      setAppliesToList(products);
    }
  };

  const removeProduct = (productId) => {
    setSelectedProducts((prev) => {
      const updatedProducts = prev.filter((p) => p.id !== productId);
      if (setAppliesToList) {
        setAppliesToList(updatedProducts);
      }
      return updatedProducts;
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

    const newProducts = [...selectedProducts];
    const draggedProduct = newProducts[draggedItem];

    // Remove from old position
    newProducts.splice(draggedItem, 1);

    // Insert at new position
    newProducts.splice(dropIndex, 0, draggedProduct);

    setSelectedProducts(newProducts);
    if (setAppliesToList) {
      setAppliesToList(newProducts);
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
  const [localSelectedProducts, setLocalSelectedProducts] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (selectedProducts && selectedProducts.length > 0) {
      setLocalSelectedProducts(selectedProducts);
    }
  }, [selectedProducts]);

  useEffect(() => {
    if (selectedProductsList && selectedProductsList.length > 0) {
      console.log(selectedProductsList);
      setLocalSelectedProducts(selectedProductsList);
    }
  }, [selectedProductsList]);

  const productListFun = async () => {
    try {
      let catIdData = 1;
      let productData = await callSetter({
        url: `${productListApi}`,
        bodyData: {
          page: 1,
          limit: 100000,
        },
      });
      if (productData?.status) {
        const categoryList = productData?.data?.products?.map((product) => ({
          id: product?.id,
          name: product?.title,
          price: product?.base_price,
          image: product?.thumbnail_url,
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
    handleProductChange(localSelectedProducts);
  }, [localSelectedProducts]);

  return (
    <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
      {/* Select Product Button */}
      <div className="w-full">
        <label className="block mb-2 text-grey600 text-[14px] font-semibold">
          Select Products
        </label>

        <div
          className="w-full cursor-pointer px-4 py-2 border rounded-xl border-gray-300 bg-white hover:border-blue-500"
          onClick={handleOpenPopup}
        >
          {selectedProducts.length > 0 ? (
            <span className="text-gray-800">
              {selectedProducts.length} product(s) selected
            </span>
          ) : (
            <span className="text-gray-400">Click to select products</span>
          )}
        </div>

        {/* Tags display with drag and drop */}
        <div className="flex flex-wrap gap-2 mt-3">
          {selectedProducts.map((product, index) => (
            <div
              key={product.id}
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
              {product.name}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  removeProduct(product.id);
                }}
                className="text-blue-600 hover:text-red-600"
              >
                ×
              </button>
            </div>
          ))}
        </div>
        {selectedProducts.length > 0 && (
          <p className="text-xs text-gray-500 mt-2">
            💡 Tip: Drag and drop tags to reorder
          </p>
        )}
      </div>

      {/* ProductSpeciality Popup */}
      {showProductPopup && (
        <>
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
            <div className="bg-white rounded-lg shadow-xl w-full lg:w-1/2 max-h-[80vh] flex flex-col">
              <div className="p-4 border-b border-gray-200 flex justify-between items-center">
                <h3 className="text-lg font-medium">Select Products</h3>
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
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none"
                />
              </div>

              <div className="flex-1 overflow-y-auto">
                {productList
                  .filter((product) =>
                    product.name
                      .toLowerCase()
                      .includes(searchQuery.toLowerCase())
                  )
                  .map((product) => (
                    <label
                      key={product.id}
                      className="flex items-center p-4 hover:bg-gray-50 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={localSelectedProducts.some(
                          (p) => p.id === product.id
                        )}
                        onChange={() => {
                          if (
                            localSelectedProducts.some(
                              (p) => p.id === product.id
                            )
                          ) {
                            setLocalSelectedProducts(
                              localSelectedProducts.filter(
                                (p) => p.id !== product.id
                              )
                            );
                          } else {
                            setLocalSelectedProducts([
                              ...localSelectedProducts,
                              product,
                            ]);
                          }
                        }}
                        className="w-4 h-4 border-gray-300 rounded text-primary focus:ring-primary"
                      />
                      <div className="ml-3">
                        <div>{product.name}</div>
                        <div className="text-sm text-gray-500">
                          {product.price}
                        </div>
                        <img
                          className="w-12 mt-1"
                          src={product.image}
                          alt={product.name}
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

export default SelectedProductSection;
