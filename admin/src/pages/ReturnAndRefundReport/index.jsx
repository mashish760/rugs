 
import { Add, Close, ImportExport } from "@mui/icons-material";
import MotionComp from "../../sharedComponents/MotionComp";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import BackButton from '../../sharedComponents/BackButton';
import Modal from "react-modal";
import ImportOrder from "../../sharedComponents/ImportOrder";
import { useSetter } from "../../hooks/setter";
import { returnListAPI } from "../../constant/url";
import dayjs from 'dayjs';
import calendar from 'dayjs/plugin/calendar';
import relativeTime from 'dayjs/plugin/relativeTime';
import ReturnAndRefundReportHeader from "../../components/ReturnAndRefundHeader";
import ReturnAndRefundReportTable from "../../components/Reports/ReturnAndRefundTable";
import { saveAs } from 'file-saver';
import Papa from 'papaparse';
dayjs.extend(calendar);
dayjs.extend(relativeTime);
Modal.setAppElement("#root");

const ReturnAndRefundReport = () => {
  const navigate = useNavigate();
  const { callSetter } = useSetter();
  const [rows, setRows] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [flagData, setFlagData] = useState([]);
  useEffect(() => {
    fetchProductList(flagData);
  }, [flagData])
  const fetchProductList = async (params = {}) => {
    try {
      const { page = 1, limit = 10, search = "", status = "All", flag = "all", fromDate = undefined, toDate = undefined,selectedTab="All" } = params;

      const response = await callSetter({
        url: returnListAPI,
        bodyData: {
          page,
          limit,
          search,
          flag: flag === "all" ? "" : flag,
          status: status === "All" ? "" : status,
          returnStatus:selectedTab=="All"?undefined:selectedTab,
          fromDate,
          toDate
        },
      });
      setTotalCount(response?.data?.count || 0);
      if (response?.status) {
        const orders = response?.data?.returns.map((order) => {
          return {
            id: order?.id,
            returnId: `RFDDB${order?.id}`,
            orderId: `${order?.order_id}`,
            orderNo: `${order?.orderNo ? '#' + order.orderNo : 'N/A'}`,
            reason: order?.reason,
            customer: order?.custName || 'N/A',
            returnStatus: order?.request_status,
            refundAmount: order?.amount || "0.00",
            requestDate: dayjs(order?.request_date_time).format('YYYY-MM-DD'),
            returnDate: order?.return_date_time ? dayjs(order?.return_date_time).format('YYYY-MM-DD') : 'N/A',
          }
        });
        setRows(orders)
      } else {
        setRows([]);
      }
    } catch (err) {
      console.error("Error fetching product data:", err);
      // setError("Error fetching product data. Please try again later.");
    }
  };
  const handleDownload = async () => {
    try {
      const { page = 1, limit = limit, search = "", status = "All", flag = "all", fromDate = undefined, toDate = undefined } = flagData;
      const response = await callSetter({
        url: returnListAPI,
        bodyData: {
          page:1,
          limit:100000,
          search,
          flag: flag === "all" ? "" : flag,
          status: status === "All" ? "" : status,
          fromDate,
          toDate
        },
      });
      if (response?.status) {
        const orders = response?.data?.returns.map((order) => {
          return {
            "return Id": `RFDDB${order?.id}`,
            "Order No": `${order?.order_no ? '#' + order.order_no : 'N/A'}`,
            reason: order?.reason,
            "Customer Name": order?.custName || 'N/A',
            "Return Status": order?.request_status,
            "Refund Amount": order?.amount || "0.00",
            "Request Date": dayjs(order?.request_date_time).format('YYYY-MM-DD'),
            "Return Date": order?.return_date_time ? dayjs(order?.return_date_time).format('YYYY-MM-DD') : 'N/A',
          }
        });

        const csv = Papa.unparse(orders);
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        saveAs(blob, "return-report.csv");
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
            <h1 className="text-textPri font-bold text-[18px]"> Return Report</h1>
          </div>
        </MotionComp>

        {/* Buttons */}
        <div className="flex flex-row justify-end items-center gap-2">
          <button className="gray-button" onClick={() => navigate("")}>
            <p className="text-black" onClick={() => { handleDownload() }}>Export</p>
          </button>
        </div>
      </div>

      <ReturnAndRefundReportHeader tableHeader={{ totalCount: totalCount }} flagFun={setFlagData} setFlagFun={flagData}/>
      <ReturnAndRefundReportTable
        totalCount={totalCount}
        setTotalCount={setTotalCount}
        rows={rows}
        flagFun={setFlagData}
        setFlagFun={flagData}
      />
    </div>
  );
};

export default ReturnAndRefundReport;