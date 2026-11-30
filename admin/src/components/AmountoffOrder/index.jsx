import { useState } from "react";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import Modal from "@mui/material/Modal";
// import CustomerCreateOrder from "../sharedComponents/CustomerCreateOrder";
import Box from "@mui/material/Box";
import SearchMarket from "../../sharedComponents/SearchMarket";

import SearchComponent from "../../sharedComponents/SearchComponent";

const AmountoffOrder = () => {
  const [NoRequirement, setNoRequirement] = useState(false);
  const [productDiscounts, setProductDiscounts] = useState(false);
  const [orderDiscounts, setOrderDiscounts] = useState(false);
  const [shippingDiscounts, setShippingDiscounts] = useState(false);
  const [specificCustomerGroups, setSpecificCustomerGroups] = useState(false);
  const [allCustomers, setAllCustomers] = useState(false);
  const [customerSegment, setCustomerSegment] = useState(false);
  const [specificCustomersValue, setSpecificCustomersValue] = useState(false);
  const [customerSegmentValue, setCustomerSegmentValue] = useState(false);
  const [specificCustomers, setSpecificCustomers] = useState(false);

  const [CustomerGroupSearch, setCustomerGroupSearch] = useState(false);

  const [isOpen, setIsOpen] = useState(false);
  const [isMinAmount, setIsMinAmount] = useState(false);
  const [minAmount, setMinAmount] = useState("");
  const [isMinQuantity, setIsMinQuantity] = useState(false);
  const [minQuantity, setMinQuantity] = useState("");
  const [price, setPrice] = useState("");
  const [isFirstOrder, setisFirstOrder] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState();
  const [isChargeTax, setIsChargeTax] = useState(false);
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
              Amount Off Order
            </h6>
            <div className="flex justify-between items-center">
              <label
                htmlFor="price"
                className="block mb-2 mt-4 text-grey600 text-[14px] font-semibold"
              >
                Discount in (%)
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
              Customer buys
            </h6>

            <div className="flex flex-col lg:flex-row gap-4 w-full">
              {/* Payment Method Dropdown */}
              <div className="w-full lg:w-2/3">
                <select
                  id="payment-method"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-md px-4 py-[12px] text-gray-700"
                >
                  <option value="gpay">Percentage</option>
                  <option value="paypal">Fixed Amount</option>
                </select>
              </div>
              {/* Discount Input */}
              <div className="w-full lg:w-1/3">
                <input
                  type="text"
                  id="price"
                  maxLength={100}
                  value={price}
                  placeholder="%"
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full text-grey600 px-4 py-[10px] border-grey300 border-[1px] rounded-[4px] placeholder-gray-500 focus:outline-none"
                />
              </div>
            </div>
            <div className="w-full ">
              <h6 className="block mb-2 text-grey600 text-[14px] font-semibold">
                Applies To
              </h6>
              <select
                id="payment-method"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-md px-4 py-[12px] text-gray-700"
              >
                <option value="gpay">Specific Collection</option>
                <option value="paypal">Specific Products</option>
              </select>
            </div>
            <div className="w-full">
              <SearchComponent />
            </div>
            <div className="w-full flex items-center">
              <input
                type="radio"
                id="isFirstOrder"
                checked={isFirstOrder}
                onChange={(e) => setisFirstOrder(e.target.checked)}
                className="w-4 h-4 border-gray-300 rounded "
              />
              <label
                htmlFor="isFirstOrder"
                className="ml-2 text-grey600 text-[14px]"
              >
                Once Per Order
                <br />
                <span>
                  {" "}
                  If not selected, the amount will be taken off each eligible
                  item in an order.
                </span>
              </label>
            </div>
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
                checked={NoRequirement}
                onChange={(e) => {
                  setNoRequirement(e.target.checked);
                  // Uncheck other options if "No requirements" is selected
                  if (e.target.checked) {
                    setIsMinAmount(false);
                    setIsMinQuantity(false);
                  }
                }}
                className="w-4 h-4 border-gray-300 rounded "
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
                checked={isMinAmount}
                onChange={(e) => {
                  setIsMinAmount(e.target.checked);
                  // Uncheck "No requirements" if this is selected
                  if (e.target.checked) {
                    setNoRequirement(false);
                  }
                }}
                className="w-4 h-4 border-gray-300 rounded "
              />
              <label
                htmlFor="isMinAmount"
                className="ml-2 text-grey600 text-[14px]"
              >
                Minimum purchase amount (₹)
              </label>
            </div>

            {isMinAmount && (
              <div className="ml-6">
                <input
                  type="number"
                  id="minAmount"
                  placeholder="₹0.00"
                  value={minAmount}
                  onChange={(e) => setMinAmount(e.target.value)}
                  className="w-full text-grey600 rounded-xl px-4 py-[10px] border-grey300 border-[1px] placeholder-gray-500 focus:outline-none"
                />
                <h6 className="text-[12px] text-gray-500 mt-1">
                  Applies only to selected collections.
                </h6>
              </div>
            )}

            <div className="w-full flex items-center">
              <input
                type="radio"
                id="isMinQuantity"
                checked={isMinQuantity}
                onChange={(e) => {
                  setIsMinQuantity(e.target.checked);
                  // Uncheck "No requirements" if this is selected
                  if (e.target.checked) {
                    setNoRequirement(false);
                  }
                }}
                className="w-4 h-4 border-gray-300 rounded"
              />
              <label
                htmlFor="isMinQuantity"
                className="ml-2 text-grey600 text-[14px]"
              >
                Minimum quantity of items
              </label>
            </div>

            {isMinQuantity && (
              <div className="ml-6">
                <input
                  type="number"
                  id="minQuantity"
                  placeholder="0"
                  value={minQuantity}
                  onChange={(e) => setMinQuantity(e.target.value)}
                  className="w-full text-grey600 rounded-xl px-4 py-[10px] border-grey300 border-[1px] placeholder-gray-500 focus:outline-none"
                />
                <h6 className="text-[12px] text-gray-500 mt-1">
                  Applies only to selected collections.
                </h6>
              </div>
            )}
          </div>
          {/* Pricing Section */}
          <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
            <h6 className="block mb-2 text-grey600 text-[14px] font-semibold">
              Eligibility
            </h6>
            <span>Redeemable on all sales channels you have set up</span>

            <div className="w-full flex items-center">
              <input
                type="radio"
                id="allCustomers"
                checked={allCustomers}
                onChange={(e) => {
                  setAllCustomers(e.target.checked);
                  // Uncheck other options if "All customers" is selected
                  if (e.target.checked) {
                    setCustomerSegment(false);
                    setSpecificCustomers(false);
                  }
                }}
                className="w-4 h-4 border-gray-300 rounded "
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
                checked={customerSegment}
                onChange={(e) => {
                  setCustomerSegment(e.target.checked);
                  // Uncheck "All customers" if this is selected
                  if (e.target.checked) {
                    setAllCustomers(false);
                  }
                }}
                className="w-4 h-4 border-gray-300 rounded "
              />
              <label
                htmlFor="customerSegment"
                className="ml-2 text-grey600 text-[14px]"
              >
                Specific customer segments
              </label>
            </div>

            {customerSegment && (
              <div className="ml-6">
                <input
                  type="text" // Changed from number to text since this is likely for segment names
                  id="customerSegmentInput"
                  placeholder="Enter segment names"
                  value={customerSegmentValue}
                  onChange={(e) => setCustomerSegmentValue(e.target.value)}
                  className="w-full text-grey600 rounded-xl px-4 py-[10px] border-grey300 border-[1px] placeholder-gray-500 focus:outline-none"
                />
                <h6 className="text-[12px] text-gray-500 mt-1">
                  Applies only to selected customer segments.
                </h6>
              </div>
            )}

            <div className="w-full flex items-center">
              <input
                type="radio"
                id="specificCustomers"
                checked={specificCustomers}
                onChange={(e) => {
                  setSpecificCustomers(e.target.checked);
                  // Uncheck "All customers" if this is selected
                  if (e.target.checked) {
                    setAllCustomers(false);
                  }
                }}
                className="w-4 h-4 border-gray-300 rounded "
              />
              <label
                htmlFor="specificCustomers"
                className="ml-2 text-grey600 text-[14px]"
              >
                Specific customers
              </label>
            </div>

            {specificCustomers && (
              <div className="ml-6">
                <input
                  type="text" // Changed from number to text since this is likely for customer names/emails
                  id="specificCustomersInput"
                  placeholder="Enter customer emails"
                  value={specificCustomersValue}
                  onChange={(e) => setSpecificCustomersValue(e.target.value)}
                  className="w-full text-grey600 rounded-xl px-4 py-[10px] border-grey300 border-[1px] placeholder-gray-500 focus:outline-none"
                />
                <h6 className="text-[12px] text-gray-500 mt-1">
                  Applies only to selected customers.
                </h6>
              </div>
            )}
            <SearchComponent />
          </div>
          {/* Pricing Section */}

          {/* Pricing Section */}
          <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
            <h6 className="block mb-2 text-grey600 text-[14px] font-semibold">
              Minimum purchase requirements
            </h6>

            <div className="w-full flex items-center">
              <input
                type="radio" // Changed from checkbox to radio for better UX
                id="NoRequirement"
                checked={NoRequirement}
                onChange={(e) => {
                  setNoRequirement(true);
                  setIsMinAmount(false);
                  setIsMinQuantity(false);
                  setMinAmount("");
                  setMinQuantity("");
                }}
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
                type="radio" // Changed from checkbox to radio
                id="isMinAmount"
                checked={isMinAmount}
                onChange={(e) => {
                  setIsMinAmount(true);
                  setNoRequirement(false);
                }}
                className="w-4 h-4 border-gray-300 rounded "
              />
              <label
                htmlFor="isMinAmount"
                className="ml-2 text-grey600 text-[14px]"
              >
                Minimum purchase amount (₹)
              </label>
            </div>

            {isMinAmount && (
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
                type="radio" // Changed from checkbox to radio
                id="isMinQuantity"
                checked={isMinQuantity}
                onChange={(e) => {
                  setIsMinQuantity(true);
                  setNoRequirement(false);
                }}
                className="w-4 h-4 border-gray-300 rounded"
              />
              <label
                htmlFor="isMinQuantity"
                className="ml-2 text-grey600 text-[14px]"
              >
                Minimum quantity of items
              </label>
            </div>

            {isMinQuantity && (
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
                checked={productDiscounts}
                onChange={(e) => setProductDiscounts(e.target.checked)}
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
                checked={orderDiscounts}
                onChange={(e) => setOrderDiscounts(e.target.checked)}
                className="w-4 h-4 mt-1 border-gray-300 rounded "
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
            <div className="w-full flex items-start">
              <input
                type="radio"
                id="shippingDiscounts"
                checked={shippingDiscounts}
                onChange={(e) => setShippingDiscounts(e.target.checked)}
                className="w-4 h-4 mt-1 border-gray-300 rounded "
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
            </div>

            {/* Specific Customer Groups (conditional) */}

            <div className="ml-6 pl-4 border-l-2 border-gray-200">
              {/* <div className="w-full flex items-center mb-2">
        <input
          type="radio"
          id="specificCustomerGroups"
          checked={specificCustomerGroups}
          onChange={(e) => setSpecificCustomerGroups(e.target.checked)}
          className="w-4 h-4 border-gray-300 rounded"
        />
       
      </div> */}
            </div>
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
            <button className="black-button">Save Discount</button>
          </div>
        </div>
      </div>

      {/* Markets Modal */}
    </div>
  );
};

export default AmountoffOrder;
