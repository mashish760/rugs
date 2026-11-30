import { useState } from "react";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
const AmountoffOrder = () => {
  const [specificCustomersValue, setSpecificCustomersValue] = useState("");
  const [selectedCombination, setSelectedCombination] = useState("");
  const [showPopup, setShowPopup] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [eligibilityOption, setEligibilityOption] = useState("all");
  const [showSegmentPopup, setShowSegmentPopup] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [showCustomerPopup, setShowCustomerPopup] = useState(false);

  const [requirementType, setRequirementType] = useState("");

  const [customerSegmentValue, setCustomerSegmentValue] = useState("");

  const [appliesTo, setAppliesTo] = useState("");

  const [fixedAmountValue, setFixedAmountValue] = useState("");

  const [percentageValue, setPercentageValue] = useState("");

  const [maxAmount, setMaxAmount] = useState("");
  const [customerSearchQuery, setCustomerSearchQuery] = useState("");
  const [selectedCustomers, setSelectedCustomers] = useState([]);
  const [isMinQuantity, setIsMinQuantity] = useState(false);
  const [minOrderAmount, setMinOrderAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("1");
  const [discountCode, setDiscountCode] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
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
  //   exports.couponCodeStoreSchema = Joi.object({
  //   code: Joi.string().required(),
  //   type: Joi.string().valid("Fixed", "Percentage").required(),
  //   minOrderAmount: Joi.number().positive().required(),
  //   amount: Joi.number().positive().required(),
  //   maxAmount: Joi.number().positive().optional(),
  //   status: Joi.boolean().optional(),
  //   heading: Joi.string().required(),
  //   description: Joi.string().required(),
  //   startDate: Joi.string().required().custom((value, helpers) => {
  //     const date = new Date(value);
  //     if (isNaN(date.getTime())) {
  //       return helpers.error('any.invalid', { message: 'must be a valid date string (YYYY-MM-DD)' });
  //     }
  //     return value;
  //   }, 'Date validation'),
  //   endDate: Joi.string().required().custom((value, helpers) => {
  //     const date = new Date(value);
  //     if (isNaN(date.getTime())) {
  //       return helpers.error('any.invalid', { message: 'must be a valid date string (YYYY-MM-DD)' });
  //     }
  //     return value;
  //   }, 'Date validation'),
  //   imageId: Joi.number().positive().required(),
  // });
  const submitForm = () => {
    const fromData = {
      code: discountCode,
      type: paymentMethod,
      endDate: endDate,
      startDate: startDate,
      maxAmount: maxAmount,
      amount: fixedAmountValue,
      minOrderAmount: minOrderAmount,
    };
    console.log(fromData, "**********");
  };

  return (
    <div className="w-full flex flex-col">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        <div className="flex flex-col md:col-span-8 col-span-12 gap-5">
          {/* Products Section */}
          <div className="bg-primary rounded-xl py-5 px-5 flex flex-col ">
            <h6 className="block mb-2 text-grey600 text-[14px] font-semibold">
              Amount off products
            </h6>
            <div className="flex justify-between items-center">
              <label
                htmlFor="price"
                className="block mb-2 mt-4 text-grey600 text-[14px] font-semibold"
              >
                Discount Code
              </label>
              <h6
                className=" text-[#005BD3] text-[14px] hover:underline hover:cursor-pointer float-end"
                onClick={generateRandomCode}
              >
                Generate Random Code
              </h6>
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
              Customers must enter this code at checkout.
            </h6>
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

            {/* <div className="w-full">
              <h6 className="block mb-2 text-grey600 text-[14px] font-semibold">
                Applies To
              </h6>
              <select
                id="applies-to"
                value={appliesTo}
                onChange={(e) => setAppliesTo(e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-md px-4 py-[12px] text-gray-700 mb-3"
              >
                <option value="collection">Specific Category</option>
                <option value="products">Specific Products</option>
              </select>

             
              <button
                onClick={() => setShowPopup(true)}
                className="w-full text-left bg-white border border-gray-300 rounded-md px-4 py-[12px] text-gray-700 mb-3 hover:bg-gray-50"
              >
                {appliesTo === "collection"
                  ? selectedCategories.length > 0
                    ? `${selectedCategories.length} categories selected`
                    : "Select categtories"
                  : selectedProducts.length > 0
                  ? `${selectedProducts.length} products selected`
                  : "Select products"}
              </button>
            </div> */}

            <div className="flex flex-col lg:flex-row gap-4 w-full">
              {/* Discount Type Dropdown */}
              <div className="w-full lg:w-1/2">
                <input
                  type="date"
                  id="startDate"
                  maxLength={100}
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full text-grey600 rounded-xl px-4 py-[10px] border-grey300 border-[1px] placeholder-gray-500 focus:outline-none"
                />
              </div>
              <div className="w-full lg:w-1/2">
                <input
                  type="date"
                  id="endDate"
                  maxLength={100}
                  value={endDate}
                  placeholder="%"
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full text-grey600 px-4 py-[10px] border-grey300 border-[1px] rounded-[4px] placeholder-gray-500 focus:outline-none"
                />
              </div>
            </div>
            <div className="flex flex-col lg:flex-row gap-4 w-full">
              <div className="w-full lg:w-1/2">
                <input
                  type="number"
                  id="maxAmount"
                  maxLength={100}
                  value={maxAmount}
                  onChange={(e) => setMaxAmount(e.target.value)}
                  className="w-full text-grey600 rounded-xl px-4 py-[10px] border-grey300 border-[1px] placeholder-gray-500 focus:outline-none"
                />
              </div>
              <div className="w-full lg:w-1/2">
                <div className="relative">
                  <span className="absolute left-3 top-3 text-grey600">₹</span>
                  <input
                    type="number"
                    id="minOrderAmount"
                    placeholder="0.00"
                    value={minOrderAmount}
                    onChange={(e) => setMinOrderAmount(e.target.value)}
                    min="0"
                    step="0.01"
                    className="w-full text-grey600 rounded-xl pl-8 pr-4 py-[10px] border-grey300 border-[1px] placeholder-gray-500 focus:outline-none"
                  />
                </div>
                <h6 className="text-[12px] text-gray-500 mt-1">
                  Customer must spend at least this amount.
                </h6>
              </div>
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
                      placeholder={`Search ${
                        appliesTo === "collection" ? "categories" : "products"
                      }...`}
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                  </div>

                  {/* Modal Content */}
                  <div className="flex-1 overflow-y-auto ">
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
                          {
                            id: 1,
                            name: 'Risskov - iPad Pro 11" (M4 2024) - Tan',
                            price: "₹692578.32",
                          },
                          {
                            id: 2,
                            name: 'London Pro - iPad Pro 13" (M4 2024) - Black',
                            price: "₹503349.27",
                          },
                          {
                            id: 3,
                            name: 'Nordborg - 15" - Hunter Dark',
                            price: "₹1147106.50",
                          },
                          {
                            id: 4,
                            name: 'Svendborg - 16" - Tan',
                            price: "₹16.39",
                          },
                          {
                            id: 5,
                            name: "Lynge - iPhone 16e - Tan",
                            price: "₹566425.62",
                          },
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
                      className="black-button  px-6 py-2 "
                    >
                      Done
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
          {/* Pricing Section 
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
          </div>*/}
          {/* Pricing Section */}
          {/*<div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4 relative">
            <h6 className="block mb-2 text-grey600 text-[14px] font-semibold">
              Eligibility
            </h6>
            <span>Redeemable on all sales channels you have set up</span>

           
            <div className="w-full flex items-center">
              <input
                type="radio"
                id="allCustomers"
                name="eligibility"
                checked={eligibilityOption === "all"}
                onChange={() => setEligibilityOption("all")}
                className="w-4 h-4 border-gray-300 rounded"
              />
              <label
                htmlFor="allCustomers"
                className="ml-2 text-grey600 text-[14px]"
              >
                All customers
              </label>
            </div>
            <div className="w-full flex items-center">
              <input
                type="radio"
                id="customerSegment"
                name="eligibility"
                checked={eligibilityOption === "segment"}
                onChange={() => setEligibilityOption("segment")}
                className="w-4 h-4 border-gray-300 rounded"
              />
              <label
                htmlFor="customerSegment"
                className="ml-2 text-grey600 text-[14px]"
              >
                Specific customer segments
              </label>
            </div>

            {eligibilityOption === "segment" && (
              <div className="ml-6">
                <div
                  className="w-full text-grey600 rounded-xl px-4 py-[10px] border-grey300 border-[1px] cursor-pointer"
                  onClick={() => setShowSegmentPopup(true)}
                >
                  {customerSegmentValue || "Select customer segments"}
                </div>
                <h6 className="text-[12px] text-gray-500 mt-1">
                  Applies only to selected customer segments.
                </h6>
              </div>
            )}

            
            <div className="w-full flex items-center">
              <input
                type="radio"
                id="specificCustomers"
                name="eligibility"
                checked={eligibilityOption === "specific"}
                onChange={() => setEligibilityOption("specific")}
                className="w-4 h-4 border-gray-300 rounded"
              />
              <label
                htmlFor="specificCustomers"
                className="ml-2 text-grey600 text-[14px]"
              >
                Specific customers
              </label>
            </div>

            {eligibilityOption === "specific" && (
              <div className="ml-6">
                <div
                  className="w-full text-grey600 rounded-xl px-4 py-[10px] border-grey300 border-[1px] cursor-pointer"
                  onClick={() => setShowCustomerPopup(true)}
                >
                  {specificCustomersValue || "Select specific customers"}
                </div>
                <h6 className="text-[12px] text-gray-500 mt-1">
                  Applies only to selected customers.
                </h6>
              </div>
            )}

            
            {showSegmentPopup && (
              <>
                <div
                  className="fixed inset-0 bg-black bg-opacity-50 z-40"
                  onClick={() => setShowSegmentPopup(false)}
                ></div>
                <div className="fixed inset-0 flex items-center justify-center z-50">
                  <div className="bg-white rounded-lg shadow-xl w-1/2 max-w-full max-h-[80vh] overflow-auto">
                    <div className="p-4 border-b border-gray-200">
                      <h3 className="text-lg font-medium">
                        Select Customer Segment
                      </h3>
                    </div>
                    <div className="divide-y divide-gray-200">
                      {[
                        {
                          name: "Customers who have purchased more than once",
                          path: "#",
                        },
                        {
                          name: "Abandoned checkouts in the last 30 days",
                          path: "#",
                        },
                        {
                          name: "Email Subscribers",
                          path: "#",
                        },
                        {
                          name: "Customers who haven't purchased",
                          path: "#",
                        },
                      ].map((segment) => (
                        <div
                          key={segment.name}
                          className="p-4 hover:bg-gray-50 cursor-pointer"
                          onClick={() => {
                            setCustomerSegmentValue(segment.name);
                            setShowSegmentPopup(false);
                            // Use your router navigation here instead if using React Router
                            window.location.href = segment.path;
                          }}
                        >
                          {segment.name}
                        </div>
                      ))}
                    </div>
                    <div className="flex me-4 gap-2 justify-end">
                      <button
                        className="gray-button"
                        onClick={() => setShowSegmentPopup(false)}
                      >
                        Cancel
                      </button>
                      <button
                        className="save-button"
                        onClick={() => setShowSegmentPopup(false)}
                      >
                        Save
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}

           
            {showCustomerPopup && (
              <>
                <div
                  className="fixed inset-0 bg-black bg-opacity-50 z-40"
                  onClick={() => setShowCustomerPopup(false)}
                ></div>
                <div className="fixed inset-0 flex items-center justify-center z-50">
                  <div className="bg-white rounded-lg shadow-xl w-full md:w-1/2 max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
                    
                    <div className="p-4 border-b border-gray-200">
                      <h3 className="text-lg font-medium">Select Customer</h3>
                    </div>

                   
                    <div className="p-4 border-b border-gray-200">
                      <div className="relative">
                        <input
                          type="text"
                          placeholder="Search customers..."
                          value={customerSearchQuery}
                          onChange={(e) =>
                            setCustomerSearchQuery(e.target.value)
                          }
                          className="w-full px-4 py-2 pl-10 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary"
                        />
                        <svg
                          className="absolute left-3 top-3 h-4 w-4 text-gray-400"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                          />
                        </svg>
                      </div>
                    </div>

                   
                    <div className="flex-1 overflow-y-auto">
                      {[
                        {
                          id: 1,
                          name: "John Doe",
                          email: "john.doe@example.com",
                          path: "#",
                        },
                        {
                          id: 2,
                          name: "Jane Smith",
                          email: "jane.smith@example.com",
                          path: "#",
                        },
                        {
                          id: 3,
                          name: "Alex Wong",
                          email: "alex.wong@example.com",
                          path: "#",
                        },
                        {
                          id: 4,
                          name: "Sarah Johnson",
                          email: "sarah.johnson@example.com",
                          path: "#",
                        },
                        {
                          id: 5,
                          name: "Michael Brown",
                          email: "michael.brown@example.com",
                          path: "#",
                        },
                        {
                          id: 6,
                          name: "Emily Davis",
                          email: "emily.davis@example.com",
                          path: "#",
                        },
                      ]
                        .filter(
                          (customer) =>
                            customer.name
                              .toLowerCase()
                              .includes(customerSearchQuery.toLowerCase()) ||
                            customer.email
                              .toLowerCase()
                              .includes(customerSearchQuery.toLowerCase())
                        )
                        .map((customer) => (
                          <div
                            key={customer.id}
                            className={`p-4 hover:bg-gray-50 cursor-pointer flex items-center ${
                              selectedCustomers.some(
                                (c) => c.id === customer.id
                              )
                                ? "bg-blue-50"
                                : ""
                            }`}
                            onClick={() => {
                              if (
                                selectedCustomers.some(
                                  (c) => c.id === customer.id
                                )
                              ) {
                                setSelectedCustomers(
                                  selectedCustomers.filter(
                                    (c) => c.id !== customer.id
                                  )
                                );
                              } else {
                                setSelectedCustomers([
                                  ...selectedCustomers,
                                  customer,
                                ]);
                              }
                            }}
                          >
                            <input
                              type="checkbox"
                              checked={selectedCustomers.some(
                                (c) => c.id === customer.id
                              )}
                              onChange={() => {}}
                              className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
                            />
                            <div className="ml-3">
                              <div className="font-medium">{customer.name}</div>
                              <div className="text-gray-500 text-sm">
                                {customer.email}
                              </div>
                            </div>
                          </div>
                        ))}
                    </div>

                    
                    <div className="p-4 border-t border-gray-200 flex justify-between items-center">
                      <div className="text-sm text-gray-500">
                        {selectedCustomers.length} selected
                      </div>
                      <div className="flex gap-2">
                        <button
                          className="gray-button"
                          onClick={() => setShowCustomerPopup(false)}
                        >
                          Cancel
                        </button>
                        <button
                          className="black-button"
                          onClick={() => {
                            setSpecificCustomersValue(
                              selectedCustomers.map((c) => c.email).join(", ")
                            );
                            setShowCustomerPopup(false);
                          }}
                        >
                          Save
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div> */}
          {/* Pricing Section */}
          {/* <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4"> */}
          {/* <h6 className="block mb-2 text-grey600 text-[14px] font-semibold">
              Combinations
              <p className="mt-2 font-normal">
                <span className="text-grey600 text-[14px] font-semibold">
                  87YTKH8PFBQR
                </span>{" "}
                can be combined with:
              </p>
            </h6> */}

          {/* Product Discounts */}
          {/* <div className="w-full flex items-start">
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
            </div> */}

          {/* Order Discounts */}
          {/* <div className="w-full flex items-start">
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
            </div> */}

          {/* Shipping Discounts */}
          {/* <div className="w-full flex items-start">
              <input
                type="radio"
                id="shippingDiscounts"
                name="discountCombinations" // Same name for radio group
                checked={selectedCombination === "shipping"}
                onChange={() => setSelectedCombination("shipping")}
                className="w-4 h-4 mt-1 border-gray-300 rounded"
              />
              <label
                htmlFor="shippingDiscounts"
                className="ml-2 text-grey600 text-[14px]"
              >
                <span className="font-medium">Shipping discounts</span>
                <p className="text-gray-500 text-[13px] mt-1">
                  Applies to shipping costs after order discounts are applied.
                </p>
              </label>
            </div> */}
          {/* </div> */}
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
            <p className="text-[14px] mb-0  text-black">Amount off products</p>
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
            <button className="black-button" onClick={submitForm}>
              Save Discount
            </button>
          </div>
        </div>
      </div>

      {/* Markets Modal */}
    </div>
  );
};

export default AmountoffOrder;
