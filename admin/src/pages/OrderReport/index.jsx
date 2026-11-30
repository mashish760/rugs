 
import { ImportExport } from "@mui/icons-material";
import MotionComp from "../../sharedComponents/MotionComp";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import BackButton from '../../sharedComponents/BackButton';
import Modal from "react-modal";
import { useSetter } from "../../hooks/setter";
import { orderListApi } from "../../constant/url";
import dayjs from 'dayjs';
import calendar from 'dayjs/plugin/calendar';
import relativeTime from 'dayjs/plugin/relativeTime';
import OrderTable from "../../components/AllOrderTable/OrderTable";
import OrderListHeader from "../../components/OrderListHeader";
import { saveAs } from 'file-saver';
import Papa from 'papaparse';
dayjs.extend(calendar);
dayjs.extend(relativeTime);
Modal.setAppElement("#root");

const OrderReport = () => {
  const navigate = useNavigate();
  const { callSetter } = useSetter();
  const [rows, setRows] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [flagData, setFlagData] = useState([]);
  const [orderHeader, setOrderHeader] = useState([]);

  const fetchOrderList = async (params = {}) => {
    try {
      const { page = 1, limit = 10, search = "", status = "All", flag = "all", fromDate = undefined, toDate = undefined, order_status = undefined, delevery_status = undefined } = params;

      const response = await callSetter({
        url: orderListApi,
        bodyData: {
          page,
          limit,
          search,
          flag: flag === "all" ? "" : flag,
          status: status === "All" ? "" : status,
          fromDate,
          toDate,
          order_status: order_status ? order_status : undefined,
          delevery_status: delevery_status ? delevery_status : undefined,
        },
      });

      setTotalCount(response?.data?.totalRecords || 0);
      if (response?.data?.orders) {
        const orders = response?.data?.orders.map((order) => {
          return {
            id: order?.id,
            Order: order?.order_no,
            Date: dayjs(order?.order_date).format('YYYY-MM-DD'),
            Customer: order?.customer,
            Channel: order?.channel || "Web",
            Total: order?.total_amount,
            PaymentStatus: order?.payment_status,
            OrderStatus: order?.order_status,
            DeliveryStatus: order?.delivery_status,
            Quantity: order?.total_items,
            PaymentMode: order?.payment_mode,
          }
        });
        setRows(orders);
        setOrderHeader(response?.data?.orderHeader)
      } else {
        setRows([]);
      }
    } catch (err) {
      console.error("Error fetching order data:", err);
    }
  };
  useEffect(() => {
    fetchOrderList(flagData);
  }, [flagData]);
  const handleDownload = async () => {
    try {
     
      const { page = 1, limit = 10000000, search = "", status = "All", flag = "all", fromDate = undefined, toDate = undefined, order_status = undefined, delevery_status = undefined } = flagData;
      const response = await callSetter({
        url: orderListApi,
        bodyData: {
          page: 1,
          limit: 10000000,
          search,
          flag: flag === "all" ? "" : flag,
          status: status === "All" ? "" : status,
          fromDate,
          toDate,
          order_status: order_status,
          delevery_status: delevery_status,
        },
      });
      if (response?.status) {
        const orders = response?.data?.orders.map((order) => {
          return {
            id: order?.id,
            "Order No": order?.order_no,
            "Customer": order?.customer,
            Total: order?.total_amount,
            "Payment Status": order?.payment_status,
            "Order Status": order?.order_status,
            "Delivery Status": order?.delivery_status,
            Quantity: order?.total_items,
            "Payment Mode": order?.payment_mode,
            Channel: order?.channel || "Web",
            Date: dayjs(order?.order_date).format('YYYY-MM-DD'),
          }
        });
        console.log(orders, "*******************************888888888888888888888")
        const csv = Papa.unparse(orders);
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        saveAs(blob, "Orders.csv");
      }
    } catch (error) {
      console.error("Error exporting products:", error);
    }
  };

  return (
    <div className="w-full py-6 px-6 flex flex-col">
      {/* Header Section */}
      <div className="w-full flex md:flex-row flex-col justify-between md:items-center mb-6 mt-2 gap-2">
        <MotionComp direction={"left"} className="text-textPri font-bold text-[18px]">
          <div className="flex flex-row justify-end align-middle items-center gap-2">
            <h1 className="text-textPri font-bold text-[18px]"> Order Report</h1>
          </div>
        </MotionComp>

        {/* Buttons */}
        <div className="flex flex-row justify-end items-center gap-2">
          <button className="gray-button" onClick={() => navigate("")}>
            <p className="text-black" onClick={() => { handleDownload() }}>Export</p>
          </button>
        </div>
      </div>
      <OrderListHeader orderHeader={orderHeader} flagFun={setFlagData} setFlagFun={flagData} />
      <OrderTable
        totalCount={totalCount}
        rows={rows}
        page={page}
        setPage={setPage}
        limit={limit}
        setLimit={setLimit}
        flagFun={setFlagData}
        setFlagFun={flagData}
      />
    </div>
  );
};

export default OrderReport;