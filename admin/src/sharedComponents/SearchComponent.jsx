import React, { useState, useRef, useEffect } from "react";
import SearchIcon from "@mui/icons-material/Search";
import { useSetter } from "../hooks/setter";
import { productListApi } from "../constant/url";
import { Pagination } from "@mui/material";

const GlobalSearch = ({ onSelectedProduct
  // , checkStock
}) => {
  const { callSetter } = useSetter();
  const [searchTerm, setSearchTerm] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [productOptions, setProductOptions] = useState([]);
  const [selectedItems, setSelectedItems] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const dropdownRef = useRef(null);
  const debounceTimerRef = useRef(null);

  useEffect(() => {
    fetchProductList();
  }, [pagination.page, searchTerm]);

  const fetchProductList = async () => {
    try {
      const response = await callSetter({
        url: productListApi,
        bodyData: {
          page: pagination.page,
          limit: 10,
          search: searchTerm,
          flag: "",
          status: "",
          find_variants: true,
        },
      });

      if (response?.data?.products) {
        const formattedProducts = response.data.products.map((product) => ({
          id: product?.id,
          image: product?.thumbnail_url,
          value: product?.title,
          label: product?.title,
          sku: product?.sku,
          price: Number(product?.base_price) || 0,
          total_quantity:product?.total_quantity,
          attributesDetails:
            product?.attributesDetails?.map((attr) => ({
              id: attr.id,
              name: attr.name,
              values:
                attr.values?.map((val) => ({
                  id: val.id,
                  name: val.name,
                })) || [],
            })) || [],
          variants: product?.variants,
        }));

        setProductOptions(formattedProducts);
        setPagination((prev) => ({
          ...prev,
          total: response.data.totalRecords || 0,
          totalPages: Math.ceil(
            (response.data.totalRecords || 0) / pagination.limit
          ),
        }));
      } else {
        setProductOptions([]);
        setPagination((prev) => ({
          ...prev,
          total: 0,
          totalPages: 1,
        }));
      }
    } catch (err) {
      console.error("Error fetching product data:", err);
      setProductOptions([]);
      setPagination((prev) => ({
        ...prev,
        total: 0,
        totalPages: 1,
      }));
    }
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setShowSuggestions(true);
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const handlePageChange = (event, newPage) => {
    setPagination((prev) => ({
      ...prev,
      page: newPage,
    }));
  };

  const handleProductSelect = (product) => {
    const initialSelectedAttributes =
      product.attributesDetails?.map((attr) => ({
        attributeId: attr.id,
        attributeName: attr.name,
        valueId: attr.values[0]?.id || "",
        valueName: attr.values[0]?.name || "",
      })) || [];

    const newProduct = {
      ...product,
      selectedAttributes: initialSelectedAttributes,
      quantity: 1,
      uniqueId: Date.now(),
    };

    setSelectedItems([...selectedItems, newProduct]);
    setSearchTerm("");
    setShowSuggestions(false);
  };

  useEffect(() => {
    // Clear any pending debounce
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    // Set new debounce
    debounceTimerRef.current = setTimeout(() => {
      onSelectedProduct(selectedItems);
    }, 500); // 500ms debounce delay

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [selectedItems]);

  const selectAttribute = (uniqueId, attributeId, valueId, valueName) => {
    setSelectedItems((prevItems) =>
      prevItems.map((item) => {
        if (item.uniqueId === uniqueId) {
          const updatedAttributes = item.selectedAttributes.map((attr) => {
            if (attr.attributeId === attributeId) {
              return {
                ...attr,
                valueId,
                valueName,
              };
            }
            return attr;
          });

          return {
            ...item,
            selectedAttributes: updatedAttributes,
          };
        }
        return item;
      })
    );
  };

  const handleQuantityChange = (uniqueId, delta) => {
    setSelectedItems((prevItems) =>
      prevItems.map((item) => {
        if (item.uniqueId === uniqueId) {
          const newQuantity = Math.max(1, item.quantity + delta);
          return { ...item, quantity: newQuantity };
        }
        return item;
      })
    );
  };

  const removeProduct = (uniqueId) => {
    setSelectedItems((prevItems) =>
      prevItems.filter((item) => item.uniqueId !== uniqueId)
    );
  };

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getAttributeValueName = (item, attributeName) => {
    const attribute = item.selectedAttributes?.find(
      (attr) => attr.attributeName === attributeName
    );
    return attribute?.valueName || "";
  };

  return (
    <div>
      <div>
        <form className="w-full">
          <div className="w-full">
            <div ref={dropdownRef} className="relative rounded">
              <div className="relative">
                <SearchIcon
                  sx={{ fontSize: "19px", color: "#ABABAB" }}
                  className="absolute left-3 top-1/2 transform -translate-y-1/2"
                />
                <input
                  className="appearance-none block bg-[#E9E9E9] w-full text-gray-700 border border-[#595959] rounded-xl py-[8px] px-[35px] mb-1 leading-tight focus:outline-none focus:bg-white"
                  type="text"
                  placeholder="Search products"
                  value={searchTerm}
                  onChange={handleSearchChange}
                  onFocus={() => setShowSuggestions(true)}
                />
              </div>

              {showSuggestions && (
                <div className="mt-2 bg-white shadow-lg rounded p-3 absolute z-10 w-full border border-gray-200 max-h-60 overflow-auto">
                  {productOptions.length > 0 ? (
                    <>
                      {productOptions.map((product, idx) => (
                        <div
                          key={`${product.id}-${idx}`}
                          className="flex items-center mb-2 cursor-pointer hover:bg-gray-100 p-2 rounded"
                          onClick={() => handleProductSelect(product)}
                        >
                          <img
                            src={product.image}
                            alt={product.label}
                            className="w-10 h-12 rounded mr-2 object-cover"
                          />
                          <div>
                            <div className="font-medium">{product.label}</div>
                            <div className="text-sm text-gray-500">
                              ₹{product.price.toFixed(2)}
                            </div>
                            <div className="text-xs text-gray-400">
                              {product.sku}
                            </div>
                          </div>
                        </div>
                      ))}
                      <div className="flex justify-center mt-2">
                        <Pagination
                          count={pagination.totalPages}
                          page={pagination.page}
                          onChange={handlePageChange}
                          color="primary"
                          size="small"
                        />
                      </div>
                    </>
                  ) : (
                    <div className="text-gray-500 p-2">No products found</div>
                  )}
                </div>
              )}
            </div>
          </div>
        </form>
      </div>

      {selectedItems.length > 0 && (
        <div className="mt-8 w-full max-w-4xl">
          <div className="w-full border-collapse border border-gray-300 rounded-lg overflow-hidden">
            <div className="flex justify-between bg-gray-100 p-2 text-[14px] font-semibold text-grey600">
              <div className="w-1/2 text-left">Product Name</div>
              <div className="w-1/4 text-center">Quantity</div>
              <div className="w-1/4 text-right">Total</div>
            </div>

            <div className="divide-y divide-gray-200">
              {selectedItems.map((item) => {
                const checkStock = item.quantity < item.total_quantity;
                return (
                  <div
                    key={item.uniqueId}
                    className="flex flex-col gap-2 p-3 hover:bg-gray-50 border-b"
                  >
                    <div className="flex justify-between items-center">
                      <div className="w-1/2 flex items-center gap-4">
                        {item.image && (
                          <img
                            src={item.image}
                            alt={item.label}
                            className="w-10 h-12 object-cover rounded"
                          />
                        )}
                        <div>
                          <div className="text-[14px] font-medium">
                            {item.label}
                          </div>
                          <div className="flex gap-2 mt-1 text-[12px]">
                            {item.selectedAttributes?.map(
                              (attr) =>
                                attr.valueName && (
                                  <div
                                    key={attr.attributeId}
                                    className="bg-gray-200 px-2 py-1 rounded-xl"
                                  >
                                    {attr.valueName}
                                  </div>
                                )
                            )}
                          </div>
                          <div className="text-[14px] text-[#005BD3] mt-1">
                            ₹{(item.price || 0).toFixed(2)}
                          </div>
                        </div>
                      </div>

                      <div className="w-1/4 flex justify-center items-center gap-2">
                        <a
                          className="py-0 px-[8px] bg-gray-200 rounded hover:bg-gray-300 cursor-pointer"
                          onClick={() => handleQuantityChange(item.uniqueId, -1)}
                        >
                          -
                        </a>
                        <span className="text-[14px]">{item.quantity}</span>
                        <a
                          className={`py-0 px-[8px] bg-gray-200 rounded ${checkStock
                              ? "hover:bg-gray-300"
                              : "cursor-not-allowed opacity-50"
                            } cursor-pointer`}
                          onClick={() =>
                            checkStock && handleQuantityChange(item.uniqueId, 1)
                          }
                          disabled={!checkStock}
                        >
                          +
                        </a>
                      </div>

                      <div className="w-1/4 flex justify-end items-center gap-4">
                        <div className="text-[14px] font-medium">
                          ₹{((item.price || 0) * (item.quantity || 1)).toFixed(2)}
                        </div>
                        <button
                          className="text-red-500 font-bold hover:text-red-700"
                          onClick={() => removeProduct(item.uniqueId)}
                        >
                          ✖
                        </button>
                      </div>
                    </div>

                    {item.attributesDetails?.length > 0 && (
                      <div className="flex flex-col gap-4 mt-2">
                        {item.attributesDetails.map((attribute) => {
                          const selectedAttr = item.selectedAttributes.find(
                            (attr) => attr.attributeId === attribute.id
                          );

                          return (
                            <div
                              key={attribute.id}
                              className="flex flex-col gap-1"
                            >
                              <span className="font-semibold text-sm capitalize">
                                {attribute.name}:
                              </span>
                              <div className="flex gap-2 flex-wrap">
                                {attribute.values.map((value) => (
                                  <label
                                    key={value.id}
                                    className="flex items-center gap-1 cursor-pointer text-sm"
                                  >
                                    <input
                                      type="radio"
                                      name={`${attribute.name}-${item.uniqueId}`}
                                      checked={selectedAttr?.valueId === value.id}
                                      onChange={() =>
                                        selectAttribute(
                                          item.uniqueId,
                                          attribute.id,
                                          value.id,
                                          value.name
                                        )
                                      }
                                      className="mr-1"
                                    />
                                    <span>{value.name}</span>
                                  </label>
                                ))}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GlobalSearch;
