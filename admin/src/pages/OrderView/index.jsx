import React, { useState, useEffect } from "react";
import MotionComp from "../../sharedComponents/MotionComp";
import CircleIcon from "@mui/icons-material/Circle";
import StoreIcon from "@mui/icons-material/Store";
import PanoramaFishEyeIcon from "@mui/icons-material/PanoramaFishEye";
import Modal from "react-modal";
import TextEditor from "../../sharedComponents/TextEditor";
import { Add, Close } from "@mui/icons-material";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import CropSquareIcon from "@mui/icons-material/CropSquare";
import LocalPrintshopOutlinedIcon from "@mui/icons-material/LocalPrintshopOutlined";
import SquareIcon from "@mui/icons-material/Square";
import Page from "../../components/TrackOrder/Page";
import ContentPasteIcon from "@mui/icons-material/ContentPaste";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import {
  orderViewAPI,
  ordersConfirmAPI,
  cancelOrderAPI,
  rejectOrderAPI,
  returnOrderAPI,
  refundsOrderAPI,
  orderInvoiceAPI,
  confirmPickupAPI,
  trackDeliveryManualAPI,
  paymentMethodsAPI,
  rejectReturnAPI,
  returnConfirmAPI,
  getWarehouseAPI,
} from "../../constant/url";
import { useSetter } from "../../hooks/setter";
import { useSetterRow } from "../../hooks/setterRow";
import BackButton from "../../sharedComponents/BackButton";
import { useNavigate, useParams } from "react-router-dom";
import { useFormik } from "formik";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import axios from "axios";

