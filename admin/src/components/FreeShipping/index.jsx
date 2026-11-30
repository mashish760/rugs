import { useState } from "react";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
// import CustomerCreateOrder from "../sharedComponents/CustomerCreateOrder";


const FreeShipping = () => {
  const [specificCustomersValue, setSpecificCustomersValue] = useState("");
  const [selectedCombination, setSelectedCombination] = useState("");
  const [showPopup, setShowPopup] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [MaximumDiscount, setMaximumDiscount] = useState("");
  const [LimitOne, setLimitOne] = useState("");
  const [isChargeTax, setIsChargeTax] = useState(false);

  const [maxDiscountUseOption, setMaxDiscountUseOption] = useState("");

  const [eligibilityOption, setEligibilityOption] = useState("");
  const [showSegmentPopup, setShowSegmentPopup] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [showCustomerPopup, setShowCustomerPopup] = useState(false);

  const [requirementType, setRequirementType] = useState("");

  const [customerSegmentValue, setCustomerSegmentValue] = useState("");

  const [appliesTo, setAppliesTo] = useState("");

  const [fixedAmountValue, setFixedAmountValue] = useState("");

  const [percentageValue, setPercentageValue] = useState("");

  const [minAmount, setMinAmount] = useState("");
  const [customerSearchQuery, setCustomerSearchQuery] = useState("");
  const [selectedCustomers, setSelectedCustomers] = useState([]);
  const [isMinQuantity, setIsMinQuantity] = useState(false);
  const [minQuantity, setMinQuantity] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("1");
  const [discountCode, setDiscountCode] = useState("");
  const generateRandomCode = () => {
    const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let result = "";

    // First character is a letter
    result += characters.charAt(Math.floor(Math.random() * 26));

    // Next 4-6 characters can be letters or numbers
    const length = Math.floor(Math.random() * 3) + 8; // Random length between 4 and 6
    for (let i = 0; i < length; i++) {
      result += characters.charAt(
        Math.floor(Math.random() * characters.length)
      );
    }

    setDiscountCode(result);
  };

  return (
    <div className="w-full flex flex-col">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        <div className="flex flex-col md:col-span-8 col-span-12 gap-5">
          {/* Products Section */}
          <div className="bg-primary rounded-xl py-5 px-5 flex flex-col ">
            <h6 className="block mb-2 text-grey600 text-[14px] font-semibold">
              Free Shipping
            </h6>
            <div className="flex justify-between items-center">
              <label
                htmlFor="price"
                className="block mb-2 mt-4 text-grey600 text-[14px] font-semibold"
              >
                Title
              </label>

            </div>

            <input
              type="text"
              id="discountCode"
              maxLength={100}
              value={discountCode}
              onChange={(e) => setDiscountCode(e.target.value)}
              className="w-full text-grey600 rounded-xl px-4 py-[10px] border-grey300 border-[1px] placeholder-gray-500 focus:outline-none"
            />
            <h6 className="text-[14px] mt-2 text-gray-400">
              Customers will see this in their cart and at checkout.            </h6>
          </div>

          {/* Pricing Section */}
          <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
            <h6 className="block mb-2 text-grey600 text-[14px] font-semibold">
              Discount Value
            </h6>

            <div className="flex flex-col lg:flex-row gap-4 w-full">
              {/* Discount Type Dropdown */}
              <div className="w-full lg:w-2/3">
                <select
                  id="payment-method"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-md px-4 py-[12px] text-gray-700"
                >
                  <option value="percentage">Percentage</option>
                  <option value="fixed">Fixed Amount</option>
                </select>
              </div>

              {/* Conditional Discount Input */}
              {paymentMethod === "percentage" ? (
                <div className="w-full lg:w-1/3">
                  <input
                    type="text"
                    id="percentage"
                    maxLength={100}
                    value={percentageValue}
                    placeholder="%"
                    onChange={(e) => setPercentageValue(e.target.value)}
                    className="w-full text-grey600 px-4 py-[10px] border-grey300 border-[1px] rounded-[4px] placeholder-gray-500 focus:outline-none"
                  />
                </div>
              ) : (
                <div className="w-full lg:w-1/3">
                  <input
                    type="text"
                    id="fixedAmount"
                    maxLength={100}
                    value={fixedAmountValue}
                    placeholder="₹ 0.00"
                    onChange={(e) => setFixedAmountValue(e.target.value)}
                    className="w-full text-grey600 px-4 py-[10px] border-grey300 border-[1px] rounded-[4px] placeholder-gray-500 focus:outline-none"
                  />
                </div>
              )}
            </div>


            {/* Selected Items Display */}
            {(selectedCategories.length > 0 || selectedProducts.length > 0) && (
              <div className="border border-gray-200 rounded-lg p-3">
                <h6 className="text-sm font-medium mb-2">
                  Selected{" "}
                  {appliesTo === "collection" ? "Categories" : "Products"}
                </h6>
                <div className="flex flex-wrap gap-2">
                  {appliesTo === "collection"
                    ? selectedCategories.map((category) => (
                      <span
                        key={category}
                        className="bg-gray-100 px-3 py-1 rounded-full text-xs flex items-center"
                      >
                        {category}
                        <button
                          onClick={() =>
                            setSelectedCategories(
                              selectedCategories.filter((c) => c !== category)
                            )
                          }
                          className="ml-1 text-gray-500 hover:text-gray-700"
                        >
                          ×
                        </button>
                      </span>
                    ))
                    : selectedProducts.map((product) => (
                      <span
                        key={product.id}
                        className="bg-gray-100 px-3 py-1 rounded-full text-xs flex items-center"
                      >
                        {product.name}
                        <button
                          onClick={() =>
                            setSelectedProducts(
                              selectedProducts.filter(
                                (p) => p.id !== product.id
                              )
                            )
                          }
                          className="ml-1 text-gray-500 hover:text-gray-700"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                </div>
              </div>
            )}

            {/* Popup Modal */}
            {showPopup && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
                <div className="bg-white rounded-lg shadow-xl w-full md:w-1/2  max-h-[80vh] flex flex-col">
                  {/* Modal Header */}
                  <div className="p-4 border-b border-gray-200 flex justify-between items-center">
                    <h3 className="text-lg font-medium">
                      Select{" "}
                      {appliesTo === "collection" ? "Categories" : "Products"}
                    </h3>
                    <button
                      onClick={() => setShowPopup(false)}
                      className="text-gray-500 hover:text-gray-700"
                    >
                      ×
                    </button>
                  </div>

                  {/* Search Bar */}
                  <div className="p-4 border-b border-gray-200">
                    <input
                      type="text"
                      placeholder={`Search ${appliesTo === "collection" ? "categories" : "products"
                        }...`}
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                  </div>

                  {/* Modal Content */}
                  <div className="flex-1 overflow-y-auto">
                    {appliesTo === "collection" ? (
                      <div className="divide-y divide-gray-200">
                        {[
                          "Bags and Sleeves",
                          "Recharge",
                          "Screen Protection",
                          "IPad Cases",
                          "Power Banks",
                        ]
                          .filter((category) =>
                            category
                              .toLowerCase()
                              .includes(searchQuery.toLowerCase())
                          )
                          .map((category) => (
                            <label
                              key={category}
                              className="flex items-center p-4 hover:bg-gray-50 cursor-pointer"
                            >
                              <input
                                type="checkbox"
                                checked={selectedCategories.includes(category)}
                                onChange={() => {
                                  if (selectedCategories.includes(category)) {
                                    setSelectedCategories(
                                      selectedCategories.filter(
                                        (c) => c !== category
                                      )
                                    );
                                  } else {
                                    setSelectedCategories([
                                      ...selectedCategories,
                                      category,
                                    ]);
                                  }
                                }}
                                className="w-4 h-4 border-gray-300 rounded text-primary focus:ring-primary"
                              />
                              <span className="ml-3">{category}</span>
                            </label>
                          ))}
                      </div>
                    ) : (
                      <div className="divide-y divide-gray-200">
                        {[

                          { id: 1, name: 'Risskov - iPad Pro 11" (M4 2024) - Tan', price: '₹692578.32' },
                          { id: 2, name: 'London Pro - iPad Pro 13" (M4 2024) - Black', price: '₹503349.27' },
                          { id: 3, name: 'Nordborg - 15" - Hunter Dark', price: '₹1147106.50' },
                          { id: 4, name: 'Svendborg - 16" - Tan', price: '₹16.39' },
                          { id: 5, name: 'Lynge - iPhone 16e - Tan', price: '₹566425.62' }
                        ]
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
                                checked={selectedProducts.some(
                                  (p) => p.id === product.id
                                )}
                                onChange={() => {
                                  if (
                                    selectedProducts.some(
                                      (p) => p.id === product.id
                                    )
                                  ) {
                                    setSelectedProducts(
                                      selectedProducts.filter(
                                        (p) => p.id !== product.id
                                      )
                                    );
                                  } else {
                                    setSelectedProducts([
                                      ...selectedProducts,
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
                              </div>
                            </label>
                          ))}
                      </div>
                    )}
                  </div>

                  {/* Modal Footer */}
                  <div className="p-4 border-t border-gray-200 flex justify-end">
                    <button
                      onClick={() => setShowPopup(false)}
                      className="black-button"
                    >
                      Done
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
          {/* Pricing Section */}
          <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
            <h6 className="block mb-2 text-grey600 text-[14px] font-semibold">
              Minimum purchase requirements
            </h6>

            <div className="w-full flex items-center">
              <input
                type="radio"
                id="NoRequirement"
                checked={requirementType === "none"}
                onChange={() => setRequirementType("none")}
                className="w-4 h-4 border-gray-300 rounded"
              />
              <label
                htmlFor="NoRequirement"
                className="ml-2 text-grey600 text-[14px]"
              >
                No minimum requirements
              </label>
            </div>

            <div className="w-full flex items-center">
              <input
                type="radio"
                id="isMinAmount"
                checked={requirementType === "amount"}
                onChange={() => setRequirementType("amount")}
                className="w-4 h-4 border-gray-300 rounded"
              />
              <label
                htmlFor="isMinAmount"
                className="ml-2 text-grey600 text-[14px]"
              >
                Minimum purchase amount (₹)
              </label>
            </div>

            {requirementType === "amount" && (
              <div className="ml-6">
                <div className="relative">
                  <span className="absolute left-3 top-3 text-grey600">₹</span>
                  <input
                    type="number"
                    id="minAmount"
                    placeholder="0.00"
                    value={minAmount}
                    onChange={(e) => setMinAmount(e.target.value)}
                    min="0"
                    step="0.01"
                    className="w-full text-grey600 rounded-xl pl-8 pr-4 py-[10px] border-grey300 border-[1px] placeholder-gray-500 focus:outline-none"
                  />
                </div>
                <h6 className="text-[12px] text-gray-500 mt-1">
                  Customer must spend at least this amount.
                </h6>
              </div>
            )}

            <div className="w-full flex items-center">
              <input
                type="radio"
                id="isMinQuantity"
                checked={requirementType === "quantity"}
                onChange={() => setRequirementType("quantity")}
                className="w-4 h-4 border-gray-300 rounded"
              />
              <label
                htmlFor="isMinQuantity"
                className="ml-2 text-grey600 text-[14px]"
              >
                Minimum quantity of items
              </label>
            </div>

            {requirementType === "quantity" && (
              <div className="ml-6">
                <input
                  type="number"
                  id="minQuantity"
                  placeholder="0"
                  value={minQuantity}
                  onChange={(e) => setMinQuantity(e.target.value)}
                  min="1"
                  step="1"
                  className="w-full text-grey600 rounded-xl px-4 py-[10px] border-grey300 border-[1px] placeholder-gray-500 focus:outline-none"
                />
                <h6 className="text-[12px] text-gray-500 mt-1">
                  Customer must purchase at least this many items.
                </h6>
              </div>
            )}
          </div>
          {/* Pricing Section */}
          <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4 relative">
            <h6 className="block mb-2 text-grey600 text-[14px] font-semibold">Countries</h6>

            {/* All Countries Option */}
            <div className="w-full flex items-center">
              <input
                type="radio"
                id="allCustomers"
                name="eligibility"
                checked={eligibilityOption === "all"}
                onChange={() => setEligibilityOption("all")}
                className="w-4 h-4 border-gray-300 rounded"
              />
              <label htmlFor="allCustomers" className="ml-2 text-grey600 text-[14px]">
                All Countries
              </label>
            </div>

            {/* Selected Countries Option */}
            <div className="w-full flex items-center">
              <input
                type="radio"
                id="selectedCountries"
                name="eligibility"
                checked={eligibilityOption === "selectedCountries"}
                onChange={() => setEligibilityOption("selectedCountries")}
                className="w-4 h-4 border-gray-300 rounded"
              />
              <label htmlFor="selectedCountries" className="ml-2 text-grey600 text-[14px]">
                Selected Countries
              </label>
            </div>

            {/* Shipping Rates Option */}
            <div className="w-full flex items-center">
              <input
                type="radio"
                id="shippingRates"
                name="eligibility"
                checked={eligibilityOption === "shippingRates"}
                onChange={() => setEligibilityOption("shippingRates")}
                className="w-4 h-4 border-gray-300 rounded"
              />
              <label htmlFor="shippingRates" className="ml-2 text-grey600 text-[14px]">
                Shipping Rates
              </label>
            </div>

            {/* Only show popup for Selected Countries and Shipping Rates */}
            {(eligibilityOption === "selectedCountries" || eligibilityOption === "shippingRates") && (
              <div className="ml-6">
                <div
                  className="w-full text-grey600 rounded-xl px-4 py-[10px] border-grey300 border-[1px] cursor-pointer"
                  onClick={() => setShowSegmentPopup(true)}
                >
                  {customerSegmentValue || "Select customer segments"}
                </div>
                <h6 className="text-[12px] text-gray-500 mt-1">
                  {eligibilityOption === "selectedCountries"
                    ? "Choose which countries are eligible."
                    : "Exclude shipping rates over a certain amount."}
                </h6>
              </div>
            )}

            {/* Segment Popup */}
            {showSegmentPopup && (
              <>
                <div
                  className="fixed inset-0 bg-black bg-opacity-50 z-40"
                  onClick={() => setShowSegmentPopup(false)}
                ></div>
                <div className="fixed inset-0 flex items-center justify-center z-50">
                  <div className="bg-white rounded-lg shadow-xl w-1/2 max-w-full max-h-[80vh] overflow-auto">
                    <div className="p-4 border-b border-gray-200">
                      <h3 className="text-lg font-medium">Select Customer Segment</h3>
                    </div>
                    <div className="divide-y divide-gray-200">
                      {[
                        "Customers who have purchased more than once",
                        "Abandoned checkouts in the last 30 days",
                        "Email Subscribers",
                        "Customers who haven't purchased",
                      ].map((name) => (
                        <div
                          key={name}
                          className="p-4 hover:bg-gray-50 cursor-pointer"
                          onClick={() => {
                            setCustomerSegmentValue(name);
                            setShowSegmentPopup(false);
                          }}
                        >
                          {name}
                        </div>
                      ))}
                    </div>
                    <div className="flex me-4 gap-2 justify-end p-4 border-t border-gray-200">
                      <button className="gray-button" onClick={() => setShowSegmentPopup(false)}>
                        Cancel
                      </button>
                      <button className="black-button" onClick={() => setShowSegmentPopup(false)}>
                        Save
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Pricing Section */}
          <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
            <h6 className="block mb-2 text-grey600 text-[14px] font-semibold">
              Maximum discount uses
            </h6>

            {/* Option 1 */}
            <div className="w-full flex items-center">
              <input
                type="radio"
                id="limitOneUse"
                name="maxDiscountUse"
                checked={maxDiscountUseOption === "none"}
                onChange={() => setMaxDiscountUseOption("none")}
                className="w-4 h-4 border-gray-300 rounded"
              />
              <label
                htmlFor="limitOneUse"
                className="ml-2 text-grey600 text-[14px]"
              >
                Limit to one use per customer
              </label>
            </div>

            {/* Option 2 */}
            <div className="w-full flex items-center">
              <input
                type="radio"
                id="limitByAmount"
                name="maxDiscountUse"
                checked={maxDiscountUseOption === "amount"}
                onChange={() => setMaxDiscountUseOption("amount")}
                className="w-4 h-4 border-gray-300 rounded"
              />
              <label
                htmlFor="limitByAmount"
                className="ml-2 text-grey600 text-[14px]"
              >
                Limit number of times this discount can be used in total
              </label>
            </div>

            {/* Conditional Input if amount selected */}
            {maxDiscountUseOption === "amount" && (
              <div className="ml-6">
                <div className="relative">
                  <input
                    type="number"
                    placeholder="Enter limit"
                    value={minAmount}
                    onChange={(e) => setMinAmount(e.target.value)}
                    min="1"
                    step="1"
                    className="w-full text-grey600 rounded-xl px-4 py-[10px] border-grey300 border-[1px] placeholder-gray-500 focus:outline-none"
                  />
                </div>
                <h6 className="text-[12px] text-gray-500 mt-1">
                  Set how many times this discount can be used in total.
                </h6>
              </div>
            )}
          </div>

          {/* Pricing Section */}
          <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
            <h6 className="block mb-2 text-grey600 text-[14px] font-semibold">
              Combinations
              <p className="mt-2 font-normal">
                <span className="text-grey600 text-[14px] font-semibold">
                  87YTKH8PFBQR
                </span>{" "}
                can be combined with:
              </p>
            </h6>

            {/* Product Discounts */}
            <div className="w-full flex items-start">
              <input
                type="radio"
                id="productDiscounts"
                name="discountCombinations" // Same name for radio group
                checked={selectedCombination === "product"}
                onChange={() => setSelectedCombination("product")}
                className="w-4 h-4 mt-1 border-gray-300 rounded"
              />
              <label
                htmlFor="productDiscounts"
                className="ml-2 text-grey600 text-[14px]"
              >
                <span className="font-medium">Product discounts</span>
                <p className="text-gray-500 text-[13px] mt-1">
                  1 Product Discount is set to combine. If an item is eligible
                  for multiple product discounts, only the largest will apply.
                </p>
              </label>
            </div>

            {/* Order Discounts */}
            <div className="w-full flex items-start">
              <input
                type="radio"
                id="orderDiscounts"
                name="discountCombinations" // Same name for radio group
                checked={selectedCombination === "order"}
                onChange={() => setSelectedCombination("order")}
                className="w-4 h-4 mt-1 border-gray-300 rounded"
              />
              <label
                htmlFor="orderDiscounts"
                className="ml-2 text-grey600 text-[14px]"
              >
                <span className="font-medium">Order discounts</span>
                <p className="text-gray-500 text-[13px] mt-1">
                  Applies to the entire order after product discounts are
                  applied.
                </p>
              </label>
            </div>

            {/* Shipping Discounts */}

          </div>
        </div>

        {/* Sidebar Section */}
        <div className="flex flex-col md:col-span-4 col-span-12 gap-5">
          {/* <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
            <CustomerCreateOrder />
          </div> */}

          {/* Markets Section */}
          <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-2">
            <div className="notes flex justify-between">
              <h6 className="block mb-2 text-grey600 text-[14px] font-semibold">
                GWZEJYJ6HAQ1
                <p>Code</p>
              </h6>

              <EditOutlinedIcon
                // onClick={() => setIsMarketsModalOpen(true)}
                className="cursor-pointer"
              />
            </div>
            <h6 className="block mb-2 text-grey600 text-[14px] font-semibold">
              Type
            </h6>
            <p className="text-[14px] mb-0  text-black">Free Shipping</p>
            <h6 className="block mb-2 text-grey600 text-[14px] font-semibold">
              Details
            </h6>
            <p className="text-[14px] mb-1 text-black">
              For Online Store
              <p>No minimum purchase requirement</p>
              <p>All customers</p>
              <p>No usage limits</p>
              <p>Can’t combine with other discounts</p>
              <p>Active from Apr 25</p>
            </p>
          </div>

          <div className="w-full flex relative justify-end gap-2  mb-2 mt-2 max-w-lg">
            <button className="gray-button">Discard</button>
            <button className="save-button">Save Discount</button>
          </div>
        </div>
      </div>

      {/* Markets Modal */}
    </div>
  );
};

export default FreeShipping;
