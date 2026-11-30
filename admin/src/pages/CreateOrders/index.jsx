import { useState, useEffect } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import MotionComp from "../../sharedComponents/MotionComp";
import CustomerCreateOrder from "../../sharedComponents/CustomerCreateOrder";
import BackButton from "../../sharedComponents/BackButton";
import { useSetter } from "../../hooks/setter";
import { useSetterRow } from "../../hooks/setterRow";
import SearchComponent from "../../sharedComponents/SearchComponent";
import {
  userListApi,
  paymentMethodsAPI,
  addressAndalBanceAPI,
  fetchCalculationAPI,
  createOrderAPI,
  checkShippingVailabilityAPI,
} from "../../constant/url";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useNavigate } from "react-router-dom";

const CreateOrders = () => {
  const { callSetter } = useSetter();
  const { callSetterRow } = useSetterRow();
  const [customersData, setCustomersData] = useState([]);
  const [selectedItems, setSelectedItems] = useState([]);
  const [paymentOptions, setPaymentOptions] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [walletAmount, setWalletAmount] = useState(0);
  const [taxAmount, setTaxAmount] = useState(0);
  const [shippingAmount, setShippingAmount] = useState(0);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [walletDeduction, setWalletDeduction] = useState(0);
  const [couponAmount, setCouponAmount] = useState(0);
  const [couponCodeId, setCouponCodeId] = useState(0);
  const [payableAmount, setPayableAmount] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [checkStock, setCheckStock] = useState(true);
  const [maxWalletAmount, setMaxWalletAmount] = useState(0);
  const navigate = useNavigate();
  const [isShippingApplicable, setisShippingApplicable] = useState(false);
  const [debouncedValue, setDebouncedValue] = useState("");
  const [coupon_applied, setcoupon_applied] = useState(false);

  const orderValidationSchema = Yup.object().shape({
    customer: Yup.object()
      .required("Customer is required")
      .test("has-id", "Customer must have an ID", (value) => value?.id),
    products: Yup.array()
      .min(1, "At least one product is required")
      .test(
        "valid-products",
        "Products must have valid IDs",
        (value) =>
          Array.isArray(value) && value.length > 0 && value.every((p) => p?.id)
      ),
    paymentMethod: Yup.string().when(["iswalletcharge"], {
      is: (iswalletcharge) =>
        !iswalletcharge || payableAmount > formik.values.walletAmount,
      then: (schema) => schema.required("Payment method is required"),
      otherwise: (schema) => schema.notRequired(),
    }),
    paymentStatus: Yup.string().required("Payment status is required"),
    shippingAddressId: Yup.number().required("Shipping address is required"),
    transactionId: Yup.string().when(["paymentMethod", "paymentStatus"], {
      is: (paymentMethod, paymentStatus) =>
        paymentMethod && paymentMethod !== "COD" && paymentStatus === "Paid",
      then: (schema) =>
        schema.required("Transaction ID is required for online payments"),
      otherwise: (schema) => schema.notRequired(),
    }),
  });

  useEffect(() => {
    fetchUserList();
    paymentMethidList();
  }, []);

  const isSameCombination = (a, b) => {
    if (!a || !b) return false;
    if (!Array.isArray(a) || !Array.isArray(b)) return false;
    return a.length === b.length && a.every((val) => b.includes(val));
  };

  const formik = useFormik({
    initialValues: {
      iswalletcharge: false,
      price: 0,
      couponcode: "", // Fixed: Changed from coupon_code to couponcode
      remark: "",
      paymentMethod: "",
      paymentStatus: "Paid",
      products: [],
      totalAmount: 0,
      walletAmount: 0,
      transactionId: undefined,
      customer: null,
      billingAddressId: null,
      shippingAddressId: null,
    },
    validationSchema: orderValidationSchema,
    onSubmit: async (values) => {
      if (isSubmitting || !values.customer?.id) return;
      setIsSubmitting(true);

      try {
        let paymentMethisUsed = values.paymentMethod || undefined;
        if (values.iswalletcharge && payableAmount) {
          if (Number(payableAmount) <= Number(walletAmount)) {
            paymentMethisUsed = "wallet";
          } else if (values.paymentMethod && payableAmount > walletAmount) {
            paymentMethisUsed = `wallet + ${values.paymentMethod}`; // Fixed: Removed extra quote
          } else {
            paymentMethisUsed = undefined;
          }
        }

        const orderData = {
          userId: values.customer?.id,
          products: values.products
            .map((product) => {
              const targetCombination =
                product?.selectedAttributes?.map(
                  (selecteAttr) => selecteAttr?.valueId
                ) || [];
              const result =
                product?.variants?.find(
                  (item) =>
                    item?.combination &&
                    isSameCombination(item.combination, targetCombination)
                ) || null;
              return {
                product_id: product.id,
                quantity: product.quantity,
                variant_id: result?.id,
              };
            })
            .filter((item) => item.product_id),
          paymentMode: values.iswalletcharge
            ? paymentMethisUsed
            : values.paymentMethod,
          paymentStatus: values.paymentStatus,
          additionalDiscount: values.price || undefined,
          couponCode: values.couponcode || undefined, // Added: Send coupon code
          walletDeduction: values.iswalletcharge ? walletAmount : undefined,
          utrNumber: values.transactionId,
          billingAddressId: values.billingAddressId,
          shippingAddressId: values.shippingAddressId,
          isShippingApplicable: 1,
        };

        const checkShipping = await callSetterRow({
          url: checkShippingVailabilityAPI,
          bodyData: {
            products: orderData?.products,
            userAddressId: values.shippingAddressId,
            cod: values?.paymentMethod == "COD" ? 1 : 0,
          },
        });

        if (checkShipping?.data?.data?.status == 404) {
          toast.error(checkShipping?.data?.data?.message);
          return false;
        }
        const response = await callSetterRow({
          url: createOrderAPI,
          bodyData: orderData,
        });

        if (response?.status) {
          toast.success(response?.msg || "Order created successfully", {
            toastId: "order-success",
          });
          setTimeout(() => {
            navigate("/orders");
          }, 2000);
        }
      } catch (error) {
        console.error("Error submitting order:", error);
        toast.error(error.response?.data?.msg || "Failed to create order");
      } finally {
        setIsSubmitting(false);
      }
    },
  });

  const handleShippingAvailability = async () => {
    try {
      const productsData = selectedItems
        .filter((product) => product?.id)
        .map((product) => {
          const targetCombination =
            product?.selectedAttributes?.map(
              (selecteAttr) => selecteAttr?.valueId
            ) || [];
          const result =
            product?.variants?.find(
              (item) =>
                item?.combination &&
                isSameCombination(item.combination, targetCombination)
            ) || null;
          let price = product.price || 0;
          let quantity = product.quantity || 1;
          price = price * quantity;
          // totalPrice.push(price);
          return {
            product_id: product.id,
            quantity: quantity,
            variant_id: result?.id,
          };
        });
      setisShippingApplicable(false);
      const checkShipping = await callSetterRow({
        url: checkShippingVailabilityAPI,
        bodyData: {
          products: productsData,
          userAddressId: formik?.values.shippingAddressId,
          cod: (formik?.values?.paymentMethod == "COD") ? 1 : 0,
        },
      });

      if (checkShipping?.data?.data?.status == 404) {
        toast.error(checkShipping?.data?.data?.message);
        return false;
      }
      else {
        setisShippingApplicable(true);
      }
    } catch (error) {
      console.warn(error);
    }
  };

  const handleOrderCalculationAPI = async () => {
    try {
      let totalPrice = [];
      const productsData = selectedItems
        .filter((product) => product?.id)
        .map((product) => {
          const targetCombination =
            product?.selectedAttributes?.map(
              (selecteAttr) => selecteAttr?.valueId
            ) || [];
          const result =
            product?.variants?.find(
              (item) =>
                item?.combination &&
                isSameCombination(item.combination, targetCombination)
            ) || null;
          let price = product.price || 0;
          let quantity = product.quantity || 1;
          price = price * quantity;
          totalPrice.push(price);
          return {
            product_id: product.id,
            quantity: quantity,
            variant_id: result?.id,
          };
        });
      let totalProductData = totalPrice.reduce((acc, val) => acc + val, 0);

      if (productsData.length === 0) {
        setTotalAmount(0);
        setTaxAmount(0);
        setShippingAmount(0);
        setDiscountAmount(0);
        setWalletDeduction(0);
        setCouponAmount(0);
        setCouponCodeId(0);
        setPayableAmount(0);
        return;
      }

      if (Number(payableAmount) > 0) {
        totalProductData = payableAmount;
        // totalProductData += Number(shippingAmount) - Number(couponAmount);
      }
      console.log(totalProductData, "^^^^^^^^^^^");
      let totalWalletAmount = undefined;
      if (totalProductData > maxWalletAmount) {
        totalWalletAmount = maxWalletAmount;
      } else {
        totalWalletAmount = totalProductData;
      }

      const response = await callSetterRow({
        url: fetchCalculationAPI,
        bodyData: {
          products: productsData,
          additionalDiscount: formik.values.price || undefined,
          shippingAddressId: formik.values.shippingAddressId || undefined,
          paymentStatus: (formik.values.paymentStatus == "COD") ? undefined : formik.values.paymentStatus,
          paymentMode: (formik.values.paymentStatus == "COD") ? 'COD' : undefined,
          isShippingApplicable: isShippingApplicable ? 1 : 0,
          couponCode: debouncedValue || undefined, // Added: Send coupon code to calculation API
          walletDeduction:
            formik.values.iswalletcharge && (totalWalletAmount > 0)
              ? totalWalletAmount
              : undefined,
        },
        show_alert:true
      });
      if (response?.status) {
        setDiscountAmount(response?.data?.addDiscountAmount || 0);
        setWalletDeduction(response?.data?.walletAmount || 0);
        setCouponAmount(response?.data?.couponDiscount?.amount || 0);
        setCouponCodeId(response?.data?.couponDiscount?.id || 0);
        setTaxAmount(response?.data?.totalTax || 0);
        setShippingAmount(response?.data?.shippingCharges || 0);
        setTotalAmount(response?.data?.subTotal || 0);
        setWalletAmount(response?.data?.walletAmount || 0);
        setPayableAmount((parseInt(response?.data?.orderPrice) + parseInt(response?.data?.walletAmount || 0)) || 0);
        if (debouncedValue) {
          setcoupon_applied(true);
        }
        else {
          setcoupon_applied(false);
        }
        formik.setFieldValue("totalAmount", (parseInt(response?.data?.orderPrice) + parseInt(response?.data?.walletAmount || 0)) || 0);
        formik.setFieldValue("products", selectedItems);
        setCheckStock(true);
      } else {
        setDebouncedValue('');
        setCheckStock(false);
      }
    } catch (error) {
      console.error("Error in order calculation:", error);
    }
  };


  // useEffect(() => {
  //   const handler = setTimeout(() => {
  //     setDebouncedValue(formik.values.couponcode);
  //   }, 500); // debounce time

  //   return () => clearTimeout(handler);
  // }, [formik.values.couponcode]);


  useEffect(() => {
    if (formik.values.paymentStatus === "COD") {
      formik.setFieldValue("paymentMethod", "COD");
    } else {
      formik.setFieldValue("paymentMethod", "");
    }
  }, [formik.values.paymentStatus]);

  useEffect(() => {
    handleOrderCalculationAPI();
  }, [
    selectedItems,
    formik.values.price,
    debouncedValue, // Added: Trigger calculation when coupon code changes
    formik.values.iswalletcharge,
    formik.values.walletAmount,
    formik.values.paymentMethod,
    formik.values.paymentStatus,
    formik.values.shippingAddressId,
    isShippingApplicable
  ]);

  useEffect(() => {
    if (formik.values.shippingAddressId) {
      handleShippingAvailability();
    }
  }, [
    selectedItems,
    formik.values.price,
    formik.values.paymentMethod,
    // formik.values.paymentStatus,
    formik.values.shippingAddressId
  ]);


  const fetchUserList = async (params = {}) => {
    try {
      const {
        page = 1,
        limit = 100,
        search = "",
        status = "All",
        flag = "all",
      } = params;
      const response = await callSetter({
        url: userListApi,
        bodyData: {
          page,
          limit,
          search,
          flag: flag === "all" ? "" : flag,
          status: status === "All" ? "" : status,
        },
      });
      if (response?.data?.users) {
        setCustomersData(
          response.data.users.map((user) => ({
            id: user?.id,
            fname: user?.first_name || "",
            lname: user?.last_name || "",
            phone: user?.mobile_number || "",
            email: user?.email || "",
          }))
        );
      } else {
        setCustomersData([]);
      }
    } catch (err) {
      console.error("Error fetching product data:", err);
      setCustomersData([]);
    }
  };

  const paymentMethidList = async () => {
    try {
      const response = await callSetter({
        url: paymentMethodsAPI,
        bodyData: {},
      });
      if (response?.status) {
        setPaymentOptions(
          (response.data || []).map((method) => ({
            value: method?.name || "",
            label: method?.name || "",
          }))
        );
      }
    } catch (err) {
      console.error("Error fetching payment methods:", err);
    }
  };

  const handleAddressSelect = ({ shippingAddressId, billingAddressId }) => {
    formik.setFieldValue("shippingAddressId", shippingAddressId || null);
    formik.setFieldValue("billingAddressId", billingAddressId || null);
  };

  const handleCustomerSelect = async (customer) => {
    try {
      if (!customer?.id) return;

      const response = await callSetter({
        url: `${addressAndalBanceAPI}/${customer.id}`,
        bodyData: {},
      });

      setAddresses(response?.data || []);
      setMaxWalletAmount(Number(response?.data?.userBalance) || 0);
      formik.setFieldValue("customer", customer);
      formik.setFieldValue("walletAmount", 0);
    } catch (error) {
      console.error("Error fetching customer details:", error);
    }
  };

  const handleWalletAmountChange = (e) => {
    const isChecked = e?.target
      ? e.target.checked
      : formik.values.iswalletcharge;
    formik.setFieldValue("iswalletcharge", isChecked);

    if (isChecked) {
      const walletAmount = Math.min(maxWalletAmount, payableAmount);
      formik.setFieldValue("walletAmount", walletAmount);

      if (walletAmount >= payableAmount) {
        formik.setFieldValue("paymentMethod", "");
      }
      setWalletAmount(walletAmount);
    } else {
      setWalletAmount(0);
      setWalletDeduction(0);
      formik.setFieldValue("walletAmount", 0);
    }
  };

  return (
    <div className="w-full py-6 px-6 flex flex-col">
      {/* <ToastContainer /> */}
      <div className="w-full flex md:flex-row flex-col justify-between md:items-center mb-6 mt-2 gap-2">
        <MotionComp direction={"left"}>
          <div className="flex flex-row justify-end align-middle items-center gap-2">
            <BackButton />
            <h1 className="text-textPri font-bold text-[18px]">Create Order</h1>
          </div>
        </MotionComp>
      </div>

      <form onSubmit={formik.handleSubmit}>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          <div className="flex flex-col md:col-span-8 col-span-12 gap-5">
            {/* Products Section */}
            <div className="bg-primary rounded-xl py-5 px-5 sm-5 flex flex-col ">
              <h6 className="block mb-2 text-grey600 text-[14px] font-semibold">
                Products
              </h6>
              <SearchComponent
                onSelectedProduct={setSelectedItems}
                checkStock={checkStock}
              />
              {formik.touched.products && formik.errors.products && (
                <div className="text-red text-sm mt-1">
                  {formik.errors.products}
                </div>
              )}
            </div>

            {/* Pricing Section */}
            <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
              <h6 className="block mb-2 text-grey600 text-[14px] font-semibold">
                Product Information
              </h6>

              {/* Coupon Code Input - Fixed */}
              <div className="w-full lg:w-full">
                <label
                  htmlFor="couponcode"
                  className="block mb-2 mt-2 text-grey600 text-[14px] font-semibold"
                >
                  Coupon Code
                </label>
                <div id="couponcode" className="flex gap-3">
                  <input
                    type="text"
                    id="couponcode"
                    name="couponcode"
                    value={formik.values.couponcode}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    placeholder="Enter coupon code"
                    className="w-full text-grey600 px-4 py-[10px] border-grey300 border-[1px] rounded-[4px] placeholder-gray-500 focus:outline-none"
                  />
                  <button
                    onClick={() => {
                      if (coupon_applied) {
                        setDebouncedValue('');
                      }
                      else {
                        if(formik.values.couponcode){
                        setDebouncedValue(formik.values.couponcode)
                        }
                        else{
                          toast.error('Please enter coupon!');
                        }
                      }
                    }}
                    type='button'
                    style={coupon_applied?{backgroundColor:"red"}:{}}
                    className={(coupon_applied?`bg-[red]`:`hover:bg-grey600`)+`
                       save-button flex flex-row items-center text-base bg-textSec pl-3 pr-2 py-[6px]   cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed
                      `}
                  >
                    {coupon_applied?'Remove':'Apply'}
                  </button>
                </div>
                {formik.touched.couponcode && formik.errors.couponcode && (
                  <div className="text-red text-sm mt-1">
                    {formik.errors.couponcode}
                  </div>
                )}
              </div>

              <div className="flex flex-col lg:flex-row gap-4 w-full">
                <div className="w-full lg-w-1/2">
                  <label
                    htmlFor="payment-status"
                    className="block mb-2 mt-2 text-grey600 text-[14px] font-semibold"
                  >
                    Payment Status
                  </label>
                  <select
                    id="paymentStatus"
                    name="paymentStatus"
                    value={formik.values.paymentStatus}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    className="w-full bg-white border border-gray-300 rounded-md px-4 py-[12px] text-gray-700"
                  >
                    <option value="Paid">Paid</option>
                    <option value="COD">Unpaid</option>
                  </select>
                  {formik.touched.paymentStatus &&
                    formik.errors.paymentStatus && (
                      <div className="text-red text-sm mt-1">
                        {formik.errors.paymentStatus}
                      </div>
                    )}
                </div>

                <div className="w-full lg-w-1/2">
                  <label
                    htmlFor="payment-method"
                    className="block mb-2 mt-2 text-grey600 text-[14px] font-semibold"
                  >
                    Payment Method
                  </label>
                  <select
                    id="paymentMethod"
                    name="paymentMethod"
                    value={formik.values.paymentMethod}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    className="w-full bg-white border border-gray-300 rounded-md px-4 py-[12px] text-gray-700"
                    disabled={
                      formik.values.paymentStatus === "COD" ||
                      (formik.values.iswalletcharge &&
                        walletAmount >= payableAmount)
                    }
                  >
                    <option value="">Select a payment method</option>
                    {paymentOptions
                      .filter((option) => {
                        if (
                          (formik.values.paymentStatus === "Paid" &&
                            option.value === "COD") ||
                          option.value === "Wallet"
                        ) {
                          return false;
                        }
                        return true;
                      })
                      .map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                  </select>
                  {formik.values.iswalletcharge &&
                    walletAmount >= payableAmount ? (
                    <div className="text-green-600 text-sm mt-1">
                      Payment not required - wallet covers full amount (₹
                      {walletAmount})
                    </div>
                  ) : (
                    ""
                  )}

                  {formik.touched.paymentMethod &&
                    formik.errors.paymentMethod && (
                      <div className="text-red text-sm mt-1">
                        {formik.errors.paymentMethod}
                      </div>
                    )}
                </div>
              </div>

              {formik.values.paymentMethod &&
                formik.values.paymentMethod !== "COD" && (
                  <div className="flex flex-col lg:flex-row gap-4 w-full">
                    <div className="w-full">
                      <label
                        htmlFor="transaction-id"
                        className="block mb-2 mt-2 text-grey600 text-[14px] font-semibold"
                      >
                        Transaction Id
                      </label>
                      <input
                        type="text"
                        id="transactionId"
                        name="transactionId"
                        value={formik.values.transactionId || ""}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        className="w-full text-grey600 px-2 py-[10px] border-grey300 border-[1px] rounded-[4px] placeholder-gray-500 focus:outline-none"
                        placeholder="Enter transaction ID"
                      />
                      {formik.touched.transactionId &&
                        formik.errors.transactionId && (
                          <div className="text-red text-sm mt-1">
                            {formik.errors.transactionId}
                          </div>
                        )}
                    </div>
                  </div>
                )}

              {(formik.values.paymentMethod != "COD") && (
                <div className="w-full flex items-center">
                  <input
                    type="checkbox"
                    id="iswalletcharge"
                    name="iswalletcharge"
                    checked={formik.values.iswalletcharge || false}
                    onChange={handleWalletAmountChange}
                    disabled={maxWalletAmount === 0}
                    className={`w-4 h-4 border-gray-300 rounded focus:ring-2 focus:ring-gray-500 ${maxWalletAmount === 0
                      ? "opacity-50 cursor-not-allowed"
                      : ""
                      }`}
                  />
                  <label
                    htmlFor="iswalletcharge"
                    className={`ml-2 text-grey600 text-[14px] ${maxWalletAmount === 0
                      ? "opacity-50 cursor-not-allowed"
                      : ""
                      }`}
                  >
                    Use Wallet Amount
                  </label>
                </div>
              )}

              {formik.values.iswalletcharge && (
                <div className="w-full">
                  <label
                    htmlFor="walletAmount"
                    className="block mb-2 mt-2 text-grey600 text-[14px] font-semibold"
                  >
                    Wallet Amount (Max: ₹{maxWalletAmount})
                  </label>

                  {formik.touched.walletAmount &&
                    formik.errors.walletAmount && (
                      <div className="text-red text-sm mt-1">
                        {formik.errors.walletAmount}
                      </div>
                    )}
                  {maxWalletAmount <= 0 && (
                    <div className="text-yellow-600 text-sm mt-1">
                      Customer has no wallet balance
                    </div>
                  )}
                </div>
              )}

              <div className="w-full">
                <label
                  htmlFor="remark"
                  className="block mb-2 text-grey600 text-[14px] font-semibold"
                >
                  Remark
                </label>
                <input
                  type="text"
                  id="remark"
                  name="remark"
                  value={formik.values.remark || ""}
                  onChange={formik.handleChange}
                  className="w-full text-grey600 px-4 py-[10px] border-grey300 border-[1px] rounded-[4px] placeholder-gray-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Pricing Summary Section */}
            <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
              <div className="flex justify-between px-4 py-4 border-gray-300 rounded-lg">
                <div className="subtotoal mt-4 mb-4 justify-between">
                  <h4 className="mt-4 mb-4 text-[14px]">Subtotal</h4>
                  <h4 className="mt-4 mb-4 text-[14px]">Coupon Amount</h4>
                  <h4 className="mt-4 mb-4 text-[14px]">Taxes</h4>
                  <h4 className="mt-4 mb-4 text-[14px]">Shipping Charges</h4>
                  {/* <h4 className="mt-4 mb-4 text-[14px]">
                    Discount ({formik.values.price || 0}%)
                  </h4> */}

                  <h4 className="block mb-2 text-grey600 text-[16px] font-semibold">
                    Total Amount
                  </h4>
                  {
                    formik.values.iswalletcharge ?
                      <>
                        <h4 className="mt-4 mb-4 text-[14px]">Wallet Amount</h4>
                        <h4 className="mt-4 mb-4 text-[14px]">
                          {formik.values.paymentMethod}
                        </h4>
                      </>
                      :
                      <></>
                  }
                </div>
                <div className="subtotoal mt-4 mb-4 justify-between">
                  <h4 className="mt-4 mb-4 text-[14px]">
                    {selectedItems.length} items
                  </h4>
                  <h4 className="mt-4 mb-4 text-[14px]">Standard</h4>
                  <h4 className="mt-4 mb-4 text-[14px]">--</h4>
                  <h4 className="mt-4 mb-4 text-[14px]">--</h4>
                  <h4 className="mt-4 mb-4 text-[14px]">--</h4>
                </div>
                <div className="subtotoal mt-4 mb-4">
                  <h4 className="mt-4 mb-4 text-[14px]">
                    ₹{Number(totalAmount).toFixed(2)}
                  </h4>
                  <h4 className="mt-4 mb-4 text-[14px]">
                    ₹{Number(couponAmount).toFixed(2)}
                  </h4>
                  <h4 className="mt-4 mb-4 text-[14px]">
                    ₹{Number(taxAmount).toFixed(2)}
                  </h4>
                  <h4 className="mt-4 mb-4 text-[14px]">
                    ₹{Number(shippingAmount).toFixed(2)}
                  </h4>
                  {/* <h4 className="mt-4 mb-4 text-[14px]">
                    ₹{Number(discountAmount).toFixed(2)}
                  </h4> */}
                  <h4 className="block mb-2 text-grey600 text-[16px] font-semibold">
                    ₹{Number(payableAmount).toFixed(2)}
                  </h4>
                  {
                    formik.values.iswalletcharge ?
                      <>
                        <h4 className="mt-4 mb-4 text-[14px]">
                          ₹{Number(walletDeduction).toFixed(2)}
                        </h4>
                        {Number(payableAmount) > 0 && formik.values.paymentMethod ? (
                          <h4 className="mt-4 mb-4 text-[14px]">
                            ₹{Number(payableAmount - (walletDeduction || 0)).toFixed(2)}
                          </h4>
                        ) : (
                          ""
                        )}
                      </>
                      :
                      <></>
                  }

                </div>
              </div>
            </div>
          </div>

          {/* Sidebar Section */}
          <div className="flex flex-col md:col-span-4 col-span-12 gap-5">
            <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
              <CustomerCreateOrder
                customersData={customersData}
                onCustomerSelect={handleCustomerSelect}
                selectedCustomer={formik.values.customer}
                addresses={addresses}
                onAddressSelect={handleAddressSelect}
                fetchUserList={fetchUserList}
                addAddress={true}
              />
              {
                formik.touched.customer && formik.errors.customer && (
                  <div className="text-red text-sm mt-1">
                    {formik.errors.customer}
                  </div>
                )}
              {formik.touched.shippingAddressId &&
                formik.errors.shippingAddressId && (
                  <div className="text-red text-sm mt-1">
                    {formik.errors.shippingAddressId}
                  </div>
                )}
            </div>

            <div className="w-full flex relative justify-end mb-2 mt-2 max-w-lg">
              <button
                type="submit"
                disabled={isSubmitting}
                className="save-button flex flex-row items-center text-base bg-textSec pl-3 pr-2 py-[6px] rounded-[3px] hover:bg-grey600 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? "Processing..." : "Place Order"}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default CreateOrders;
