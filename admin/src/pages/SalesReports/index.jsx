 
import { Add, Close, ImportExport } from "@mui/icons-material";
import MotionComp from "../../sharedComponents/MotionComp";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import BackButton from '../../sharedComponents/BackButton';
import Modal from "react-modal";
import { useSetter } from "../../hooks/setter";
import { salesReportAPI } from "../../constant/url";
import dayjs from 'dayjs';
import calendar from 'dayjs/plugin/calendar';
import relativeTime from 'dayjs/plugin/relativeTime';
import SalesReportTable from "../../components/Reports/SalesReportTable";
import SalesReportHeader from "../../components/SalesReportHeader";
import { saveAs } from 'file-saver';
import Papa from 'papaparse';
dayjs.extend(calendar);
dayjs.extend(relativeTime);
Modal.setAppElement("#root");

const SalesReport = () => {
  const navigate = useNavigate();
  const { callSetter } = useSetter();
  const [rows, setRows] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [flagData, setFlagData] = useState({});
  const [headerData, setHeaderData] = useState({});
  
   useEffect(() => {
    
      fetchSalesReport(flagData);
    }, [flagData]);
  const fetchSalesReport = async (params = {}) => {
    try {
      const { page = 1, limit = 10, search = "", status = "All", flag = "all", fromDate = undefined, toDate = undefined,order_status= "All"} = params;

      const response = await callSetter({
        url: salesReportAPI,
        bodyData: {
          page,
          limit,
          search,
          flag: flag === "all" ? "" : flag,
          status: status === "All" ? "" : status,
          order_status:order_status === "All" ? undefined : order_status,
          fromDate,
          toDate
        },
      });
      setTotalCount(response?.data?.count || 0);
      if (response?.status) {
        const orders = response?.data?.mappedOrders.map((order) => {
          return {
            id: order?.orderId,
            orderId: order?.order_no || 'N/A',
            date: dayjs(order?.date).format('YYYY-MM-DD'),
            unitsSold: order?.unitsSold,
            customer: order?.customerName || "N/A",
            grossSale: order?.total_amount,
            status: order?.orderStatus,
            channel: order?.channel,
          }
         
        });
         setHeaderData(response?.data?.headerData);
        setRows(orders);
      }

    } catch (err) {
      console.error("Error fetching product data:", err);
      setRows([]);
    }
  };
  const handleDownload = async () => {
    try {
      const { page = 1, limit = 1000000, search = "", status = "All", flag = "all", fromDate=undefined, toDate=undefined,order_status="All" } = flagData;
      const response = await callSetter({
        url: salesReportAPI,
        bodyData: {
          page:1,
          limit: 1000000,
          search,
          flag: flag === "all" ? "" : flag,
          status: status === "All" ? "" : status,
          order_status:order_status === "All" ? undefined : order_status,
          fromDate,
          toDate
        },
      });
      if (response?.status) {
        const orders = response?.data?.mappedOrders.map((order) => {
          return {
            orderId: order?.order_no || 'N/A',
            "customer Name": order?.customerName || "N/A",
            "Unit Sold": order?.unitsSold,
            "Sale Amount": order?.total_amount,
            status: order?.orderStatus,
            channel: order?.channel,
            date: dayjs(order?.date).format('YYYY-MM-DD'),
          }
        });

        const csv = Papa.unparse(orders);
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        saveAs(blob, "customer.csv");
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
            <BackButton /><h1 className="text-textPri font-bold text-[18px]"> Sales Report</h1>
          </div>
        </MotionComp>

        {/* Buttons */}
        <button className="gray-button" onClick={() => navigate("")}>
          <p className="text-black" onClick={() => { handleDownload() }}>Export</p>
        </button>
      </div>

      <SalesReportHeader headerData={headerData}  flagFun={setFlagData} setFlagFun={flagData}/>
      <SalesReportTable
        totalCount={totalCount}
        setTotalCount={setTotalCount}
        rows={rows}
         flagFun={setFlagData}
         setFlagFun={flagData}
      />
    </div>
  );
};

export default SalesReport;