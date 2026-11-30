 
import { Add, Close } from "@mui/icons-material";
import MotionComp from "../../sharedComponents/MotionComp";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import BackButton from "../../sharedComponents/BackButton";
import OrderTable from "../../components/AllOrderTable/OrderTable";
import OrderListHeader from "../../components/OrderListHeader";
import Modal from "react-modal";
import ImportOrder from "../../sharedComponents/ImportOrder";
import { useSetter } from "../../hooks/setter";
import { useSetterRow } from "../../hooks/setterRow";
import { orderListApi, cancelOrderAPI } from "../../constant/url";
import dayjs from "dayjs";
import calendar from "dayjs/plugin/calendar";
import relativeTime from "dayjs/plugin/relativeTime";
import { useFormik } from "formik";
import * as Yup from "yup";
import { toast, ToastContainer } from "react-toastify";
import TextEditor from "../../sharedComponents/TextEditor";
import { saveAs } from "file-saver";
import Papa from "papaparse";
dayjs.extend(calendar);
dayjs.extend(relativeTime);
Modal.setAppElement("#root");

const AddOrder = () => {
  const navigate = useNavigate();
  const { callSetter } = useSetter();
  const { callSetterRow } = useSetterRow();

  const [rows, setRows] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);
  const [orderId, setOrderId] = useState(null);
  const [channelName, setChannelName] = useState(null);
  const [modalType, setModalType] = useState("return"); // 'return' or 'cancel'
  const [showCustomReason, setShowCustomReason] = useState(false);
  const [flagData, setFlagData] = useState({});
  const [orderHeader, setOrderHeader] = useState({});
  const [fromDate, setFromDate] = useState({});
  const [toDate, setToDate] = useState({});
  const [isExporting, setIsExporting] = useState(false);
  const returnReasonList = [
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

  const fetchOrderList = async (params = {}) => {
    try {
      const {
        page = 1,
        limit = 10,
        search = "",
        status = "All",
        flag = "all",
        order_status = undefined,
        delevery_status = undefined,
        fromDate = undefined,
        toDate = undefined,
        customerId = undefined,
      } = params;

      const response = await callSetter({
        url: orderListApi,
        bodyData: {
          page,
          limit,
          search,
          flag: flag === "all" ? "" : flag,
          status: status === "All" ? "" : status,
          order_status,
          delevery_status,
          fromDate,
          toDate,
          customerId,
        },
      });

      setTotalCount(response?.data?.totalRecords || 0);
      if (response?.data?.orders) {
        const orders = response?.data?.orders.map((order) => ({
          id: order?.id,
          Order: order?.order_no,
          Date: dayjs(order?.order_date).format("YYYY-MM-DD"),
          Customer: order?.customer,
          Channel: order?.source || "Web",
          Total: order?.total_amount,
          PaymentStatus: order?.payment_status,
          OrderStatus: order?.order_status,
          returnRequested: order?.return_requested,
          DeliveryStatus: order?.delivery_status,
          Quantity: order?.total_items,
          PaymentMode: order?.payment_mode,
        }));
        setRows(orders);
        setOrderHeader(response?.data?.orderHeader);
      } else {
        setRows([]);
      }
    } catch (err) {
      console.error("Error fetching product data:", err);
    }
  };
  useEffect(() => {
    fetchOrderList(flagData);
  }, [flagData]);
  const handleDownload = async () => {
    setIsExporting(true);
    try {
      const {
        page = 1,
        limit = 10,
        search = undefined,
        status = "All",
        flag = "all",
        order_status = undefined,
        delevery_status = undefined,
        fromDate = undefined,
        toDate = undefined,
        customerId = undefined,
      } = flagData;
      const response = await callSetter({
        url: orderListApi,
        bodyData: {
          page: 1,
          limit: 1000000,
          search,
          flag: flag === "all" ? "" : flag,
          status: status === "All" ? "" : status,
          order_status,
          delevery_status,
          fromDate,
          toDate,
          customerId,
        },
      });
      if (response?.status) {
        const orders = response?.data?.orders.map((order) => ({
          "Order No": order?.order_no,
          "Customer Name": order?.customer,
          Total: order?.total_amount,
          "Payment Status": order?.payment_status,
          "Order Status": order?.order_status,
          "Delivery Status": order?.delivery_status,
          Quantity: order?.total_items,
          "Payment Mode": order?.payment_mode,
          Channel: order?.source || "Web",
          Date: dayjs(order?.order_date).format("YYYY-MM-DD"),
        }));
        const csv = Papa.unparse(orders);
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        saveAs(blob, "products.csv");
      } else {
        toast.error("No products found to export");
      }
    } catch (error) {
      console.error("Error exporting products:", error);
      toast.error("Failed to export products");
    } finally {
      setIsExporting(false); // Stop loading regardless of success/failure
    }
  };

  const handleOpenReturnModal = (type) => {
    setModalType(type);
    setIsReturnModalOpen(true);
    returnFormik.resetForm();
    setShowCustomReason(false);
  };
  const returnFormik = useFormik({
    initialValues: {
      returnReason: "",
      customReason: "",
      remark: "",
    },
    validationSchema: Yup.object({
      returnReason: Yup.string().required("Reason is required"),
      // customReason: Yup.string().when('returnReason', {
      //   is: 'Other',
      //   then: Yup.string().required('Please specify your reason')
      // }),
      remark: Yup.string(),
    }),
    onSubmit: async (values) => {
      try {
        const url = `${cancelOrderAPI}`;
        const response = await callSetterRow({
          url,
          bodyData: {
            cancellationReason:
              values.returnReason !== "Other" ? values.returnReason : undefined,
            otherCancellationReason:
              values.returnReason === "Other" ? values.customReason : undefined,
            refundType: channelName == "Admin" ? "Wallet" : values.refundType,
            id: orderId,
          },
        });

        if (response.status) {
          toast.success(response.msg);
          fetchOrderList();
        }
        // Handle return/cancel submission here
        console.log("Submitting:", values);
        setIsReturnModalOpen(false);
      } catch (error) {
        console.error("Error:", error);
      }
    },
  });

  return (
    <div className="w-full py-6 px-6 flex flex-col">
      {/* Header Section */}
      <div className="w-full flex md:flex-row flex-col justify-between md:items-center mb-6 mt-2 gap-2">
        <MotionComp
          direction={"left"}
          className="text-textPri font-bold text-[18px]"
        >
          <div className="flex flex-row justify-end align-middle items-center gap-2">
            {/* <BackButton /> */}
            <h1 className="text-textPri font-bold text-[18px]"> Order</h1>
          </div>
        </MotionComp>

        {/* Buttons */}
        <div className="flex flex-row justify-end items-center gap-2">
          {/* Create Order Button */}
          <button
            className="gray-button"
            onClick={() => navigate("")}
            disabled={isExporting} // Disable button while exporting
          >
            <p
              className="text-black"
              onClick={() => {
                handleDownload();
              }}
            >
              {isExporting ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2"></span>
                  Exporting...
                </>
              ) : (
                "Export"
              )}
            </p>
          </button>
          <button
            className="black-button"
            onClick={() => navigate("/create-orders")}
          >
            <p className="text-base">Create Order</p>
            <Add className="text-base" sx={{ fontSize: "20px" }} />
          </button>
        </div>
      </div>
      <OrderListHeader
        flagFun={setFlagData}
        setFlagFun={flagData}
        orderHeader={orderHeader}
      />
      <OrderTable
        totalCount={totalCount}
        setTotalCount={setTotalCount}
        rows={rows}
        setIsImportModalOpen={setIsReturnModalOpen}
        onOpenReturnModal={handleOpenReturnModal}
        orderIdFun={setOrderId}
        getChannelName={setChannelName}
        flagFun={setFlagData}
        setFlagFun={flagData}
      />

      {/* Import Modal */}
      <Modal
        isOpen={isImportModalOpen}
        onRequestClose={() => setIsImportModalOpen(false)}
        contentLabel="Import Modal"
        className="bg-white w-[90vw] max-w-2xl rounded-lg p-6 shadow-lg mx-auto mt-20 relative"
        overlayClassName="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-[1000]"
      >
        <button
          onClick={() => setIsImportModalOpen(false)}
          className="absolute top-3 right-3 text-gray-500 hover:text-black"
        >
          <Close fontSize="large" />
        </button>

        <h2 className="text-xl font-bold mb-4">Import Orders</h2>
        <ImportOrder />

        <div className="flex justify-end mt-4 gap-2">
          <button
            className="gray-button"
            onClick={() => setIsImportModalOpen(false)}
          >
            Cancel
          </button>
          <button className="White-button">Upload</button>
        </div>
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

        <h2 className="text-xl font-bold mb-4">Cancel Order</h2>

        <form onSubmit={returnFormik.handleSubmit} className="space-y-4">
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
              {returnReasonList.map((reason, index) => (
                <option key={index} value={reason}>
                  {reason}
                </option>
              ))}
            </select>
            {returnFormik.touched.returnReason &&
              returnFormik.errors.returnReason && (
                <p className="text-red text-xs mt-1">
                  {returnFormik.errors.returnReason}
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

          <div className="flex justify-end gap-2 mt-6">
            <button
              type="button"
              className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-50"
              onClick={() => setIsReturnModalOpen(false)}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-black text-white rounded hover:bg-gray-800 disabled:opacity-50"
              disabled={returnFormik.isSubmitting}
            >
              {returnFormik.isSubmitting
                ? "Processing..."
                : `Confirm Cancellation`}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AddOrder;
