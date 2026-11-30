 
import { Add, Close } from "@mui/icons-material";
import MotionComp from "../../sharedComponents/MotionComp";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import BackButton from '../../sharedComponents/BackButton';
import OrderTable from "../../components/AllOrderTable/OrderTable";
import OrderListHeader from "../../components/OrderListHeader";
import Modal from "react-modal";
import ImportOrder from "../../sharedComponents/ImportOrder";
import { useSetter } from "../../hooks/setter";
import { orderListApi } from "../../constant/url";
import dayjs from 'dayjs';
import calendar from 'dayjs/plugin/calendar';
import relativeTime from 'dayjs/plugin/relativeTime';
import { saveAs } from 'file-saver';
import Papa from 'papaparse';
import { toast } from "react-toastify";
dayjs.extend(calendar);
dayjs.extend(relativeTime);
Modal.setAppElement("#root");

const FailedOrderLogs = () => {
  const navigate = useNavigate();
  const { callSetter } = useSetter()
  const [ordersList, setOrdersList] = useState([]);
  const [rows, setRows] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [flagData, setFlagData] = useState({});
  const [orderHeader, setOrderHeader] = useState({});
  const fetchOrderList = async (params = {}) => {
    try {
      const { page = 1, limit = 10, search = "", status = "All", flag = "all", order_status = undefined, delevery_status = undefined, fromDate = undefined, toDate = undefined, type = 'fail' } = params;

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
          type
        },
      });

      setTotalCount(response?.data?.totalRecords || 0);
      setOrderHeader(response?.data?.orderHeader);
      if (response?.data?.orders) {
        const orders = response?.data?.orders.map((order) => {
          return {
            id: order?.id,
            Order: order?.order_no,
            Date: dayjs(order?.order_date).format('YYYY-MM-DD'),
            Customer: order?.customer,
            Channel: order?.source || "Web",
            Total: order?.total_amount,
            PaymentStatus:order?.payment_status=="fail"?"Failed":order?.payment_status,
            OrderStatus: order?.order_status=="fail"?"Failed":order?.order_status,
            DeliveryStatus: order?.delivery_status,
            Quantity: order?.total_items,
            PaymentMode: order?.payment_mode,
          }
        })
        setRows(orders)
        // setOrdersList(response?.data?.orders);
      } else {
        setRows([]);
      }
    } catch (err) {
      console.error("Error fetching product data:", err);
      // setError("Error fetching product data. Please try again later.");
    }
  };

  useEffect(() => {
    fetchOrderList(flagData);
  }, [flagData]);
  const handleDownload = async () => {
    try {
      const { page = 1, limit = 10, search = "", status = "All", flag = "all", order_status = undefined, delevery_status = undefined, fromDate = undefined, toDate = undefined, type = 'fail' } = flagData;
      const response = await callSetter({
        url: orderListApi,
        bodyData: {
          page: 1,
          limit: 100000,
          search,
          flag: flag === "all" ? "" : flag,
          status: status === "All" ? "" : status,
          order_status,
          delevery_status,
          fromDate,
          toDate,
          type
        },
      });

      if (response?.data?.orders) {
        const formattedOrders = response.data.orders.map(order => ({
          Order: order?.order_no,
          "Customer Name": order?.customer,
          "Customer Mobile": order?.customer_mobile || '0000000',
          "Channel": order?.source || "Web",
          "Total": order?.total_amount,
          "Payment Status": order?.payment_status,
          "Order Status": order?.order_status,
          "Delivery Status": order?.delivery_status,
          "Quantity": order?.total_items,
          "Payment Mode": order?.payment_mode,
          Date: dayjs(order?.order_date).format('YYYY-MM-DD'),
        }));

        const csv = Papa.unparse(formattedOrders);
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        saveAs(blob, "FailedOrder.csv");
      }
    } catch (error) {
      console.error("Error exporting Orders:", error);
      toast.error("Failed to export Orders");
    }
  };
  return (
    <div className="w-full py-6 px-6 flex flex-col">
      {/* Header Section */}
      <div className="w-full flex md:flex-row flex-col justify-between md:items-center mb-6 mt-2 gap-2">
        <MotionComp direction={"left"} className="text-textPri font-bold text-[18px]">
          <div className="flex flex-row justify-end align-middle items-center gap-2">
            <h1 className="text-textPri font-bold text-[18px]">Failed Orders</h1>
          </div>
        </MotionComp>

        {/* Buttons */}
        <div className="flex flex-row justify-end items-center gap-2">

          {/* Create Order Button */}
          <button className="gray-button" onClick={() => navigate("")}>
            <p className="text-black" onClick={() => { handleDownload() }}>Export</p>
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

      <OrderListHeader fetchOrderList={fetchOrderList} flagFun={setFlagData} orderHeader={orderHeader} setFlagFun={flagData} />
      <OrderTable totalCount={totalCount} setTotalCount={setTotalCount} rows={rows} fetchOrderList={fetchOrderList} type="fail" flagFun={setFlagData} setFlagFun={flagData} />

      {/* Import Modal */}
      <Modal
        isOpen={isImportModalOpen}
        onRequestClose={() => setIsImportModalOpen(false)}
        contentLabel="Import Modal"
        className="bg-white  w-[90vw]  max-w-2xl rounded-lg p-6 shadow-lg  mx-auto mt-20 relative"
        overlayClassName="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-[1000]"

      >
        {/* Close Button (Top Right) */}
        <button
          onClick={() => setIsImportModalOpen(false)}
          className="absolute top-3 right-3 text-gray-500 hover:text-black"
        >
          <Close fontSize="large" />
        </button>

        <h2 className="text-xl font-bold mb-4">Import Orders</h2>
        <ImportOrder />

        {/* Modal Buttons */}
        <div className="flex justify-end mt-4 gap-2">
          <button
            className="gray-button"
            onClick={() => setIsImportModalOpen(false)}
          >
            Cancel
          </button>
          <button className="White-button">
            Upload
          </button>
        </div>
      </Modal>
    </div>
  );
};

export default FailedOrderLogs;
