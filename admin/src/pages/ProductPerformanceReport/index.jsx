 
import { Add, Close, ImportExport } from "@mui/icons-material";
import MotionComp from "../../sharedComponents/MotionComp";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import BackButton from '../../sharedComponents/BackButton';
import Modal from "react-modal";
import ImportOrder from "../../sharedComponents/ImportOrder";
import { useSetter } from "../../hooks/setter";
import { productPerformanceReportAPI } from "../../constant/url";
import dayjs from 'dayjs';
import calendar from 'dayjs/plugin/calendar';
import relativeTime from 'dayjs/plugin/relativeTime';
import { saveAs } from 'file-saver';
import Papa from 'papaparse';
import ProductPerformanceReportHeader from "../../components/ProductPerformanceReportHeader";
import ProductPerformanceReportTable from "../../components/Reports/ProductPerformanceReportTable";

dayjs.extend(calendar);
dayjs.extend(relativeTime);
Modal.setAppElement("#root");

const ProductPerformanceReport = () => {
  const navigate = useNavigate();
  const { callSetter } = useSetter();
  const [rows, setRows] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [status, setStatus] = useState("All");
  const [flag, setFlag] = useState("all");
  const [flagData, setFlagData] = useState([]);
  const [totalProductsSold, setTotalProductsSold] = useState(0);
  useEffect(()=>{
    fetchReport(flagData);
  },[flagData])
  const fetchReport = async (params = {}) => {
    const { page, limit, search, fromDate = undefined, toDate = undefined } = params;
    try {
      const response = await callSetter({
        url: productPerformanceReportAPI,
        bodyData: {
          page,
          limit,
          search,
          flag: flag === "all" ? "" : flag,
          status: status === "All" ? "" : status,
          fromDate,
          toDate
        },
      });
      if (response?.status) {
        setTotalCount(response?.data?.totalRecords || 0);
        setTotalProductsSold(response?.data?.totalProductsSold)
        const products = response?.data?.mappedProducts?.map((product) => ({
          id: product?.id,
          productId: `PRODB${product?.id}`,
          SignupDate: dayjs(product?.created_at).format('YYYY-MM-DD') || 'N/A',
          revenue: product?.revenue || "0.00",
          stockRemaining: product?.stockQty,
          unitsSold: product?.unitsSold,
          avgRating: product?.avgRating,
          returnRate: product?.returnRate || 0,
          productName: product?.name || 'N/A'
        })) || [];

        setRows(products);
      }
    } catch (err) {
      console.error("Error fetching sales report:", err);
      setRows([]);
      setTotalCount(0);
    } finally {
    }
  };
  const handleDownload = async () => {
    try {
      const { page = 1, limit = limit, search = "", status = "All", flag = "all", fromDate = undefined, toDate = undefined } = flagData;
      const response = await callSetter({
        url: productPerformanceReportAPI,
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
        const products = response?.data?.mappedProducts?.map((product) => ({
          "product Id": `PRODB${product?.id}`,
          "Product Name": product?.name || 'N/A',
          revenue: product?.revenue || "0.00",
          "Stock Remaining": product?.stockQty,
          "Unit Sold": product?.unitsSold,
          "AVG Rating": product?.avgRating,
          "Return Rate": product?.returnRate || 0,
          "Signup Date": dayjs(product?.created_at).format('YYYY-MM-DD') || 'N/A',
        })) || [];
        const csv = Papa.unparse(products);
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        saveAs(blob, "product-performance-report.csv");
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
            <BackButton /><h1 className="text-textPri font-bold text-[18px]"> Product Performance Report</h1>
          </div>
        </MotionComp>

        {/* Buttons */}
        <div className="flex flex-row justify-end items-center gap-2">
          <button className="gray-button" onClick={() => navigate("")}>
            <p className="text-black" onClick={() => { handleDownload() }}>Export</p>
          </button>
        </div>
      </div>

      <ProductPerformanceReportHeader fetchReport={fetchReport} tableHeader={{totalProductsSold:totalProductsSold}} flagFun={setFlagData} setFlagFun={flagData}/>
      <ProductPerformanceReportTable
        totalCount={totalCount}
        setTotalCount={setTotalCount}
        rows={rows}
        fetchReport={fetchReport}
        flagFun={setFlagData}
        setFlagFun={flagData}
      />
    </div>
  );
};

export default ProductPerformanceReport;