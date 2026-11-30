 
import { Add, Close, ImportExport } from "@mui/icons-material";
import MotionComp from "../../sharedComponents/MotionComp";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import BackButton from "../../sharedComponents/BackButton";
import Modal from "react-modal";
import ImportOrder from "../../sharedComponents/ImportOrder";
import { useSetter } from "../../hooks/setter";
import { userReportAPI } from "../../constant/url";
import dayjs from "dayjs";
import calendar from "dayjs/plugin/calendar";
import relativeTime from "dayjs/plugin/relativeTime";
import CustomerReportTable from "../../components/Reports/CustomerReportTable";
import CustomerReportHeader from "../../components/customerReportHeader";
import { saveAs } from "file-saver";
import Papa from "papaparse";

dayjs.extend(calendar);
dayjs.extend(relativeTime);
Modal.setAppElement("#root");

const CustomerReport = () => {
  const navigate = useNavigate();
  const { callSetter } = useSetter();
  const [loading, setLoading] = useState([]);
  const [rows, setRows] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [flag, setFlag] = useState("all");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [flagData, setFlagData] = useState({});
  const [headerData, setHeaderData] = useState({});
  useEffect(() => {
    fetchReport(flagData);
  }, [flagData]);

  const fetchReport = async (params = {}) => {
    const {
      page,
      limit,
      search,
      fromDate = undefined,
      toDate = undefined,
    } = params;
    setLoading(true);
    try {
      const response = await callSetter({
        url: userReportAPI,
        bodyData: {
          page,
          limit,
          search,
          flag: flag === "all" ? "" : flag,
          status: status === "All" ? "" : status,
          fromDate,
          toDate,
        },
      });
      if (response?.status) {
        setTotalCount(response?.data?.totalRecords || 0);
        const orders =
          response?.data?.users?.map((user) => ({
            id: user?.id,
            CustomerID: `DBCUST${user?.id}`,
            Name: user?.fullName || "N/A",
            Email: user?.email || "N/A",
            SignupDate: dayjs(user?.created_at).format("YYYY-MM-DD"),
            TotalOrders: user?.orderCount,
            TotalSpent: user?.totalOrderAmount || "0.00",
            LastPurchase: dayjs(user?.lastOrderDate).format("YYYY-MM-DD"),
            Status: user?.status,
            Location: user?.state,
          })) || [];

        setHeaderData(response?.data?.metrics);
        setRows(orders);
      }
    } catch (err) {
      console.error("Error fetching sales report:", err);
      setRows([]);
      setTotalCount(0);
    } finally {
      setLoading(false);
    }
  };
  const handleDownload = async () => {
    try {
      const {
        page = 1,
        limit = 1000000,
        search = "",
        status = "All",
        flag = "all",
        fromDate = undefined,
        toDate = undefined,
      } = flagData;
      const response = await callSetter({
        url: userReportAPI,
        bodyData: {
          page,
          limit,
          search,
          flag: flag === "all" ? "" : flag,
          status: status === "All" ? "" : status,
          fromDate,
          toDate,
        },
      });
      if (response?.status) {
        const orders =
          response?.data?.users?.map((user) => ({
            "Customer ID": `DBCUST${user?.id}`,
            Name: user?.fullName || "N/A",
            Email: user?.Email || "N/A",
            "Total Orders": user?.orderCount,
            "Total Spent": user?.totalOrderAmount || "0.00",
            Location: user?.state,
            "Signup Date": dayjs(user?.created_at).format("YYYY-MM-DD"),
            "Last Purchase": dayjs(user?.lastOrderDate).format("YYYY-MM-DD"),
            Status: user?.status,
          })) || [];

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
        <MotionComp
          direction={"left"}
          className="text-textPri font-bold text-[18px]"
        >
          <div className="flex flex-row justify-end align-middle items-center gap-2">
            <BackButton />
            <h1 className="text-textPri font-bold text-[18px]">
              {" "}
              Customer Report
            </h1>
          </div>
        </MotionComp>

        {/* Buttons */}
        <div className="flex flex-row justify-end items-center gap-2">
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

      <CustomerReportHeader
        flagFun={setFlagData}
        headerData={headerData}
        setFlagFun={flagData}
      />
      <CustomerReportTable
        totalCount={totalCount}
        setTotalCount={setTotalCount}
        rows={rows}
        flagFun={setFlagData}
        setFlagFun={flagData}
      />
    </div>
  );
};

export default CustomerReport;
