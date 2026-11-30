 
import { Add, Close } from "@mui/icons-material";
import MotionComp from "../sharedComponents/MotionComp";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import BackButton from "../sharedComponents/BackButton";
import EnquiryTable from "../components/EnquiryTable/index";
import Modal from "react-modal";
import ImportOrder from "../sharedComponents/ImportOrder";
import { useSetter } from "../hooks/setter";
import { useSetterRow } from "../hooks/setterRow";
import { enquiryListApi } from "../constant/url";
import dayjs from "dayjs";
import calendar from "dayjs/plugin/calendar";
import relativeTime from "dayjs/plugin/relativeTime";
import { useFormik } from "formik";
import * as Yup from "yup";
import { toast, ToastContainer } from "react-toastify";
import { saveAs } from "file-saver";
import Papa from "papaparse";
dayjs.extend(calendar);
dayjs.extend(relativeTime);
Modal.setAppElement("#root");

const B2bListEnquiry = () => {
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
        url: enquiryListApi,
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

      setTotalCount(response?.data.totalRecords || 0);
      if (response?.data?.enquiries) {
        const orders = response?.data?.enquiries.map((order, index) => ({
          id: order?.id,
          sn: index + 1,
          Date: dayjs(order?.created_at).format("YYYY-MM-DD"),
          Customer: order?.user?.company_name || "N/A",
          phone: order?.user?.mobile_number,
          email: order?.user?.email,
          enquiry_details: order?.details,
          Quantity: order?.details.length,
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
      } = flagData;
      const response = await callSetter({
        url: enquiryListApi,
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
        console.log(response?.data);
        const orders = response?.data?.enquiries.map((order) => ({
          "Enquiry Id": `ENQ00${order?.id}`,
          "Company Name": order?.user?.company_name,
          Phone: order?.user?.mobile_number,
          Email: order?.user?.email,
          "No of products": order?.details?.length || 0,
          "Created Date": dayjs(order?.created_at).format("YYYY-MM-DD"),
        }));
        const csv = Papa.unparse(orders);
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        saveAs(blob, "enquiries.csv");
      } else {
        toast.error("No enquiries found to export");
      }
    } catch (error) {
      console.error("Error exporting enquiries:", error);
      toast.error("Failed to export enquiries");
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
            <BackButton />
            <h1 className="text-textPri font-bold text-[18px]"> Enquiry</h1>
          </div>
        </MotionComp>

        {/* Buttons */}
        <div className="flex flex-row justify-end items-center gap-2">
          {/* Create Order Button */}
          <button className="gray-button" onClick={() => navigate("")}>
            <p
              className="text-black"
              onClick={() => {
                handleDownload();
              }}
            >
              Export
            </p>
          </button>
        </div>
      </div>

      <EnquiryTable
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

export default B2bListEnquiry;
