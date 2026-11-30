 
import { Add, Close, ImportExport } from "@mui/icons-material";
import MotionComp from "../../sharedComponents/MotionComp";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import BackButton from '../../sharedComponents/BackButton';
import Modal from "react-modal";
import ImportOrder from "../../sharedComponents/ImportOrder";
import { useSetter } from "../../hooks/setter";
import { refundsOrderListAPI } from "../../constant/url";
import dayjs from 'dayjs';
import calendar from 'dayjs/plugin/calendar';
import relativeTime from 'dayjs/plugin/relativeTime';
import RefundReportHeader from "../../components/RefundHeader";
import RefundReportTable from "../../components/Reports/RefundTable";
import { saveAs } from 'file-saver';
import Papa from 'papaparse';
dayjs.extend(calendar);
dayjs.extend(relativeTime);
Modal.setAppElement("#root");

const RefundReport = () => {
  const navigate = useNavigate();
  const { callSetter } = useSetter();
  const [rows, setRows] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [flagData, setFlagData] = useState([]);
  useEffect(() => {
    fetchProductList(flagData);
  }, [flagData]);
  const fetchProductList = async (params = {}) => {
    try {
      const { page = 1, limit = 10, search = "", status = "All", flag = "all", fromDate = undefined, toDate = undefined,selectedTab } = params;

      const response = await callSetter({
        url: refundsOrderListAPI,
        bodyData: {
          page,
          limit,
          search,
          flag: flag === "all" ? "" : flag,
          status: status === "All" ? "" : status,
          fromDate,
          toDate,
          returnStatus:selectedTab === "All" ? undefined : selectedTab,
        },
      });
      setTotalCount(response?.data?.count || 0);
      if (response?.status) {
        const orders = response?.data?.refunds.map((order) => {
          return {
            id: order?.id,
            returnId: `RTNDB${order?.id}`,
            orderId: `#${order?.orderNo}`,
            reason: order?.reason,
            customer: order?.custName,
            returnStatus: order?.status,
            refundAmount: order?.amount,
            requestDate: dayjs(order?.request_date_time).format('YYYY-MM-DD'),
            resolvedDate: order?.payment_date_time ? dayjs(order?.payment_date_time).format('YYYY-MM-DD') : 'N/A',
          }
        });
        setRows(orders)
      } else {
        setRows([]);
      }
    } catch (err) {
      console.error("Error fetching product data:", err);
    }
  };
  const handleDownload = async () => {
    try {
      const { page = 1, limit = limit, search = "", status = "All", flag = "all", fromDate = undefined, toDate = undefined,selectedTab } = flagData;
      const response = await callSetter({
        url: refundsOrderListAPI,
        bodyData: {
          page:1,
          limit:100000,
          search,
          flag: flag === "all" ? "" : flag,
          status: status === "All" ? "" : status,
          fromDate,
          toDate,
          returnStatus:selectedTab === "All" ? undefined : selectedTab,
        },
      });
      if (response?.status) {
        const orders = response?.data?.refunds.map((order) => {
          return {
            "return Id": `RTNDB${order?.id}`,
            "orderId": `#${order?.orderNo}`,
            reason: order?.reason,
            customer: order?.custName,
            "Return Status": order?.status,
            "Refund Amount": order?.amount,
            "Request Date": dayjs(order?.request_date_time).format('YYYY-MM-DD'),
            "Resolved Date": order?.payment_date_time ? dayjs(order?.payment_date_time).format('YYYY-MM-DD') : 'N/A',
          }
        });
        const csv = Papa.unparse(orders);
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        saveAs(blob, "refund-report.csv");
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
           <h1 className="text-textPri font-bold text-[18px]"> Refund Report</h1>
          </div>
        </MotionComp>

        {/* Buttons */}
        <div className="flex flex-row justify-end items-center gap-2">
          <button className="gray-button" onClick={() => navigate("")}>
            <p className="text-black" onClick={() => { handleDownload() }}>Export</p>
          </button>
        </div>
      </div>

      <RefundReportHeader tableHeader={{ totalCount: totalCount }} flagFun={setFlagData} setFlagFun={flagData} />
      <RefundReportTable
        totalCount={totalCount}
        setTotalCount={setTotalCount}
        rows={rows}
        flagFun={setFlagData}
        setFlagFun={flagData}
      />
    </div>
  );
};

export default RefundReport;