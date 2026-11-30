 
import { Add, Close } from "@mui/icons-material";
import { useEffect } from "react";
import MotionComp from "../../sharedComponents/MotionComp";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import WarehouseTable from "../../components/WarehouseTable";
import BackButton from '../../sharedComponents/BackButton';
import { useSetterRow } from '../../hooks/setterRow';
import { useSetter } from '../../hooks/setter';
import { createWarehouseAPI, warehouseListAPI, updateeWarehouseAPI, deleteWarehouseAPI, stateListApi, cityListApi } from '../../constant/url';
import Modal from "react-modal";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const Warehouse = () => {
  const [totalCount, setTotalCount] = useState(0);
  const { callSetterRow } = useSetterRow();
  const { callSetter } = useSetter();
  const navigate = useNavigate();
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [warehouse, setWarehouse] = useState([]);
  const [shippingData, setShippingData] = useState(null);
  const [name, setName] = useState("");
  const [pin, setPin] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [id, setId] = useState("");
  const [address, setAddress] = useState("");
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [selectedState, setSelectedState] = useState(null);
  const [selectedCity, setSelectedCity] = useState(null);
  const [isFetchingCities, setIsFetchingCities] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({
    name: false,
    state: false,
    city: false,
    pin: false,
    phone: false,
    email: false,
    address: false
  });

  const validateForm = () => {
    const newErrors = {
      name: !name.trim(),
      state: !selectedState,
      city: !selectedCity,
      pin: !pin || !/^\d{6}$/.test(pin),
      phone: !phone || !/^\d{10}$/.test(phone),
      email: !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email),
      address: !address.trim() || address.length < 10
    };

    setErrors(newErrors);

    if (Object.values(newErrors).some(error => error)) {
      // if (newErrors.name) toast.error("Warehouse name is required");
      // if (newErrors.state) toast.error("State is required");
      // if (newErrors.city) toast.error("City is required");
      // if (newErrors.pin) toast.error("Valid 6-digit PIN code is required");
      // if (newErrors.phone) toast.error("Valid 10-digit phone number is required");
      // if (newErrors.address) toast.error("Address must be at least 10 characters");
      return false;
    }
    return true;
  };

  const fetchStates = async () => {
    try {
      const response = await callSetter({ url: `${stateListApi}/102`, bodyData: {} });
      setStates(response.data?.state || []);
    } catch (error) {
      console.error("Error fetching states:", error);
      toast.error("Failed to load states");
    }
  };

  const fetchCities = async (stateId) => {
    if (!stateId) {
      setCities([]);
      setSelectedCity(null);
      return;
    }

    setIsFetchingCities(true);
    try {
      const response = await callSetter({
        url: `${cityListApi}/${stateId}`,
        bodyData: {}
      });
      setCities(response.data?.state || []);
      return response.data?.state || [];
    } catch (error) {
      console.error("Error fetching cities:", error);
      setCities([]);
      return [];
    } finally {
      setIsFetchingCities(false);
    }
  };

  useEffect(() => {
    fetchStates();
    fetchShippingList();
  }, []);

  useEffect(() => {
    if (selectedState) {
      fetchCities(selectedState.id);
    }
  }, [selectedState]);

  useEffect(() => {
    const setupFormData = async () => {
      if (shippingData) {
        setName(shippingData.name || "");
        setPin(shippingData.pin || "");
        setPhone(shippingData.phone || "");
        setEmail(shippingData.email || "");
        setAddress(shippingData.address || "");
        setId(shippingData.id || "");

        const state = states.find(s => s.name === shippingData.state);
        if (state) {
          setSelectedState(state);
          const fetchedCities = await fetchCities(state.id);
          const city = fetchedCities.find(c => c.name === shippingData.city);
          if (city) {
            setSelectedCity(city);
          }
        }
      }
    };

    setupFormData();
  }, [shippingData, states]);

  const fetchShippingList = async (params = {}) => {
    try {
      const { page = 1, limit = 10, search = "", status = "All", flag = "all" } = params;

      const response = await callSetter({
        url: warehouseListAPI,
        bodyData: {
          page,
          limit,
          search,
        },
      });
      setTotalCount(response?.data?.totalRecords || 0);
      if (response?.status) {
        const formattedwarehouses = response.data.warehouses.map(warehouse => {
          return {
            id: warehouse?.id,
            name: warehouse?.name,
            city: warehouse?.city,
            state: warehouse?.state,
            pin: warehouse?.pin,
            phone: warehouse?.phone,
            email: warehouse?.email,
            address: warehouse?.address
          }
        });
        setWarehouse(formattedwarehouses);
      } else {
        setWarehouse([]);
      }
    } catch (err) {
      console.error("Error fetching product data:", err);
    }
  };

  const addWarehouse = async () => {
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const url = id ? updateeWarehouseAPI : createWarehouseAPI;
      const finalData = {
        name,
        cityId: selectedCity?.id || "",
        stateId: selectedState?.id || "",
        pin,
        phone,
        email,
        address
      };
      const response = await callSetterRow({
        url,
        bodyData: id ? { ...finalData, id } : finalData,
      });
      if (response.status) {
        toast.success(response.msg);
        fetchShippingList();
        setIsImportModalOpen(false);
        resetForm();
      }
    } catch (error) {
      toast.error("An error occurred while saving");
    } finally {
      setIsSubmitting(false);
    }
  };

  const onShippingDelete = async (data) => {
    const url = deleteWarehouseAPI;
    const finalData = {
      id: data?.id
    };
    const response = await callSetterRow({
      url,
      bodyData: finalData,
    });
    if (response.status) {
      toast.success(response.msg);
      fetchShippingList();
    }
  };

  const resetForm = () => {
    setShippingData(null);
    setName("");
    setPin("");
    setPhone("");
    setEmail("");
    setAddress("");
    setId("");
    setSelectedState(null);
    setSelectedCity(null);
    setErrors({
      name: false,
      state: false,
      city: false,
      pin: false,
      phone: false,
      email:false,
      address: false
    });
  };

  const handleModalClose = () => {
    setIsImportModalOpen(false);
    resetForm();
  };

  return (
    <div className="w-full py-6 px-6 flex flex-col">
      <ToastContainer />

      {/* Header Section */}
      <div className="w-full flex md:flex-row flex-col justify-between md:items-center mb-6 mt-2 gap-2">
        <MotionComp direction={"left"} className="text-textPri font-bold text-[18px]">
          <div className="flex flex-row justify-end align-middle items-center gap-2">
            <BackButton />
            <h1 className="text-textPri font-bold text-[18px]"> Warehouse</h1>
          </div>
        </MotionComp>

        {/* Buttons */}
        <div className="flex flex-row justify-end items-center gap-2">
          <button
            className="black-button"
            onClick={() => setIsImportModalOpen(true)}
          >
            <p className="text-base">Add Warehouse</p>
            <Add className="text-base" sx={{ fontSize: "20px" }} />
          </button>
        </div>
      </div>

      {/* Warehouse Modal */}
      <Modal
        isOpen={isImportModalOpen}
        onRequestClose={handleModalClose}
        className="flex items-center justify-center shadow-xl h-screen w-screen fixed inset-0 z-50"
        overlayClassName="fixed inset-0 bg-black bg-opacity-50 z-40"
      >
        <div className="bg-white rounded-xl shadow-lg w-1/2 mx-auto relative">
          <div className="flex justify-between items-center bg-[#F3F3F3] rounded-t-lg p-4">
            <h2 className="text-[18px] font-bold">
              {id ? "Edit Warehouse" : "Add Warehouse"}
            </h2>
            <Close onClick={handleModalClose} className="cursor-pointer" />
          </div>

          <div className="mt-4 p-4 bg-white rounded-lg shadow-md overflow-x-hidden overflow-y-auto h-[60vh]">
            <div className="grid grid-cols-1 gap-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-600 font-medium">
                    Warehouse Name <span className="text-red">*</span>
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={`w-full px-4 py-2 border rounded-xl ${errors.name ? 'border-red' : 'border-gray-300'} focus:ring-2 focus:ring-blue-500 focus:outline-none`}
                    placeholder="e.g. Main Warehouse"
                  />
                  {errors.name && <p className="text-red text-sm mt-1">This field is required</p>}
                </div>
                <div>
                  <label className="block text-gray-600 font-medium">
                    PIN Code <span className="text-red">*</span>
                  </label>
                  <input
                    type="text"
                    value={pin}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, '').slice(0, 6);
                      setPin(value);
                      setErrors({ ...errors, pin: false });
                    }}
                    className={`w-full px-4 py-2 border rounded-xl ${errors.pin ? 'border-red' : 'border-gray-300'} focus:ring-2 focus:ring-blue-500 focus:outline-none`}
                    placeholder="e.g. 226022"
                  />
                  {errors.pin && <p className="text-red text-sm mt-1">Valid 6-digit PIN required</p>}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-600 font-medium">
                    State <span className="text-red">*</span>
                  </label>
                  <select
                    value={selectedState?.id || ""}
                    onChange={(e) => {
                      const state = states.find(s => s.id === parseInt(e.target.value));
                      setSelectedState(state || null);
                      setErrors({ ...errors, state: false, city: false });
                    }}
                    className={`w-full px-4 py-2 border rounded-xl ${errors.state ? 'border-red' : 'border-gray-300'} focus:ring-2 focus:ring-blue-500 focus:outline-none`}
                  >
                    <option value="">Select State</option>
                    {states.map((state) => (
                      <option key={state.id} value={state.id}>
                        {state.name}
                      </option>
                    ))}
                  </select>
                  {errors.state && <p className="text-red text-sm mt-1">This field is required</p>}
                </div>
                <div>
                  <label className="block text-gray-600 font-medium">
                    City <span className="text-red">*</span>
                  </label>
                  <select
                    value={selectedCity?.id || ""}
                    onChange={(e) => {
                      const city = cities.find(c => c.id === parseInt(e.target.value));
                      setSelectedCity(city || null);
                      setErrors({ ...errors, city: false });
                    }}
                    className={`w-full px-4 py-2 border rounded-xl ${errors.city ? 'border-red' : 'border-gray-300'} focus:ring-2 focus:ring-blue-500 focus:outline-none`}
                    disabled={!selectedState || isFetchingCities}
                  >
                    <option value="">Select City</option>
                    {cities.map((city) => (
                      <option key={city.id} value={city.id}>
                        {city.name}
                      </option>
                    ))}
                  </select>
                  {isFetchingCities && <p className="text-sm text-gray-500">Loading cities...</p>}
                  {errors.city && <p className="text-red text-sm mt-1">This field is required</p>}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-600 font-medium">
                    Email <span className="text-red">*</span>
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setErrors({ ...errors, email: false });
                    }}
                    className={`w-full px-4 py-2 border rounded-xl ${errors.email ? 'border-red' : 'border-gray-300'} focus:ring-2 focus:ring-blue-500 focus:outline-none`}
                    placeholder="e.g. example@domain.com"
                  />
                  {errors.email && <p className="text-red text-sm mt-1">Valid email required</p>}
                </div>
                <div>
                  <label className="block text-gray-600 font-medium">
                    Phone Number <span className="text-red">*</span>
                  </label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, '').slice(0, 10);
                      setPhone(value);
                      setErrors({ ...errors, phone: false });
                    }}
                    className={`w-full px-4 py-2 border rounded-xl ${errors.phone ? 'border-red' : 'border-gray-300'} focus:ring-2 focus:ring-blue-500 focus:outline-none`}
                    placeholder="e.g. 8521479635"
                  />
                  {errors.phone && <p className="text-red text-sm mt-1">Valid 10-digit number required</p>}
                </div>
              </div>

              <div>
                <label className="block text-gray-600 font-medium">
                  Address <span className="text-red">*</span>
                </label>
                <textarea
                  value={address}
                  onChange={(e) => {
                    setAddress(e.target.value);
                    setErrors({ ...errors, address: false });
                  }}
                  className={`w-full px-4 py-2 border rounded-xl ${errors.address ? 'border-red' : 'border-gray-300'} focus:ring-2 focus:ring-blue-500 focus:outline-none`}
                  placeholder="e.g. Eldeco Corporate Tower, Vipin Khand, Gomti Nagar, Lucknow"
                  rows={3}
                />
                {errors.address && <p className="text-red text-sm mt-1">Address must be at least 10 characters</p>}
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={handleModalClose}
                className="gray-button"
              >
                Cancel
              </button>
              <button
                onClick={addWarehouse}
                className="black-button"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Processing..." : (id ? "Update" : "Save")}
              </button>
            </div>
          </div>
        </div>
      </Modal>

      <WarehouseTable
        rows={warehouse}
        totalCount={totalCount}
        setTotalCount={setTotalCount}
        shippingList={warehouse}
        fetchShippingList={fetchShippingList}
        onShippingDelete={onShippingDelete}
        onRequestClose={(data) => {
          setIsImportModalOpen(!isImportModalOpen);
          if (data) {
            setShippingData({
              id: data.id,
              name: data.name,
              city: data.city,
              state: data.state,
              pin: data.pin,
              phone: data.phone,
              email: data.email,
              address: data.address
            });
          } else {
            resetForm();
          }
        }}
      />
    </div>
  );
};

export default Warehouse;