 
import { Add, Close } from "@mui/icons-material";
import { useEffect } from "react";
import MotionComp from "../../sharedComponents/MotionComp";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import ShippingTable from "../../components/ShippingTable";
import BackButton from '../../sharedComponents/BackButton';
import { useSetterRow } from '../../hooks/setterRow';
import { useSetter } from '../../hooks/setter';
import { createShippingChargesAPI, shippingListChargesAPI, updateShippingChargesAPI, deleteShippingChargesAPI } from '../../constant/url';
import Modal from "react-modal";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useFormik } from 'formik';
import * as Yup from 'yup';

const Shipping = () => {
  const [totalCount, setTotalCount] = useState();
  const { callSetterRow } = useSetterRow();
  const { callSetter } = useSetter();
  const navigate = useNavigate();
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [shippingList, setShippingList] = useState([]);
  const [shippingId, setShippingId] = useState(null);

  // Formik validation schema
  const validationSchema = Yup.object().shape({
    rateName: Yup.string()
      .required('Rate name is required')
      .matches(/^[a-zA-Z0-9\-_\s"]*$/, 'Only letters, numbers, -, _, space, and " are allowed')
      .max(100, 'Rate name must be at most 100 characters'),
    priceShipping: Yup.number()
      .required('Price is required')
      .min(0, 'Price cannot be negative')
      .typeError('Price must be a number'),
    deliveryDescription: Yup.string()
      .nullable()
      .max(100, 'Description must be at most 100 characters'),
  });

  const formik = useFormik({
    initialValues: {
      rateName: '',
      deliveryDescription: '',
      priceShipping: '',
      conditionalPricing: false,
      paymentMethod: '',
      deliveryType: '',
      minAmount: '',
      maxAmount: ''
    },
    validationSchema,
    onSubmit: async (values) => {
      if (values.conditionalPricing && Number(values.maxAmount) < Number(values.minAmount)) {
        toast.error("Maximum amount cannot be less than minimum amount");
        return;
      }
      console.log(values);
      const finalData = {
        name: values.rateName,
        price: values.priceShipping,
        description: values.deliveryDescription || undefined,
        cashOnDelivery: values.paymentMethod == '' ? null : values.paymentMethod === "COD",
        prepaid: values.paymentMethod === "prepaid",
        outOfState: values.deliveryType == '' ? null : values.deliveryType === "out-of-state",
        minPrice: values.conditionalPricing && values.minAmount > 0 ? values.minAmount : undefined,
        maxPrice: values.conditionalPricing && values.maxAmount > 0 ? values.maxAmount : undefined
      };

      const url = shippingId ? updateShippingChargesAPI : createShippingChargesAPI;
      const response = await callSetterRow({
        url,
        bodyData: shippingId ? { ...finalData, id: shippingId } : finalData,
      });

      if (response.status) {
        toast.success(response.msg);
        fetchShippingList();
        setIsImportModalOpen(false);
        formik.resetForm();
      }
    }
  });

  useEffect(() => {
    fetchShippingList();
  }, []);

  const fetchShippingList = async (params = {}) => {
    try {
      const { page = 1, limit = 10, search = "" } = params;

      const response = await callSetter({
        url: shippingListChargesAPI,
        bodyData: {
          page,
          limit,
          search,
        },
      });

      setTotalCount(response?.data?.count || 0);
      if (response?.status) {
        const formattedProducts = response.data.shippingCharges.map(shippingCharge => ({
          id: shippingCharge?.id,
          Name: shippingCharge?.charge_name,
          Description: shippingCharge?.delivery_description,
          Rate: shippingCharge?.price,
          cashOnDelivery: shippingCharge?.cash_on_delivery,
          maxOrderPrice: shippingCharge?.max_order_price,
          minOrderPrice: shippingCharge?.min_order_price,
          outOfState: shippingCharge?.out_of_state,
          prepaid: shippingCharge?.prepaid
        }));

        setShippingList(formattedProducts);
      } else {
        setShippingList([]);
      }
    } catch (err) {
      console.error("Error fetching shipping data:", err);
      toast.error("Failed to fetch shipping data");
    }
  };

  const onShippingDelete = async (data) => {
    const response = await callSetterRow({
      url: deleteShippingChargesAPI,
      bodyData: { id: data?.id },
    });

    if (response.status) {
      toast.success(response.msg);
      fetchShippingList();
    } else {
      toast.error(response.msg || "Failed to delete shipping rate");
    }
  }

  const handleEditShipping = (data) => {
    console.log(data, "RRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRR");
    setIsImportModalOpen(true);
    setShippingId(data?.id);

    formik.setValues({
      rateName: data?.Name || '',
      deliveryDescription: data?.Description || '',
      priceShipping: data?.Rate || '',
      minAmount: data?.minOrderPrice || '',
      maxAmount: data?.maxOrderPrice || '',
      conditionalPricing: Boolean(data?.maxOrderPrice || data?.minOrderPrice || data?.cashOnDelivery==false || data?.cashOnDelivery==true || data?.outOfState==false || data?.outOfState==true),
      paymentMethod: data?.cashOnDelivery ? "COD" : data?.prepaid ? "prepaid" : '',
      deliveryType: data?.outOfState ? "out-of-state" : data?.outOfState == 0 ? "in-state" : ''
    });
  }

  const resetFormAndClose = () => {
    formik.resetForm();
    setIsImportModalOpen(false);
    setShippingId(null);
  }

  return (
    <div className="w-full py-6 px-6 flex flex-col">
      {/* Header Section */}
      <div className="w-full flex md:flex-row flex-col justify-between md:items-center mb-6 mt-2 gap-2">
        <MotionComp direction={"left"} className="text-textPri font-bold text-[18px]">
          <div className="flex flex-row justify-end align-middle items-center gap-2">
            <BackButton />
            <h1 className="text-textPri font-bold text-[18px]"> Shipping</h1>
          </div>
        </MotionComp>

        {/* Buttons */}
        <div className="flex flex-row justify-end items-center gap-2">
          <button
            className="black-button"
            onClick={() => {
              setIsImportModalOpen(true);
              setShippingId(null);
              formik.resetForm();
            }}
          >
            <p className="text-base">Add Rate</p>
            <Add className="text-base" sx={{ fontSize: "20px" }} />
          </button>
        </div>
      </div>

      {/* Import Modal */}
      <Modal
        isOpen={isImportModalOpen}
        onRequestClose={resetFormAndClose}
        contentLabel="Shipping Rate Modal"
        className="bg-white w-[50vw] rounded-lg p-6 shadow-lg mx-auto mt-20 relative"
        overlayClassName="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-[1000]"
      >
        {/* Close Button (Top Right) */}
        <button
          onClick={resetFormAndClose}
          className="absolute top-3 right-3 text-gray-500 hover:text-black"
        >
          <Close fontSize="large" />
        </button>

        <h2 className="text-xl font-bold mt-0 mb-4">{shippingId ? 'Edit Rate' : 'Add Rate'}</h2>
        <form onSubmit={formik.handleSubmit}>
          <div className="w-full">
            <input
              type="text"
              id="rateName"
              name="rateName"
              maxLength={100}
              value={formik.values.rateName}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              placeholder="Custom Rate Name"
              className="w-full text-grey600 rounded-xl px-4 py-[10px] border-grey300 border-[1px] placeholder-gray-500 focus:outline-none"
            />
            {formik.touched.rateName && formik.errors.rateName ? (
              <div className="text-red text-sm">{formik.errors.rateName}</div>
            ) : null}
          </div>

          <div className="w-full mt-4">
            <input
              type="text"
              id="deliveryDescription"
              name="deliveryDescription"
              maxLength={100}
              value={formik.values.deliveryDescription}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              placeholder="Custom Delivery Description (optional)"
              className="w-full text-grey600 rounded-xl px-4 py-[10px] border-grey300 border-[1px] placeholder-gray-500 focus:outline-none"
            />
            {formik.touched.deliveryDescription && formik.errors.deliveryDescription ? (
              <div className="text-red text-sm">{formik.errors.deliveryDescription}</div>
            ) : null}
          </div>

          <div className="w-full mt-4">
            <input
              type="number"
              id="priceShipping"
              name="priceShipping"
              min="0"
              step="0.01"
              placeholder="Price"
              value={formik.values.priceShipping}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className="w-full text-grey600 rounded-xl px-4 py-[10px] border-grey300 border-[1px] placeholder-gray-500 focus:outline-none"
            />
            {formik.touched.priceShipping && formik.errors.priceShipping ? (
              <div className="text-red text-sm">{formik.errors.priceShipping}</div>
            ) : null}
          </div>

          {/* Conditional Pricing Section */}
          <div className="w-full flex justify-between items-center mt-5">
            <button
              type="button"
              onClick={() => formik.setFieldValue('conditionalPricing', !formik.values.conditionalPricing)}
              className={`text-blue-600 underline rounded-lg ${formik.values.conditionalPricing ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}
            >
              {formik.values.conditionalPricing ? 'Remove Conditional Shipping' : 'Add Conditional Shipping'}
            </button>
          </div>

          {formik.values.conditionalPricing && (
            <div className="bg-primary rounded-xl py-2 flex flex-col gap-4 mt-4">
              <div className="flex gap-4">
                <div className="w-full md:w-1/2">
                  <label className="text-sm mb-1 block">Payment Type</label>
                  <select
                    id="paymentMethod"
                    name="paymentMethod"
                    className="w-full bg-white border border-gray-300 rounded-md px-4 py-[12px] text-gray-700"
                    value={formik.values.paymentMethod}
                    onChange={formik.handleChange}
                  >
                    <option value="">Select</option>
                    <option value="prepaid">Prepaid</option>
                    <option value="COD">COD</option>
                  </select>
                  {formik.touched.paymentMethod && formik.errors.paymentMethod ? (
                    <div className="text-red text-sm">{formik.errors.paymentMethod}</div>
                  ) : null}
                </div>
                <div className="w-full md:w-1/2">
                  <label className="text-sm mb-1 block">Delivery Type</label>
                  <select
                    id="deliveryType"
                    name="deliveryType"
                    className="w-full bg-white border border-gray-300 rounded-md px-4 py-[12px] text-gray-700"
                    value={formik.values.deliveryType}
                    onChange={formik.handleChange}
                  >
                    <option value="">Select</option>
                    <option value="in-state">In-State</option>
                    <option value="out-of-state">Out of State</option>
                  </select>
                  {formik.touched.deliveryType && formik.errors.deliveryType ? (
                    <div className="text-red text-sm">{formik.errors.deliveryType}</div>
                  ) : null}
                </div>
              </div>
              <div className="flex gap-4">
                <div className="w-full md:w-1/2">
                  <label className="text-sm mb-1 block">Minimum Price</label>
                  <input
                    type="number"
                    id="minAmount"
                    name="minAmount"
                    min="0"
                    step="0.01"
                    value={formik.values.minAmount}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    placeholder="0.00"
                    className="w-full text-grey600 rounded-xl px-4 py-2 border border-grey300 focus:outline-none"
                  />
                  {formik.touched.minAmount && formik.errors.minAmount ? (
                    <div className="text-red text-sm">{formik.errors.minAmount}</div>
                  ) : null}
                </div>

                <div className="w-full md:w-1/2">
                  <label className="text-sm mb-1 block">Maximum Price</label>
                  <input
                    type="number"
                    id="maxAmount"
                    name="maxAmount"
                    min="0"
                    step="0.01"
                    value={formik.values.maxAmount}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    placeholder="0.00"
                    className="w-full text-grey600 rounded-xl px-4 py-2 border border-grey300 focus:outline-none"
                  />
                  {formik.touched.maxAmount && formik.errors.maxAmount ? (
                    <div className="text-red text-sm">{formik.errors.maxAmount}</div>
                  ) : null}
                </div>
              </div>
              <p className="text-sm">Leave minimum and maximum price blank if not applicable.</p>
            </div>
          )}

          <div className="border p-4 rounded mb-4 mt-4">
            <div className="mt-2 text-sm text-gray-700">
              {formik.values.conditionalPricing ? (
                <div>Conditional Shipping Applies</div>
              ) : (
                <div>Shipping charges will be applied on all orders if no condition is set.</div>
              )}
            </div>
          </div>

          {/* Modal Buttons */}
          <div className="flex justify-end mt-4 gap-2">
            <button
              type="button"
              className="gray-button"
              onClick={resetFormAndClose}
            >
              Cancel
            </button>
            <button type="submit" className="black-button">
              {shippingId ? 'Update Rate' : 'Add Rate'}
            </button>
          </div>
        </form>
      </Modal>

      <ShippingTable
        shippingList={shippingList || []}
        totalCount={totalCount}
        onShippingDelete={onShippingDelete}
        onRequestClose={handleEditShipping}
      // (data) => {
      // setIsImportModalOpen(!isImportModalOpen);
      // if (data) {

      //   setMinAmount(data?.minOrderPrice || 0);
      //   setMaxAmount(data?.maxOrderPrice || 0);
      //   setRateName(data?.Name || 0);
      //   setOutOfState(data?.outOfState);
      //   setCashOnDelivery(data?.cashOnDelivery);
      //   setPrepaid(data?.prepaid);
      //   setPriceShipping(data?.Rate);
      //   setDeliveryDescription(data?.Description);
      //   setConditionalPricing(data?.maxOrderPrice || data?.minOrderPrice)
      //   setShippingData(data);
      //   setShippingId(data?.id)

      // }
      // }
      // }
      />

      <ToastContainer />
    </div>
  );
};

export default Shipping;