const OrderView = () => {
  const [showCustomReason, setShowCustomReason] = useState(false);
  const { callSetter } = useSetter();
  const { callSetterRow } = useSetterRow();
  const { id } = useParams();
  const navigate = useNavigate();
  const [paymentOptions, setPaymentOptions] = useState([]);
  const [trackOrder, setTrackOrder] = useState([]);
  const [isTrackOrder, setIsTrackOrder] = useState(false);
  useEffect(() => {
    trackDeliveryManual();
  }, []);
  const [orderData, setOrderData] = useState({
    order: {
      id: "",
      order_no: "#######",
      user_id: "",
      billing_address: "",
      shipping_address: "",
      total_items: 0,
      source: "",
      total_amount: "0.00",
      payment_status: "",
      order_status: "",
      order_type: "",
      payment_mode: "",
      utr_number: "",
      user: {
        id: "",
        first_name: "N/A",
        last_name: "N/A",
        email: "N/A",
        mobile_number: "N/A",
        received_sms: 0,
        received_email: 0,
        profile: "",
      },
      bill_to: {
        id: "",
        first_name: "N/A",
        last_name: "N/A",
        country: "N/A",
        pincode: "N/A",
        address: "N/A",
        aportment: "",
        city: "",
        state: "",
        phone_number: "N/A",
        default: "",
      },
      ship_to: {
        id: "",
        first_name: "N/A",
        last_name: "N/A",
        country: "N/A",
        pincode: "N/A",
        address: "N/A",
        aportment: "",
        city: "",
        state: "",
        phone_number: "N/A",
        default: "",
      },
      order_details: [],
    },
  });

  const [isOpen, setIsOpen] = useState(false);
  const [deliveryAgent, setDeliveryAgent] = useState("");
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [warehouse_list, setwarehouse_list] = useState([]);
  const [isConfirmPickupModalOpen, setisConfirmPickupModalOpen] = useState(false);
  const handleCloseConfirmPickup = () => {
    setisConfirmPickupModalOpen(false);
  };

  const [isRejectCancelModalOpen, setIsRejectCancelModalOpen] = useState(false);
  const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);
  const [returnType, setReturnType] = useState(false);
  const [modalType, setModalType] = useState("");
  const [showOtherReason, setShowOtherReason] = useState(false);
  const reasonList = [
    "Ordered by mistake",
    "No longer needed the item",
    "Found a better price elsewhere",
    "Changed my mind",
    "Ordered the wrong item/variant (size, color, etc.)",
    "Delivery time is too long",
    "Payment failed",
    "Shipping cost is too high",
    "Other",
  ];
  const returnReasonList = [
    "Product is not as described",
    "Wrong item sent",
    "Product missing parts or accessories",
    "Received expired product (for consumables)",
    "Received a defective or damaged item",
    "Size issue",
    "Changed my mind",
    "Found a better alternative",
    "Don't like the quality",
    "Not worth the price",
    "Item arrived too late",
    "Package was tampered with",
    "Received empty package",
    "Other",
  ];
  const rejectOrder = [
    "High Return Rate from Customer",
    "Delivery Address Issues",
    "Stock Unavailability",
    "Suspicious/Fraudulent Activity",
    "COD Limit Exceeded",
    "First-Time Customer with High-Value Order",
    "Repeated COD Cancellations",
    "Service Unavailable in Area",
    "Product Category Restriction",
    "Internal Policy Changes",
    "Other",
  ];
  const [loading, setloading] = useState(false);
  const get_warehouses = async () => {
    setloading(true);
    try {
      const response = await callSetter({ url: getWarehouseAPI });
      setloading(false);
      setisConfirmPickupModalOpen(true);
      if (response?.status) {
        setwarehouse_list(response?.data?.warehouses);
      }
    } catch (error) {
      setloading(false);
      console.warn(error);
    }
  };


  useEffect(() => {
    getOrderData();
    paymentMethidList();
  }, []);

  useEffect(() => {
    if (isConfirmPickupModalOpen) {
      get_warehouses();
    }
  }, [isConfirmPickupModalOpen]);

  function capitalizeFirstWord(str) {
    if (!str) return "";
    return str[0].toUpperCase() + str.slice(1);
  }

  const rejectReturnOrder = async () => {
    try {
      const { returnReason, customReason, refundType } = returnFormik.values;
      const finalReason =
        returnReason === "Other" ? customReason : returnReason;

      console.log(
        returnReason,
        customReason,
        refundType,
        "**********************************************************8888888888888888888"
      );
      const response = await callSetterRow({
        url: rejectReturnAPI,
        bodyData: {
          id: orderData?.order?.return?.id,
          rejectionReason: finalReason,
        },
      });
      if (response.status) {
        toast.success(response.msg || "Return request rejected successfully");
        getOrderData();
        setIsReturnModalOpen(false);
      }
    } catch (error) {
      toast.error("Error rejecting return request");
      console.error(error);
    }
  };

  const returnOrder = async (isFullReturn) => {
    try {
      const { returnReason, customReason, refundType } = returnFormik.values;
      const finalReason =
        returnReason === "Other" ? customReason : returnReason;

      if (!finalReason) {
        toast.error("Please provide a return reason");
        return;
      }

      const response = await callSetterRow({
        url: returnOrderAPI,
        bodyData: {
          reason: finalReason,
          orderId: id,
          refundType: refundType,
          source: "Admin",
        },
      });

      if (response.status) {
        toast.success(response.msg || "Return request submitted successfully");
        getOrderData();
        setIsReturnModalOpen(false);
      }
    } catch (error) {
      console.error("Error processing return:", error);
      toast.error("An error occurred while processing the return");
    }
  };

  const confirmPick = async () => {
    const response = await callSetterRow({
      url: confirmPickupAPI,
      bodyData: { id },
    });
    if (response.status) {
      toast.success(response.msg);
      getOrderData();
    }
  };

  const getOrderData = async () => {
    try {
      const url = `${orderViewAPI}/${id}`;
      const response = await callSetter({ url });
      if (response?.data) {
        setOrderData(response.data);
        // Initialize formik values with fetched data
        orderFormik.setValues({
          payment_status: response.data.order.payment_status || "",
          payment_mode: response.data.order.payment_mode || "",
          delivery_status: "",
          utr_number: response.data.order.utr_number || "",
        });
      }
    } catch (error) {
      toast.error("Failed to fetch order data");
      console.error("Error fetching order data:", error);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const options = {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    };
    return new Date(dateString).toLocaleDateString("en-US", options);
  };
  const formatDateSpace = (dateString) => {
    if (!dateString) {
      return null;
    }

    const date = new Date(dateString);
    const pad = (n) => n.toString().padStart(2, "0");

    const year = date.getFullYear();
    const month = pad(date.getMonth() + 1); // Months start at 0
    const day = pad(date.getDate());
    const hours = pad(date.getHours());
    const minutes = pad(date.getMinutes());
    const seconds = pad(date.getSeconds());

    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  };

  const orderFormik = useFormik({
    enableReinitialize: true,
    initialValues: {
      payment_status: "",
      payment_mode: "",
      delivery_status: "",
      utr_number: "",
    },
    onSubmit: async (values) => {
      try {
        let finalData = orderData.order.payment_status == "paid" ? {
          isShippingApplicable: 1,
          id: id,
          pickupLocation: values?.pickupLocation
        } : {
          paymentStatus:
            values.payment_status == "paid" ? "Paid" : values.payment_status,
          paymentMode: values.payment_mode,
          isShippingApplicable: 1,
          utrNumber:
            values.payment_mode === "COD" || values.payment_mode === "cod"
              ? undefined
              : values.utr_number,
          id: id,
          pickupLocation: values?.pickupLocation
        };

        const response = await callSetterRow({
          url: ordersConfirmAPI,
          bodyData: finalData,
        });

        if (response.status) {
          toast.success(response.msg);
          setisConfirmPickupModalOpen(false);
          getOrderData();
        }
      } catch (error) {
        toast.error(error.message || "Failed to update order");
        console.error("Error updating order:", error);
      }
    },
  });

  const returnFormik = useFormik({
    initialValues: {
      returnReason: "",
      customReason: "",
      remark: "",
      refundType: "Wallet",
    },
    validate: (values) => {
      const errors = {};
      if ((modalType != "return") && !(values.returnReason)) {
        errors.returnReason = "Reason is required";
      }
      if ((values.returnReason == "Other") && !(values.customReason)) {
        errors.customReason = "Please specify the reason";
      }
      if ((modalType === "cancel") && !(values.refundType)) {
        errors.refundType = "Please select the Refund Type";
      }

      return errors;
    },
    onSubmit: async (values) => {
      try {
        if (modalType === "return") {
          const url = `${returnConfirmAPI}`;
          const response = await callSetterRow({
            url,
            bodyData: {
              //reason: values.returnReason !== "Other" ? values.returnReason : values.customReason,
              id: orderData?.order?.return?.id,
              //refundType: values.refundType
            },
          });

          if (response.status) {
            toast.success(response.msg);
            getOrderData();
            setIsReturnModalOpen(false);
          }
        } else if (modalType === "cancel") {
          const url = `${cancelOrderAPI}`;
          const response = await callSetterRow({
            url,
            bodyData: {
              cancellationReason:
                values.returnReason !== "Other"
                  ? values.returnReason
                  : undefined,
              otherCancellationReason:
                values.returnReason === "Other"
                  ? values.customReason
                  : undefined,
              refundType: "Wallet",
              id: id,
            },
          });

          if (response.status) {
            toast.success(response.msg);
            getOrderData();
            setIsReturnModalOpen(false);
          }
        }
      } catch (error) {
        toast.error(
          error.message ||
          `Failed to ${modalType === "return" ? "submit return request" : "cancel order"
          }`
        );
        console.error("Error:", error);
      }
    },
  });

  const handlePrintInvoice = async () => {
    try {
      const url = `${orderInvoiceAPI}`;
      const response = await callSetterRow({
        url,
        bodyData: {
          id,
        },
      });
      if (response.status) {
        downloadPdf(response?.data?.invoiceUrl);
      }
    } catch (error) {
      console.error("Error fetching invoice data:", error);
      toast.error("Failed to download invoice");
    }
  };

  const rejectFormik = useFormik({
    initialValues: {
      rejectionReason: "",
      otherRejectReason: "",
    },
    validate: (values) => {
      const errors = {};
      if (!values.rejectionReason) {
        errors.rejectionReason = "Reason is required";
      }
      if (values.otherRejectReason === "Other" && !values.otherRejectReason) {
        errors.otherRejectReason = "Please specify the reason";
      }
      return errors;
    },
    onSubmit: async (values) => {
      try {
        console.log("xsddsdssss", values);
        const url = `${rejectOrderAPI}`;
        const response = await callSetterRow({
          url,
          bodyData: {
            rejectionReason: values.rejectionReason,
            otherRejectReason:
              values.rejectionReason === "Other"
                ? values.otherRejectReason
                : undefined,
            id: id,
          },
        });

        if (response.status) {
          toast.success(response.msg);
          getOrderData();
          setIsRejectCancelModalOpen(false);
        }
      } catch (error) {
        toast.error(
          error.message ||
          `Failed to ${modalType === "return" ? "submit return request" : "cancel order"
          }`
        );
        console.error("Error:", error);
      }
    },
  });

  const downloadPdf = (fileUrl) => {
    try {
      const a = document.createElement("a");
      a.href = fileUrl;
      a.download = `invoice_${orderData.order.order_no}.pdf`;
      a.target = "_blank";
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        document.body.removeChild(a);
      }, 100);
    } catch (error) {
      console.error("Error downloading PDF:", error);
      toast.error("Failed to download PDF");
    }
  };

  const handlePaymentModeChange = (e) => {
    orderFormik.handleChange(e);
    if (e.target.value === "COD") {
      orderFormik.setFieldValue("utr_number", "");
    }
  };

  const openCancelModal = () => {
    setModalType("cancel");
    setIsReturnModalOpen(true);
    returnFormik.resetForm();
  };
  const rejectCancelModalOpen = () => {
    setIsRejectCancelModalOpen(true);
    returnFormik.resetForm();
  };

  const openReturnModal = (status = null) => {
    console.log(status);
    setReturnType(status != "confirmed" ? false : true);
    setModalType("return");
    setIsReturnModalOpen(true);
    returnFormik.resetForm();
  };

  const handleRefundSubmit = async (e) => {
    e.preventDefault();

    const formData = new FormData(e.target);
    const refundReason = formData.get("reason");
    const isOtherReason = refundReason === "Other";

    try {
      const url = `${refundsOrderAPI}`;
      const response = await callSetterRow({
        url,
        bodyData: {
          reason: refundReason,
          otherReason: isOtherReason ? formData.get("otherReason") : undefined,
          orderId: id,
        },
      });

      if (response.status) {
        toast.success(response.msg || "Refund processed successfully!");
        getOrderData();
        setIsImportModalOpen(false);
      }
    } catch (error) {
      toast.error(error.message || "Failed to process refund");
      console.error("Refund error:", error);
    }
  };

  const trackDeliveryManual = async (trackType = "Order") => {
    console.log(orderData?.order);
    const url = `${trackDeliveryManualAPI}`;
    const response = await callSetterRow({
      url,
      bodyData: {
        type: trackType,
        id: trackType === "Order" ? id : orderData?.order?.return?.id,
      },
    });

    if (response.status && !response.data?.error) {
      // console.log()
      // if (response?.data?.data?.tracking_data?.error) {
      //     toast.error(response?.data?.data?.tracking_data?.error);
      //     return false;
      // }
      // toast.success(response.msg);\
      if (response?.data.length == 0) {
        setTrackOrder(response?.msg);
      } else {
        if (response?.data?.data?.tracking_data?.error) {
          setTrackOrder(response?.msg);
        } else {
          response.data.data.tracking_data.trackType = trackType;

          setTrackOrder(response?.data?.data?.tracking_data);
        }
      }
      setIsTrackOrder(true);
      getOrderData();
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

  useEffect(() => {
    if (orderFormik.values.payment_status === "COD") {
      orderFormik.setFieldValue("payment_mode", "COD");
    } else {
      orderFormik.setFieldValue("payment_mode", "");
    }
  }, [orderFormik.values.payment_status]);

  const statusColors = {
    pending: "bg-[#ffc107]",
    processing: "bg-[#007bff]",
    cancelled: "bg-[#dc3545]",
    delivered: "bg-[#28a745]",
    returned: "bg-[#dc3545]",
    failed: "bg-[#dc3545]",
  };

  const statusIcon = {
    pending: <CircleIcon sx={{ fontSize: "10px" }} />,
    processing: <PanoramaFishEyeIcon sx={{ fontSize: "10px" }} />,
    cancelled: <PanoramaFishEyeIcon sx={{ fontSize: "10px" }} />,
    delivered: <PanoramaFishEyeIcon sx={{ fontSize: "10px" }} />,
    returned: <PanoramaFishEyeIcon sx={{ fontSize: "10px" }} />,
  };

  const orderStatus = orderData.order.order_status;
  const displayStatus = capitalizeFirstWord(orderStatus);
  const getOrderStatus = (status, createdAt, processedAt, cancelledAt) => {
    const orderPlaced = {
      "sr-status-label": "Order Placed",
      location: "Order received.",
      date: createdAt,
      completed: true,
    };

    const processing = {
      "sr-status-label": "Processing",
      location: "Preparing your order.",
      date: processedAt,
      completed: true,
    };
    const cancelled = {
      "sr-status-label": "Cancelled",
      location: "Cancelled your order.",
      date: cancelledAt,
      completed: true,
    };
    if (status === "pending") {
      return [orderPlaced];
    } else if (status === "cancelled") {
      if (processedAt) {
        return [orderPlaced, processing, cancelled];
      } else {
        return [orderPlaced, cancelled];
      }
    } else {
      return [orderPlaced, processing];
    }

    return [];
  };

  return (
    <div className="w-full py-6 px-6 flex flex-col">
      {/* <ToastContainer /> */}
      <div className="w-full flex md:flex-row flex-col justify-between md:items-center mb-6 mt-2 gap-2">
        <MotionComp direction={"left"}>
          <div className="flex-row justify-end align-middle items-center gap-1">
            <div className="flex gap-4 items-center">
              <BackButton />
              <h1 className="text-gray-700 font-bold text-[20px]">
                {" "}
                {orderData.order.order_no}
              </h1>
              <h1
                className={`text-[14px] px-2 py-[2px] rounded-xl flex items-center gap-1 text-white ${orderData.order.payment_status === "paid"
                  ? "bg-[#28a745]"
                  : orderData.order.payment_status === "pending"
                    ? "bg-[#ffc107]"
                    : "bg-[#dc3545]"
                  }`}
              >
                {orderData.order.payment_status === "paid" ? (
                  <CircleIcon sx={{ fontSize: "10px" }} />
                ) : (
                  <PanoramaFishEyeIcon sx={{ fontSize: "10px" }} />
                )}
                {orderData.order.payment_status === "paid"
                  ? "Paid"
                  : orderData.order.payment_status == "fail"
                    ? "Failed"
                    : capitalizeFirstWord(orderData.order.payment_status)}
              </h1>

              <h1
                className={`${statusColors[orderStatus] || statusColors.pending
                  } 
                                text-[14px] px-2 py-[2px] rounded-xl flex items-center gap-1 text-white`}
              >
                {statusIcon[orderStatus] || statusIcon.pending}
                {displayStatus}
              </h1>

              {orderData.order.order_type === "fail" && (
                <h1 className="bg-[#dc3545] text-[14px] px-2 py-[2px] rounded-xl flex items-center gap-1 text-white">
                  {orderData.order.order_type === "fail" ? (
                    <CircleIcon sx={{ fontSize: "10px" }} />
                  ) : (
                    <PanoramaFishEyeIcon sx={{ fontSize: "10px" }} />
                  )}{" "}
                  {orderData.order.order_type === "fail"
                    ? "Failed"
                    : capitalizeFirstWord(orderData.order.order_type)}
                </h1>
              )}
              {orderData.order.is_refunded === "1" && (
                <h1 className="bg-[#ffc107] text-[14px] px-2 py-[2px] rounded-xl flex items-center gap-1 text-white">
                  <CircleIcon sx={{ fontSize: "10px" }} /> Refund Processed
                </h1>
              )}
              {orderData.order.is_refunded === "2" && (
                <h1 className="bg-[#ffc107] text-[14px] px-2 py-[2px] rounded-xl flex items-center gap-1 text-white">
                  <CircleIcon sx={{ fontSize: "10px" }} /> Refund In Process
                </h1>
              )}
              {orderData?.order?.return?.request_status === "Rejected" && (
                <h1 className="bg-[#dc3545] text-[14px] px-2 py-[2px] rounded-xl flex items-center gap-1 text-white">
                  <CircleIcon sx={{ fontSize: "10px" }} /> Return Rejected
                </h1>
              )}
              {orderData?.order?.return?.request_status === "Confirmed" && (
                <h1 className="bg-[#28a745] text-[14px] px-2 py-[2px] rounded-xl flex items-center gap-1 text-white">
                  <CircleIcon sx={{ fontSize: "10px" }} /> Return Confirmed
                </h1>
              )}
            </div>
            <p className="px-8 py-2 text-sm">
              {formatDate(orderData.order?.created_at)} from{" "}
              <StoreIcon sx={{ fontSize: 16 }} /> {orderData.order.source}
            </p>
          </div>
        </MotionComp>
        {orderData.order.order_type !== "fail" && (
          <div className="button align-middle flex gap-2 flex-wrap">
            {(orderData.order.order_status === "delivered" ||
              orderData.order.order_status === "returned") &&
              orderData.order.payment_status === "paid" &&
              orderData.order.is_refunded == "0" && (
                <button
                  className="gray-button"
                  onClick={() => setIsImportModalOpen(true)}
                >
                  Refund
                </button>
              )}
            {orderData.order.order_status !== "cancelled" && (
              <>
                {orderData.order.order_status === "delivered" &&
                  (orderData?.order?.return?.request_status === "Requested") && (
                    <button style={{ backgroundColor: "red", color: "#fff" }} className="gray-button" onClick={openReturnModal}>
                      Return Requested
                    </button>
                  )}
                {orderData.order.order_status === "delivered" &&
                  !(orderData?.order?.return?.request_status) && (
                    <button
                      className="gray-button"
                      onClick={() => openReturnModal("confirmed")}
                    >
                      Return
                    </button>
                  )}

                {orderData.order.order_status === "processing" && (
                  <button className="gray-button" onClick={openCancelModal}>
                    Cancel Order
                  </button>
                )}
              </>
            )}
            {(orderData.order.order_status == "pending") && (
              <>
                {
                  (orderData.order.payment_status != "paid") &&
                  <button
                    className="black-button"
                    onClick={rejectCancelModalOpen}
                  >
                    Reject Order
                  </button>
                }
                <button
                  className="black-button"
                  // onClick={orderFormik.submitForm}
                  onClick={() => {
                    if ((orderData.order.payment_status != "paid") ? (orderFormik?.values?.payment_status == "paid") : false) {
                      if (orderFormik?.values?.payment_mode) {
                        if (orderFormik?.values?.utr_number) {
                          get_warehouses();
                        }
                        else {
                          toast.error('Please enter UTR Number');
                        }
                      }
                      else {
                        toast.error('Please select payment method');
                      }
                    }
                    else {
                      get_warehouses()
                    }
                  }}
                >
                  {loading ? 'Loading..' : 'Confirm Order'}
                </button>
              </>
            )}
            <Modal
              isOpen={isConfirmPickupModalOpen}
              onRequestClose={handleCloseConfirmPickup}
              className="flex items-center justify-center shadow-xl h-screen w-screen fixed inset-0 z-50"
              overlayClassName="fixed inset-0 bg-black bg-opacity-50 z-40"
            >
              <div className="bg-white rounded-xl shadow-lg w-1/2 mx-auto relative">
                <div className="flex justify-between items-center bg-[#F3F3F3] rounded-t-lg p-4">
                  <h2 className="text-[18px] font-bold">
                    {"Select Warehouse"}
                  </h2>
                  <Close onClick={handleCloseConfirmPickup} className="cursor-pointer" />
                </div>
                <div className="w-full p-3">
                  <div className="space-y-2 h-[50vh] overflow-auto">
                    {warehouse_list?.map(address => (
                      <div key={`billing-${address.id}`} className="m-0">
                        <label className="flex space-x-2">
                          <input
                            type="radio"
                            name="address"
                            checked={orderFormik.values.pickupLocation == address?.pickup_location}
                            onChange={() => {
                              orderFormik.setFieldValue('pickupLocation', address?.pickup_location)
                            }}
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded mt-[12px]"
                          />
                          <div className="w-[95%] cursor-pointer text-sm p-2 bg-gray-50 rounded border border-gray-200">
                            <div className="font-bold"> {address.pickup_location} </div>
                            <div className="text-[11px]">
                              {address.address}, {address.city}, {address.state} {address.pin_code}, {address.country}</div>
                            <div className="text-[11px]">{address.phone + ", " + address.email}</div>
                          </div>
                        </label>
                      </div>
                    ))}
                  </div>
                  <div className="w-full flex justify-end mt-2">
                    <button
                      className="black-button text-center flex justify-center"
                      style={{
                        padding: "8px 0px",
                        width: "110px",
                        textAlign: "center"
                      }}
                      onClick={orderFormik.handleSubmit}
                    >
                      Confirm
                    </button>
                  </div>
                </div>
              </div>
            </Modal>
            {orderData.order.order_status === "processing" &&
              orderData.order.awb_code === null && (
                <button className="black-button" onClick={confirmPick}>
                  Confirm Pickup
                </button>
              )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        {/* Left Column */}
        <div className="flex flex-col md:col-span-8 col-span-12 gap-5">
          {/* Order Status Form */}
          {(orderData.order.order_status == "pending") && (orderData.order.payment_status != "paid") && (
            <div className="bg-white rounded-xl py-5 px-5 gap-4 shadow-sm">
              <form onSubmit={orderFormik.handleSubmit}>
                <div className="flex flex-col gap-3">
                  <div className="flex gap-3 flex-wrap">
                    <div className="w-full md:w-1/3">
                      <select
                        name="payment_status"
                        className="w-full text-grey600 py-[13px] border-grey300 border-[1px] rounded-[4px] bg-white focus:outline-none focus:ring-0 focus:border-lightBlue cursor-pointer"
                        value={orderFormik.values.payment_status}
                        onChange={orderFormik.handleChange}
                      >
                        <option value="" disabled>
                          Payment Status
                        </option>
                        <option value="paid">Paid</option>
                        <option value="COD">Unpaid</option>
                      </select>
                    </div>
                    <div className="w-full md:w-1/3">
                      <select
                        name="payment_mode"
                        className="w-full text-grey600 py-[13px] border-grey300 border-[1px] rounded-[4px] bg-white focus:outline-none focus:ring-0 focus:border-lightBlue cursor-pointer"
                        value={
                          orderFormik.values.payment_mode == "cod"
                            ? "COD"
                            : orderFormik.values.payment_mode
                        }
                        onChange={handlePaymentModeChange}
                        disabled={
                          orderFormik.values.payment_mode == "COD" ||
                          orderFormik.values.payment_mode == "cod"
                        }
                      >
                        <option value="">
                          Select a payment method{" "}
                          {orderFormik.values.payment_mode}
                        </option>
                        {paymentOptions
                          .filter((option) => {
                            if (
                              orderFormik.values.payment_status === "paid" &&
                              option.value === "COD"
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
                    </div>

                    {
                      // ["UPI", "paytm", "RazorPay"].includes
                      (
                        (orderFormik.values.payment_status == 'paid') && orderFormik.values.payment_mode
                      ) && (
                        <div className="w-full md:w-1/3">
                          <label className="block mb-2 text-grey600 text-[14px]">
                            UTR Number
                          </label>
                          <input
                            type="text"
                            name="utr_number"
                            className="w-full text-grey600 py-[13px] px-[8px] border-grey300 border-[1px] rounded-[4px] bg-white focus:outline-none focus:ring-0 focus:border-lightBlue"
                            value={orderFormik.values.utr_number}
                            onChange={orderFormik.handleChange}
                            placeholder="Enter UTR number"
                          />
                        </div>
                      )}
                  </div>
                </div>
              </form>
            </div>
          )}

          {/* Order Items */}
          <div className="bg-white rounded-xl py-5 px-5 gap-4 shadow-sm">
            <div className="border rounded-xl py-5 px-5">
              {orderData.order.order_details.map((item, index) => (
                <div
                  key={index}
                  className={`flex justify-between ${index !== orderData.order.order_details.length - 1
                    ? "border-b pb-4 mb-4"
                    : ""
                    }`}
                >
                  <div className="flex gap-4">
                    <div className="w-16 h-16 bg-gray-100 rounded flex items-center justify-center">
                      <img
                        src={item.product?.thumbnail?.url || ""}
                        alt="product"
                        className="max-w-full max-h-full"
                      />
                    </div>
                    <div>
                      <p className="font-medium">
                        {item.product?.title || "Product Name"}
                      </p>
                      {item.variant && (
                        <p className="text-sm text-gray-500">
                          {item?.variant?.name?.replace(/_/g, " ")}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-4 items-center">
                    <p className="text-gray-600">x{item.total_qtn}</p>
                    <p className="font-medium">₹{item.total_amount}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Order Summary */}
          <div className="bg-white rounded-xl py-5 px-5 shadow-sm">
            <div className="flex justify-between px-4">
              <div className="space-y-4">
                <h4 className="text-sm">Subtotal</h4>
                <h4 className="text-sm">Coupon Amount</h4>
                <h4 className="text-sm">Taxes</h4>
                <h4 className="text-sm">Shipping & Delivery</h4>
                <h4 className="font-semibold">
                  {orderData.order.payment_status === "paid"
                    ? "Paid Amount"
                    : "Payable Amount"}
                </h4>
                <h4 className="text-sm">Wallet Amount</h4>
                {orderData.order.payment_mode.toLowerCase() !== "wallet" && (
                  <h4 className="text-sm">
                    {orderData.order.payment_mode
                      .toLowerCase()
                      .includes("wallet +")
                      ? capitalizeFirstWord(orderData.order.payment_mode.replace(/wallet \+/i, ""))
                      : (orderData.order.payment_mode == "cod") ? 'COD' : capitalizeFirstWord(orderData.order.payment_mode)}
                  </h4>
                )}
              </div>
              <div className="space-y-4 text-right">
                <h4 className="text-sm">{orderData.order.total_items} items</h4>
                <h4 className="text-sm">--</h4>
                <h4 className="text-sm">Standard</h4>
                <h4 className="text-sm">--</h4>
                <h4 className="text-sm">--</h4>
                <h4 className="text-sm">--</h4>
              </div>
              <div className="space-y-4 text-right">
                <h4 className="text-sm">
                  ₹{Number(orderData.order.sub_total_amount).toFixed(2)}
                </h4>
                <h4 className="text-sm">
                  ₹{Number(orderData?.order?.coupon_discount || 0.0).toFixed(2)}
                </h4>
                <h4 className="text-sm">
                  ₹{Number(orderData.order.totalTax).toFixed(2)}
                </h4>
                <h4 className="text-sm">
                  ₹{Number(orderData.order.shipping_charges).toFixed(2)}
                </h4>

                <h4 className="font-semibold">
                  ₹{Number(orderData.order.total_amount).toFixed(2)}
                </h4>

                <h4 className="text-sm">
                  ₹
                  {Number(orderData?.order?.walletUsed?.amount || 0.0).toFixed(
                    2
                  )}
                </h4>
                {orderData.order.payment_mode != "wallet" ? (
                  <h4 className="text-sm">
                    ₹
                    {orderData.order.total_amount -
                      (orderData?.order?.walletUsed?.amount || 0)}
                  </h4>
                ) : (
                  ""
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="flex flex-col md:col-span-4 col-span-12 gap-5">
          {/* Customer Information */}
          <div className="bg-white rounded-xl py-5 px-5 shadow-sm">
            <h6 className="font-semibold mb-2">Contact information</h6>
            <div className="flex justify-between items-center mb-2">
              <p className="text-blue-600 hover:underline cursor-pointer">
                {orderData?.order?.user?.email}
              </p>
              <ContentPasteIcon sx={{ fontSize: "18px", cursor: "pointer" }} />
            </div>

            <h6 className="font-semibold mb-2">Default address</h6>
            <p className="text-sm">
              {orderData?.order?.ship_to?.first_name}{" "}
              {orderData?.order?.ship_to?.last_name}
            </p>
            <p className="text-sm">{orderData?.order?.ship_to?.address}</p>
            <p className="text-sm">{orderData?.order?.ship_to?.aportment}</p>
            <p className="text-sm">{orderData?.order?.ship_to?.pincode}</p>
            <p className="text-sm">{orderData?.order?.ship_to?.country}</p>
            <p className="text-sm mb-4">
              {orderData?.order?.ship_to?.phone_number}
            </p>

            {/* <h6 className="font-semibold mb-2">Marketing</h6>
                        <div className="flex items-center gap-2 mb-1">
                            {orderData?.order?.user?.received_email ? (
                                <CheckCircleIcon sx={{ fontSize: "16px", color: 'green' }} />
                            ) : (
                                <CropSquareIcon sx={{ fontSize: "16px", color: 'gray' }} />
                            )}
                            <p className="text-sm">
                                {orderData?.order?.user?.received_email ? "Email subscribed" : "Email not subscribed"}
                            </p>
                        </div>
                        <div className="flex items-center gap-2">
                            {orderData.order.user.received_sms ? (
                                <CheckCircleIcon sx={{ fontSize: "16px", color: 'green' }} />
                            ) : (
                                <CropSquareIcon sx={{ fontSize: "16px", color: 'gray' }} />
                            )}
                            <p className="text-sm">
                                {orderData.order.user.received_sms ? "SMS subscribed" : "SMS not subscribed"}
                            </p>
                        </div> */}
          </div>

          {/* Order Tracking */}
          <div className="bg-white rounded-xl py-5 px-5 shadow-sm">
            <h6 className="font-semibold mb-4">Track Order</h6>
            <div className="flex items-center gap-2 mb-4">
              <CheckCircleIcon sx={{ fontSize: "16px", color: "green" }} />
              <p className="text-sm">Fulfilled</p>
            </div>

            <div className="mb-4">
              <label className="block font-semibold mb-2">Delivery Agent</label>
              <button
                className="black-button"
                onClick={() => trackDeliveryManual("Order")}
              >
                {orderData.order.order_status === "returned"
                  ? "Track Order Shipment"
                  : "Track Delivery"}
              </button>
              {orderData.order.return?.id && (
                <button
                  className="black-button mt-2"
                  onClick={() => trackDeliveryManual("Return")}
                >
                  Track Return Shipment
                </button>
              )}
            </div>

            {deliveryAgent === "Delhivery" && (
              <>
                <label className="block font-semibold mb-2">
                  Delivery Tracking Number
                </label>
                <div className="flex items-center gap-2">
                  <p className="text-blue-600 underline cursor-pointer">
                    {orderData.order.utr_number || "456676867979"}
                  </p>
                  <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full flex items-center gap-1">
                    <CheckCircleIcon sx={{ fontSize: "14px" }} /> Confirmed
                  </span>
                </div>
              </>
            )}
          </div>

          <div className="flex justify-end">
            <button className="black-button" onClick={handlePrintInvoice}>
              Print Invoice
            </button>
          </div>
        </div>
      </div>
      <div className="mt-5">
        {isTrackOrder ? (
          <Page
            trackOrder={trackOrder}
            orderStatus={getOrderStatus(
              orderStatus,
              formatDateSpace(orderData.order?.created_at),
              formatDateSpace(orderData.order?.processed_at),
              formatDateSpace(orderData.order?.cancellation_date_time)
            )}
          />
        ) : (
          ""
        )}
      </div>

      {/* Refund Modal */}
      <Modal
        isOpen={isImportModalOpen}
        onRequestClose={() => setIsImportModalOpen(false)}
        contentLabel="Refund Modal"
        className="bg-white w-full max-w-md rounded-lg p-6 shadow-lg mx-auto my-20 relative"
        overlayClassName="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-[1000]"
      >
        <button
          onClick={() => setIsImportModalOpen(false)}
          className="absolute top-4 right-4 text-gray-500 hover:text-black"
        >
          <Close />
        </button>

        <h2 className="text-xl font-bold mb-4">Process Refund</h2>

        <form onSubmit={handleRefundSubmit} className="space-y-4">
          {/* Amount Field */}
          <div>
            <label htmlFor="amount" className="block mb-2 text-sm font-medium">
              Refund Amount
            </label>
            <input
              id="amount"
              name="amount"
              type="text"
              value={`₹${orderData.order.total_amount}`}
              readOnly
              className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-0 focus:border-blue-500"
            />
            <p className="text-xs text-gray-500 mt-1">
              ₹{orderData.order.total_amount} available for refund
            </p>
          </div>

          {/* Method Field */}
          <div>
            <label htmlFor="method" className="block mb-2 text-sm font-medium">
              Refund Method *
            </label>
            <select
              id="method"
              name="method"
              className="w-full px-4 py-3 border border-gray-300 rounded bg-white focus:outline-none focus:ring-0 focus:border-blue-500 cursor-pointer"
              required
            >
              <option value="Wallet" selected={true}>
                Wallet
              </option>
              <option value="Original Source">Original Source</option>
            </select>
          </div>

          {/* Reason Field */}
          <div>
            <label htmlFor="reason" className="block mb-2 text-sm font-medium">
              Reason for Refund *
            </label>
            <select
              id="reason"
              name="reason"
              className="w-full px-4 py-3 border border-gray-300 rounded bg-white focus:outline-none focus:ring-0 focus:border-blue-500 cursor-pointer"
              required
              onChange={(e) => setShowOtherReason(e.target.value === "Other")}
            >
              <option value="">Select a reason</option>
              {reasonList.map((reason, index) => (
                <option key={index} value={reason}>
                  {reason}
                </option>
              ))}
            </select>

            {/* Conditionally show other reason input */}
            {showOtherReason && (
              <div className="mt-2">
                <label
                  htmlFor="otherReason"
                  className="block mb-2 text-sm font-medium"
                >
                  Please specify *
                </label>
                <input
                  id="otherReason"
                  name="otherReason"
                  type="text"
                  className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-0 focus:border-blue-500"
                  required={showOtherReason}
                />
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 mt-6">
            <button
              type="button"
              className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-50"
              onClick={() => setIsImportModalOpen(false)}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-black text-white rounded hover:bg-gray-800"
            >
              Process Refund
            </button>
          </div>
        </form>
      </Modal>

      {/* Return/Cancel Modal */}
      <Modal
        isOpen={isReturnModalOpen}
        onRequestClose={() => setIsReturnModalOpen(false)}
        contentLabel="Return Modal"
        className="bg-white w-full max-w-md rounded-lg p-6 shadow-lg mx-auto my-20 relative"
        overlayClassName="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-[1000]"
      >
        <button
          onClick={() => setIsReturnModalOpen(false)}
          className="absolute top-4 right-4 text-gray-500 hover:text-black"
        >
          <Close />
        </button>

        <h2 className="text-xl font-bold mb-4">
          {modalType === "return" ? "Return" : "Cancel"} Order
        </h2>

        <form onSubmit={returnFormik.handleSubmit} className="space-y-4">
          {
            (orderData?.order?.return?.request_status != "Requested") &&
            <div>
              <label className="block mb-2 text-sm font-medium">Reason</label>
              <select
                name="returnReason"
                className="w-full px-4 py-3 border border-gray-300 rounded bg-white focus:outline-none focus:ring-0 focus:border-blue-500 cursor-pointer"
                value={returnFormik.values.returnReason}
                onChange={(e) => {
                  setShowCustomReason(e.target.value === "Other");
                  returnFormik.handleChange(e);
                }}
                onBlur={returnFormik.handleBlur}
              >
                <option value="">
                  Select {modalType === "return" ? "Return" : "Cancellation"}{" "}
                  Reason
                </option>
                {(modalType === "return" ? returnReasonList : reasonList).map(
                  (reason, index) => (
                    <option key={index} value={reason}>
                      {reason}
                    </option>
                  )
                )}
              </select>
              {returnFormik.touched.returnReason &&
                returnFormik.errors.returnReason && (
                  <p className="text-red text-xs mt-1">
                    {returnFormik.errors.returnReason}
                  </p>
                )}

              <label className="block mb-2 text-sm font-medium mt-4">
                Refund Type
              </label>
              <select
                name="refundType"
                className="w-full px-4 py-3 border border-gray-300 rounded bg-white focus:outline-none focus:ring-0 focus:border-blue-500 cursor-pointer"
                value={returnFormik.values.refundType}
                onChange={returnFormik.handleChange}
                onBlur={returnFormik.handleBlur}
              >
                <option value="Wallet">Wallet</option>
                <option value="Original Source">Original Source</option>
              </select>
              {returnFormik.touched.refundType &&
                returnFormik.errors.refundType && (
                  <p className="text-red text-xs mt-1">
                    {returnFormik.errors.refundType}
                  </p>
                )}
            </div>
          }

          {
            (orderData?.order?.return?.request_status === "Requested") &&
            <div>
              <label className="block mb-0 text-sm font-medium">Reason</label>
              <div className="font-semibold">
                {orderData?.order?.return?.reason}
              </div>
            </div>
          }

          {showCustomReason && (
            <div>
              <label className="block mb-2 text-sm font-medium">
                Please specify
              </label>
              <input
                type="text"
                name="customReason"
                placeholder="Enter your reason"
                className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-0 focus:border-blue-500"
                value={returnFormik.values.customReason}
                onChange={returnFormik.handleChange}
                onBlur={returnFormik.handleBlur}
              />
              {returnFormik.touched.customReason &&
                returnFormik.errors.customReason && (
                  <p className="text-red text-xs mt-1">
                    {returnFormik.errors.customReason}
                  </p>
                )}
            </div>
          )}

          <div className="flex justify-end gap-2 mt-6">
            <button
              type="button"
              className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-50"
              onClick={() => setIsReturnModalOpen(false)}
            >
              Cancel
            </button>
            {!returnType ? (
              <>
                <button
                  type="submit"
                  className="px-4 py-2 bg-black text-white rounded hover:bg-gray-800 disabled:opacity-50"
                  disabled={returnFormik.isSubmitting}
                >
                  {returnFormik.isSubmitting
                    ? "Processing..."
                    : `Confirm ${modalType === "return" ? "Return" : "Cancellation"
                    }`}
                </button>

                {modalType === "return" && (
                  <button
                    type="button"
                    className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-50"
                    onClick={() => rejectReturnOrder(false)}
                  >
                    Reject Return
                  </button>
                )}
              </>
            ) : (
              <button
                type="button"
                className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-50"
                onClick={() => returnOrder(false)}
              >
                Product Return
              </button>
            )}
          </div>
        </form>
      </Modal>

      {/* Reject Cancel Modal */}
      <Modal
        isOpen={isRejectCancelModalOpen}
        onRequestClose={() => setIsRejectCancelModalOpen(false)}
        contentLabel="Return Modal"
        className="bg-white w-full max-w-md rounded-lg p-6 shadow-lg mx-auto my-20 relative"
        overlayClassName="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-[1000]"
      >
        <button
          onClick={() => setIsRejectCancelModalOpen(false)}
          className="absolute top-4 right-4 text-gray-500 hover:text-black"
        >
          <Close />
        </button>

        <h2 className="text-xl font-bold mb-4">Reject Order</h2>

        <form onSubmit={rejectFormik.handleSubmit} className="space-y-4">
          <div>
            <label className="block mb-2 text-sm font-medium">Reason</label>
            <select
              name="rejectionReason"
              className="w-full px-4 py-3 border border-gray-300 rounded bg-white focus:outline-none focus:ring-0 focus:border-blue-500 cursor-pointer"
              value={rejectFormik.values.rejectionReason}
              onChange={(e) => {
                setShowCustomReason(e.target.value === "Other");
                rejectFormik.handleChange(e);
              }}
              onBlur={rejectFormik.handleBlur}
            >
              <option value="">Select Reject Order Reason</option>
              {rejectOrder.map((reason, index) => (
                <option key={index} value={reason}>
                  {reason}
                </option>
              ))}
            </select>
            {rejectFormik.touched.rejectionReason &&
              rejectFormik.errors.rejectionReason && (
                <p className="text-red text-xs mt-1">
                  {rejectFormik.errors.rejectionReason}
                </p>
              )}
          </div>

          {showCustomReason && (
            <div>
              <label className="block mb-2 text-sm font-medium">
                Please specify
              </label>
              <input
                type="text"
                name="otherRejectReason"
                placeholder="Enter your reason"
                className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-0 focus:border-blue-500"
                value={rejectFormik.values.otherRejectReason}
                onChange={rejectFormik.handleChange}
                onBlur={rejectFormik.handleBlur}
              />
              {rejectFormik.touched.otherRejectReason &&
                rejectFormik.errors.otherRejectReason && (
                  <p className="text-red text-xs mt-1">
                    {rejectFormik.errors.otherRejectReason}
                  </p>
                )}
            </div>
          )}

          <div className="flex justify-end gap-2 mt-6">
            <button
              type="button"
              className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-50"
              onClick={() => setIsRejectCancelModalOpen(false)}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-black text-white rounded hover:bg-gray-800 disabled:opacity-50"
            //disabled={rejectFormik.isSubmitting}
            >
              {rejectFormik.isSubmitting ? "Processing..." : `Reject Order`}
            </button>
          </div>
        </form>
      </Modal>
    </div >
  );
};

export default OrderView;
