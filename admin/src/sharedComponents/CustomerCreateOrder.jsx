import React, { useState, useRef, useEffect } from "react";
import Modal from "react-modal";
import CloseIcon from "@mui/icons-material/Close";
import AddCustomer from "../pages/AddCustomer";
import Addressform from "../sharedComponents/Addressform";
import { useSetterRow } from "../hooks/setterRow";
import { createUserAddressApi } from "../constant/url";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

Modal.setAppElement("#root");

export default function CustomerCreateOrder({
  onCustomerSelect,
  customersData,
  selectedCustomer: propSelectedCustomer,
  addresses = {},
  onAddressSelect,
  fetchUserList = {},
  type = null,
  addAddress=false
}) {
  // State management
  const { callSetterRow } = useSetterRow();
  const [searchText, setSearchText] = useState("");
  const [isSameAsBilling, setIsSameAsBilling] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [localSelectedCustomer, setLocalSelectedCustomer] = useState(propSelectedCustomer || null);
  const [customers, setCustomers] = useState(customersData || []);
  const [showAddressForm, setShowAddressForm] = useState(false);

  // Address states
  const [selectedShippingAddress, setSelectedShippingAddress] = useState(null);
  const [selectedBillingAddress, setSelectedBillingAddress] = useState(null);
  const [newShippingAddress, setNewShippingAddress] = useState(null);
  const [newBillingAddress, setNewBillingAddress] = useState(null);

  const dropdownRef = useRef(null);

  // Address options from props
  const addressOptions = addresses?.userAddresses?.map(address => ({
    id: address.id,
    first_name: address.first_name || localSelectedCustomer?.fname,
    last_name: address.last_name || localSelectedCustomer?.lname,
    phone_number: address.phone_number || localSelectedCustomer?.phone,
    address: address.address,
    city: address.city,
    state: address.state,
    pincode: address.pincode,
    email: address.email,
    country: address.country
  })) || [];

  // Notify parent when addresses change
  useEffect(() => {
    if (onAddressSelect) {
      const shippingAddressId = selectedShippingAddress?.id || newShippingAddress?.id;
      const billingAddressId = isSameAsBilling
        ? shippingAddressId
        : selectedBillingAddress?.id || newBillingAddress?.id;

      onAddressSelect({
        shippingAddressId,
        billingAddressId,

      });
    }
  }, [
    selectedShippingAddress,
    selectedBillingAddress,
    newShippingAddress,
    newBillingAddress,
    isSameAsBilling
  ]);

  // Sync with prop changes
  useEffect(() => {
    setCustomers(customersData || []);
  }, [customersData]);

  useEffect(() => {
    if (propSelectedCustomer) {
      setLocalSelectedCustomer(propSelectedCustomer);
    }
  }, [propSelectedCustomer]);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Customer search functionality
  const filteredCustomers = customers.filter(customer =>
    customer.fname.toLowerCase().includes(searchText.toLowerCase()) ||
    customer.lname.toLowerCase().includes(searchText.toLowerCase()) ||
    customer.email.toLowerCase().includes(searchText.toLowerCase()) ||
    `${customer.fname} ${customer.lname}`.toLowerCase().includes(searchText.toLowerCase()) ||
    customer.phone.includes(searchText)
  );

  const handleCustomerSelect = (customer) => {
    setLocalSelectedCustomer(customer);
    setIsDropdownOpen(false);
    setSearchText(`${customer.fname} ${customer.lname}`);
    if (type) {
      setShowAddressForm(false);
    }
    else
    {
     setShowAddressForm(true); 
    }


    if (onCustomerSelect) {
      onCustomerSelect(customer);
    }
  };

  const handleAddCustomerSuccess = (newCustomer) => {
    //setCustomers(prev => [...prev, newCustomer]);
    //xxxxxxxxhandleCustomerSelect(newCustomer);
    setIsModalOpen(false);
  };

  const handleShippingAddressChange = async (address) => {
    const addressRes = await callSetterRow({
      url: createUserAddressApi,
      bodyData: { ...address, user_id: propSelectedCustomer?.id },
    });

    if (addressRes.status) {
      handleCustomerSelect(propSelectedCustomer)
    }
    setNewShippingAddress(address);
    if (isSameAsBilling) {
      setNewBillingAddress(address);
    }
  };

  const handleBillingAddressChange = (address) => {
    setNewBillingAddress(address);
  };

  const handleShippingAddressSelect = (address) => {
    setSelectedShippingAddress(address);
    if (isSameAsBilling) {
      setSelectedBillingAddress(address);
    }
  };

  const handleBillingAddressSelect = (address) => {
    setSelectedBillingAddress(address);
  };

  const handleSameAsBillingChange = (e) => {
    const checked = e.target.checked;
    setIsSameAsBilling(checked);
    if (checked) {
      setSelectedBillingAddress(selectedShippingAddress);
      setNewBillingAddress(newShippingAddress);
    }
  };

  return (
    <div className="space-y-4">
      
      {/* Customer Search Section */}
      <div className="bg-primary rounded-sm flex flex-col gap-4 relative">
        <div className="flex justify-between items-center">
          <label className="text-grey600 text-[14px] font-semibold">Customer</label>
          <button
            type="button"
            className="text-blue-500 cursor-pointer hover:text-gray-500 text-sm"
            onClick={() => setIsModalOpen(true)}
          >
            + Add Customer
          </button>
        </div>

        <div ref={dropdownRef} className="relative">
          <input
            type="text"
            value={searchText}
            onChange={(e) => {
              setSearchText(e.target.value);
              setIsDropdownOpen(true);
            }}
            onFocus={() => setIsDropdownOpen(true)}
            placeholder="Search by name or phone..."
            className="w-full text-grey600 px-4 py-[10px] border-grey300 border-[1px] rounded-[4px] placeholder-gray-500 focus:outline-none"
          />

          {isDropdownOpen && filteredCustomers.length > 0 && (
            <div className="absolute w-full bg-white border border-gray-200 rounded-lg shadow-lg mt-1 z-50 max-h-60 overflow-y-auto">
              {filteredCustomers.map((customer) => (
                <div
                  key={customer.id}
                  className="p-2 hover:bg-gray-100 cursor-pointer border-b border-gray-100 last:border-b-0"
                  onClick={() => handleCustomerSelect(customer)}
                >
                  <div className="font-medium">{customer.fname} {customer.lname}</div>
                  <div className="font-medium">{customer.email}</div>
                  <div className="text-sm text-gray-500">{customer.phone}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Customer Details Display */}
      {localSelectedCustomer && (
        <div className="mt-4 p-4 border rounded-lg bg-gray-50">
          <h3 className="text-[16px] font-semibold text-gray-700 mb-2">Customer Details</h3>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div><span className="font-medium">Name:</span> {localSelectedCustomer.fname} {localSelectedCustomer.lname}</div>
            <div><span className="font-medium">Phone:</span> {localSelectedCustomer.phone}</div>
            <div><span className="font-medium">Email:</span> {localSelectedCustomer.email || '-'}</div>
          </div>
        </div>
      )}

      {/* Address Management Section */}
      {showAddressForm && (
        <>
          {/* Shipping Address */}
          <div className="mt-6">
            <h3 className="text-[16px] font-semibold text-gray-700 mb-2">Shipping Address</h3>

            <div className="mb-4">
              <Addressform
                no_content={true}
                addAddress={addAddress}
                onAddressChange={handleShippingAddressChange}
                initialValues={localSelectedCustomer?.address ? {
                  first_name: localSelectedCustomer.fname,
                  last_name: localSelectedCustomer.lname,
                  phone_number: localSelectedCustomer.phone,
                  ...localSelectedCustomer.address,
                 
                } : null}
              />
            </div>

            {/* Shipping Address Options */}
            {addressOptions.length > 0 && (
              <div className="space-y-2 mb-4">

                {addressOptions.map(address => (
                  <div key={`shipping-${address.id}`} className="m-0">
                    <label className="flex items-center space-x-2">
                      <input
                        type="radio"
                        name="shippingAddress"
                        checked={selectedShippingAddress?.id === address.id}
                        onChange={() => handleShippingAddressSelect(address)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <div className="w-full text-sm p-2 bg-gray-50 rounded border border-gray-200">
                        <div><span className="font-medium">Name:</span> {address.first_name} {address.last_name}</div>
                        <div><span className="font-medium">Phone:</span> {address.phone_number}</div>
                        <div><span className="font-medium">Email:</span> {address.email}</div>
                        <div className="truncate"><span className="font-medium">Address:</span> {address.address}, {address.city}, {address.state} {address.pincode}, {address.country}</div>
                      </div>
                    </label>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Billing Address */}
          <label className="inline-flex items-center">
            <input
              type="checkbox"
              checked={isSameAsBilling}
              onChange={handleSameAsBillingChange}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <span className="ml-2 text-sm">Same as shipping address</span>
          </label>
          <div className="mt-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-[16px] font-semibold text-gray-700">Billing Address</h3>

            </div>

            {!isSameAsBilling && (
              <>


                {/* Billing Address Options */}
                {addressOptions.length > 0 && (
                  <div className="space-y-2">
                    {addressOptions.map(address => (
                      <div key={`billing-${address.id}`} className="m-0">
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="billingAddress"
                            checked={selectedBillingAddress?.id === address.id}
                            onChange={() => handleBillingAddressSelect(address)}
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          />
                          <div className="w-full text-sm p-2 bg-gray-50 rounded border border-gray-200">
                            <div><span className="font-medium">Name:</span> {address.first_name} {address.last_name}</div>
                            <div><span className="font-medium">Phone:</span> {address.phone_number}</div>
                            <div><span className="font-medium">Email:</span> {address.email}</div>
                            <div className="truncate"><span className="font-medium">Address:</span> {address.address}, {address.city}, {address.state} {address.pincode}, {address.country}</div>
                          </div>
                        </label>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </>
      )}

      {/* Add Customer Modal */}
      <Modal
        isOpen={isModalOpen}
        onRequestClose={() => setIsModalOpen(false)}
        style={{
          overlay: {
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            zIndex: 1000
          },
          content: {
            top: '50%',
            left: '50%',
            right: 'auto',
            bottom: 'auto',
            marginRight: '-50%',
            transform: 'translate(-50%, -50%)',
            maxWidth: '600px',
            width: '90%',
            padding: 0,
            borderRadius: '8px'
          }
        }}
      >
        <div className="bg-white rounded-lg overflow-hidden">
          <div className="flex justify-between items-center bg-gray-100 p-4">
            <h2 className="text-lg font-bold">Add New Customer</h2>
            <button
              onClick={() => setIsModalOpen(false)}
              className="text-gray-500 hover:text-gray-700"
            >
              <CloseIcon />
            </button>
          </div>
          <div className="p-4">
            <AddCustomer
              onSuccess={handleAddCustomerSuccess}
              no_address={true}
              no_customer={true}
              no_class={true}
              no_overview={true}
              onlyCustomer={true}
              fetchUserList={fetchUserList || (() => { })}
              userId={addresses}
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}