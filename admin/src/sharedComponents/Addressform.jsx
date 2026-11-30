import React, { useState, useRef, useEffect } from "react";
import Modal from "react-modal";
import Select from "react-select";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useSetter } from "../hooks/setter";
import { useSetterRow } from "../hooks/setterRow";
import { countryListApi, stateListApi, cityListApi, updateAddressApi } from "../constant/url";
import CloseIcon from "@mui/icons-material/Close";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import EditIcon from '@mui/icons-material/Edit';
Modal.setAppElement("#root");

const validationSchema = Yup.object().shape({
  first_name: Yup.string().required("First name is required"),
  last_name: Yup.string(),
  email: Yup.string()
    .email("Invalid email address")
    .required("Email is required"),
  phone_number: Yup.string()
    .required("Phone number is required")
    .matches(/^[0-9]{10}$/, "Phone number must be 10 digits"),
  pincode: Yup.string()
    .required("Pincode is required")
    .matches(/^[0-9]{6}$/, "Pincode must be 6 digits"),
  country: Yup.object().required("Country is required"),
  state: Yup.object().required("State is required"),
  city: Yup.object().required("City is required"),
  address: Yup.string().required("Address is required"),
});

export default function Addressform({ onAddressChange, no_content, setNewaddress, element, initialValues ,handleCustomerSelect=undefined, addAddress=false}) {
  const { callSetter } = useSetter();
  const { callSetterRow } = useSetterRow();
  const [searchText, setSearchText] = useState("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [countryOptions, setCountryOptions] = useState([]);
  const [stateOptions, setStateOptions] = useState([]);
  const [cityOptions, setCityOptions] = useState([]);
  const [customers, setCustomers] = useState([]);
  const dropdownRef = useRef(null);
  const [showManualStateInput, setShowManualStateInput] = useState(false);
  const [showManualCityInput, setShowManualCityInput] = useState(false);
  const [manualState, setManualState] = useState("");
  const [manualCity, setManualCity] = useState("");

  useEffect(() => {
    const initializeFormValues = async () => {
      if (initialValues) {
        const formattedValues = { ...initialValues };
        if (initialValues.country && countryOptions.length > 0) {
          const country = countryOptions.find(c => c.label === initialValues.country);
          if (country) {
            formattedValues.country = country;
            const states = await getStateList(country.value);
            if (initialValues.state) {
              const state = states.find(s => s.label === initialValues.state);
              if (state) {
                formattedValues.state = state;
                const cities = await getCityList(state.value);
                if (initialValues.city) {
                  const city = cities.find(c => c.label === initialValues.city);
                  if (city) {
                    formattedValues.city = city;
                  }
                }
              }
            }
          }
        }

        formik.setValues(formattedValues);
      }
    };

    initializeFormValues();
  }, [initialValues, countryOptions]);

  const formik = useFormik({
    initialValues: {
      first_name: initialValues?.first_name || "",
      last_name: initialValues?.last_name || "",
      email: initialValues?.email || "",
      phone_number: initialValues?.phone_number || "",
      pincode: initialValues?.pincode || "",
      country: initialValues?.country || null,
      state: initialValues?.state || null,
      city: initialValues?.city || null,
      address: initialValues?.address || "",
      aportment: initialValues?.aportment || undefined
    },
    validationSchema,
    onSubmit: async (values) => {
      const isEdit = !!initialValues?.id;
      if (isEdit) {
        const newEntry = {
          ...values,
          country: values.country?.label || "",
          state: values.state?.label || "",
          city: values.city?.label || ""
        };
        const url = isEdit
          ? `${updateAddressApi}/${initialValues?.id}` : null;
        const response = await callSetterRow({
          url,
          bodyData: newEntry,
        });
        
        if(response?.status)
        {
           toast.success(response?.msg);
           setIsModalOpen(false);
          formik.resetForm();
          if(handleCustomerSelect)
          {
            handleCustomerSelect()
          }
        }
       
      }
      else {
        handleAddCustomer(values);
      }



    },
  });

  useEffect(() => {
    getCountryList();
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleClickOutside = (event) => {
    if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
      setIsDropdownOpen(false);
    }
  };

  const getDetailFromPincode = async (pincode) => {
    if (pincode.length !== 6) return;

    try {
      const response = await axios.get(`https://api.postalpincode.in/pincode/${pincode}`);
      const data = response?.data?.[0];

      if (data?.Status === "Success") {
        const postOffice = data.PostOffice?.[0];
        if (!postOffice) return;

        const country = countryOptions.find(c => c.label === postOffice.Country);

        if (country) {
          const states = await getStateList(country.value);
          const state = states.find(s => s.label === postOffice.State);

          if (state) {
            const cities = await getCityList(state.value);
            const city = cities.find(c => c.label === postOffice.District);

            formik.setValues({
              ...formik.values,
              pincode,
              country,
              state,
              city: city || null
            });
          }
        }
      }
    } catch (error) {
      console.error("Failed to fetch pincode details:", error);
    }
  };

  const getCountryList = async () => {
    try {
      const response = await callSetter({
        url: countryListApi,
        bodyData: {}
      });
      if (response?.status) {
        const formattedData = response.data.country.map(country => ({
          value: country?.id,
          label: country?.name
        }));
        setCountryOptions(formattedData);
      }
    } catch (error) {
      console.error("Failed to fetch country list:", error);
    }
  };

  const getStateList = async (countryId) => {
    try {
      const response = await callSetter({
        url: `${stateListApi}/${countryId}`,
        bodyData: {}
      });

      if (response?.status) {
        const formattedData = response.data.state.map(state => ({
          value: state?.id,
          label: state?.name
        }));
        setStateOptions(formattedData);
        return formattedData;
      }
      return [];
    } catch (error) {
      console.error("Failed to fetch state list:", error);
      return [];
    }
  };

  const getCityList = async (stateId) => {
    try {
      const response = await callSetter({
        url: `${cityListApi}/${stateId}`,
        bodyData: {}
      });
      if (response?.status) {
        const formattedData = response.data.state.map(city => ({
          value: city?.id,
          label: city?.name
        }));
        setCityOptions(formattedData);
        return formattedData;
      }
      return [];
    } catch (error) {
      console.error("Failed to fetch city list:", error);
      return [];
    }
  };

  const handleAddCustomer = (values) => {
    const newEntry = {
      ...values,
      country: values.country?.label || "",
      state: values.state?.label || "",
      city: values.city?.label || ""
    };

    setCustomers([...customers, newEntry]);
    setSelectedCustomer(newEntry);

    if (onAddressChange){ 
      onAddressChange(newEntry)
    };
    setIsModalOpen(false);
    setSearchText("");
    if (setNewaddress) setNewaddress(false);
  };

  const filteredCustomers = customers.filter(customer =>
    customer.first_name.toLowerCase().includes(searchText.toLowerCase())
  );

  const stateOptionsWithOthers = [
    ...stateOptions,
    { value: "others", label: "Others" }
  ];

  const cityOptionsWithOthers = [
    ...cityOptions,
    { value: "others", label: "Others" }
  ];

  const handleStateChange = (selectedOption) => {
    if (selectedOption.value === "others") {
      setShowManualStateInput(true);
      formik.setFieldValue("state", null);
    } else {
      setShowManualStateInput(false);
      formik.setFieldValue("state", selectedOption);
      formik.setFieldValue("city", null);
      getCityList(selectedOption.value);
    }
  };

  const handleCityChange = (selectedOption) => {
    if (selectedOption.value === "others") {
      setShowManualCityInput(true);
      formik.setFieldValue("city", null);
    } else {
      setShowManualCityInput(false);
      formik.setFieldValue("city", selectedOption);
    }
  };

  const handleManualStateSave = () => {
    if (manualState.trim()) {
      formik.setFieldValue("state", { value: manualState.toLowerCase(), label: manualState });
      setShowManualStateInput(false);
      setManualState("");
    }
  };

  const handleManualCitySave = () => {
    if (manualCity.trim()) {
      formik.setFieldValue("city", { value: manualCity.toLowerCase(), label: manualCity });
      setShowManualCityInput(false);
      setManualCity("");
    }
  };

  return (
    <div>
      <div className="bg-primary rounded-xl flex flex-col gap-4 relative">
        {no_content ? null : (
          <>
            <label htmlFor="customerSearch" className="block mb-0 text-grey600 text-[14px] font-semibold">
              Address
            </label>
            <p>The primary address of this customer</p>
          </>
        )}

        <div ref={dropdownRef} className="relative">
          {element ? (
            <div onClick={() => {
              setIsModalOpen(true);
              setIsDropdownOpen(false);
            }}>{element}</div>
          ) : (
            no_content ? (
              <div
                className="text-blue-400 cursor-pointer"
                onClick={() => {
                  setIsModalOpen(true);
                  setIsDropdownOpen(false);
                }}
              >
              {addAddress?' + Add address':<EditIcon />}
                
              </div>
            ) : (
              <div
                className="px-4 py-[10px] mt-2 mb-2 text-blue-400 cursor-pointer"
                onClick={() => {
                  setIsModalOpen(true);
                  setIsDropdownOpen(false);
                }}
              >
                + Add address
              </div>
            )
          )}
          {isDropdownOpen && (
            <div className="absolute w-full bg-white border rounded-lg shadow-lg mt-1 z-50">
              <ul className="max-h-40 overflow-y-auto">
                {filteredCustomers.length > 0 ? (
                  filteredCustomers.map(customer => (
                    <li
                      key={customer.id}
                      className="p-2 hover:bg-gray-100 cursor-pointer"
                      onClick={() => {
                        setSelectedCustomer(customer);
                        setIsDropdownOpen(false);
                        setSearchText("");
                      }}
                    >
                      {customer.first_name}
                    </li>
                  ))
                ) : (
                  <li
                    className="p-2 text-blue-500 cursor-pointer hover:bg-gray-100"
                    onClick={() => {
                      setIsModalOpen(true);
                      setIsDropdownOpen(false);
                    }}
                  >
                    {'+ Add Customer'}
                  </li>
                )}
              </ul>
            </div>
          )}
        </div>
      </div>

      <Modal
        isOpen={isModalOpen}
        onRequestClose={() => setIsModalOpen(false)}
        className="flex items-center justify-center shadow-xl h-screen w-screen fixed inset-0 z-50"
        overlayClassName="fixed inset-0 bg-black bg-opacity-50 z-40"
      >
        <div className="bg-white rounded-xl shadow-lg w-1/2 mx-auto relative">
          <div className="flex justify-between items-center bg-[#F3F3F3] rounded-t-lg p-4">
            <h2 className="text-[18px] font-bold">Add default address</h2>
            <CloseIcon
              onClick={() => {
                setIsModalOpen(false);
                formik.resetForm();
              }}
              className="cursor-pointer"
            />
          </div>

          <form onSubmit={formik.handleSubmit}>
            <div className="mt-4 p-4 bg-white rounded-lg shadow-md overflow-x-hidden overflow-y-auto h-[60vh]">
              <div className="w-full flex mb-4">
                <div className="w-1/2 pr-2">
                  <label className="block text-gray-600 font-medium">First Name*</label>
                  <input
                    type="text"
                    name="first_name"
                    value={formik.values.first_name}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    className={`w-full px-4 py-2 border rounded-xl border-gray-300 focus:ring-2 focus:ring-blue-500 focus:outline-none ${formik.touched.first_name && formik.errors.first_name ? "border-red" : ""
                      }`}
                  />
                  {formik.touched.first_name && formik.errors.first_name && (
                    <div className="text-red text-sm mt-1">{formik.errors.first_name}</div>
                  )}
                </div>

                <div className="w-1/2 pl-2">
                  <label className="block text-gray-600 font-medium">Last Name</label>
                  <input
                    type="text"
                    name="last_name"
                    value={formik.values.last_name}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    className="w-full px-4 py-2 border rounded-xl border-gray-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="w-full flex mb-4">
                <div className="w-1/2 pr-2">
                  <label className="block text-gray-600 font-medium">Pincode*</label>
                  <input
                    type="text"
                    name="pincode"
                    value={formik.values.pincode}
                    onChange={async (e) => {
                      formik.handleChange(e);
                      const pincode = e.target.value;
                      if (pincode.length === 6) {
                        await getDetailFromPincode(pincode);
                      }
                    }}
                    onBlur={formik.handleBlur}
                    className={`w-full px-4 py-2 border rounded-xl border-gray-300 focus:ring-2 focus:ring-blue-500 focus:outline-none ${formik.touched.pincode && formik.errors.pincode ? "border-red" : ""
                      }`}
                  />
                  {formik.touched.pincode && formik.errors.pincode && (
                    <div className="text-red text-sm mt-1">{formik.errors.pincode}</div>
                  )}
                </div>

                <div className="w-1/2 pl-2">
                  <label className="block text-gray-600 font-medium">Country*</label>
                  <Select
                    options={countryOptions}
                    value={formik.values.country}
                    onChange={(selectedOption) => {
                      formik.setFieldValue("country", selectedOption);
                      formik.setFieldValue("state", null);
                      formik.setFieldValue("city", null);
                      getStateList(selectedOption.value);
                    }}
                    onBlur={() => formik.setFieldTouched("country", true)}
                    className={`w-full ${formik.touched.country && formik.errors.country ? "border-red" : ""
                      }`}
                  />
                  {formik.touched.country && formik.errors.country && (
                    <div className="text-red text-sm mt-1">{formik.errors.country}</div>
                  )}
                </div>
              </div>

              <div className="w-full flex mb-4">
                <div className="w-1/2 pr-2">
                  <label className="block text-gray-600 font-medium mb-1">State*</label>
                  {showManualStateInput ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={manualState}
                        onChange={(e) => setManualState(e.target.value)}
                        className="w-full px-4 py-2 border rounded-xl border-gray-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                        placeholder="Enter state name"
                      />
                      <button
                        type="button"
                        onClick={handleManualStateSave}
                        className="px-4 py-2 bg-blue-500 text-white rounded-xl"
                      >
                        Save
                      </button>
                    </div>
                  ) : (
                    <>
                      <Select
                        options={stateOptionsWithOthers}
                        value={formik.values.state}
                        onChange={handleStateChange}
                        onBlur={() => formik.setFieldTouched("state", true)}
                        className={`w-full ${formik.touched.state && formik.errors.state ? "border-red" : ""
                          }`}
                        placeholder="Select state"
                        isDisabled={!formik.values.country}
                      />
                      {formik.touched.state && formik.errors.state && (
                        <div className="text-red text-sm mt-1">{formik.errors.state}</div>
                      )}
                    </>
                  )}
                </div>

                <div className="w-1/2 pl-2">
                  <label className="block text-gray-600 font-medium mb-1">City*</label>
                  {showManualCityInput ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={manualCity}
                        onChange={(e) => setManualCity(e.target.value)}
                        className="w-full px-4 py-2 border rounded-xl border-gray-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                        placeholder="Enter city name"
                      />
                      <button
                        type="button"
                        onClick={handleManualCitySave}
                        className="px-4 py-2 bg-blue-500 text-white rounded-xl"
                      >
                        Save
                      </button>
                    </div>
                  ) : (
                    <>
                      <Select
                        options={cityOptionsWithOthers}
                        value={formik.values.city}
                        onChange={handleCityChange}
                        onBlur={() => formik.setFieldTouched("city", true)}
                        className={`w-full ${formik.touched.city && formik.errors.city ? "border-red" : ""
                          }`}
                        placeholder="Select city"
                        isDisabled={!formik.values.state}
                      />
                      {formik.touched.city && formik.errors.city && (
                        <div className="text-red text-sm mt-1">{formik.errors.city}</div>
                      )}
                    </>
                  )}
                </div>
              </div>

              <div className="w-full mb-4">
                <label className="block text-gray-600 font-medium">Address*</label>
                <input
                  type="text"
                  name="address"
                  value={formik.values.address}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className={`w-full px-4 py-2 border rounded-xl border-gray-300 focus:ring-2 focus:ring-blue-500 focus:outline-none ${formik.touched.address && formik.errors.address ? "border-red" : ""
                    }`}
                />
                {formik.touched.address && formik.errors.address && (
                  <div className="text-red text-sm mt-1">{formik.errors.address}</div>
                )}
              </div>

              <div className="w-full mb-4">
                <label className="block text-gray-600 font-medium">Apartment, suite, etc</label>
                <input
                  type="text"
                  name="aportment"
                  value={formik.values.aportment}
                  onChange={formik.handleChange}
                  className="w-full px-4 py-2 border rounded-xl border-gray-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div className="w-full flex mb-4">
                <div className="w-1/2 pr-2">
                  <label className="block text-gray-600 font-medium">Email*</label>
                  <input
                    type="email"
                    name="email"
                    value={formik.values.email}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    className={`w-full px-4 py-2 border rounded-xl border-gray-300 focus:ring-2 focus:ring-blue-500 focus:outline-none ${formik.touched.email && formik.errors.email ? "border-red" : ""
                      }`}
                  />
                  {formik.touched.email && formik.errors.email && (
                    <div className="text-red text-sm mt-1">{formik.errors.email}</div>
                  )}
                </div>

                <div className="w-1/2 pl-2">
                  <label className="block text-gray-600 font-medium">Phone*</label>
                  <input
                    type="tel"
                    name="phone_number"
                    value={formik.values.phone_number}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    className={`w-full px-4 py-2 border rounded-xl border-gray-300 focus:ring-2 focus:ring-blue-500 focus:outline-none ${formik.touched.phone_number && formik.errors.phone_number ? "border-red" : ""
                      }`}
                  />
                  {formik.touched.phone_number && formik.errors.phone_number && (
                    <div className="text-red text-sm mt-1">{formik.errors.phone_number}</div>
                  )}
                </div>
              </div>

              <div className="w-full flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setIsModalOpen(false);
                    formik.resetForm();
                  }}
                  className="px-4 py-2 bg-gray-300 text-gray-700 rounded-xl hover:bg-gray-400"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-500 text-white rounded-xl hover:bg-blue-600"
                >
                  Save
                </button>
              </div>
            </div>
          </form>
        </div>
      </Modal>
    </div>
  );
}