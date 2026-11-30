 
import { Add } from "@mui/icons-material";
import MotionComp from "../../sharedComponents/MotionComp";
import { useNavigate } from "react-router-dom";
import ActionsPopover from "../../sharedComponents/ActionsPopover";
import BackButton from "../../sharedComponents/BackButton";
import { userListApi } from "../../constant/url";
import { useSetter } from "../../hooks/setter";
import AllCustomerTable from "../../components/AllCustomer/AllCustomerTable";
import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { saveAs } from "file-saver";
import Papa from "papaparse";
const CustomerSection = () => {
  const navigate = useNavigate();
  const [totalCount, setTotalCount] = useState(0);
  const { callSetter } = useSetter();
  const [userList, setUserList] = useState([]);
  const [error, setError] = useState("");
  const [flagData, setFlagData] = useState({});
  useEffect(() => {
    fetchProductList();
  }, [flagData]);
  const formatDate = (isoDateString) => {
    const date = new Date(isoDateString);
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0"); // Months are 0-based
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  };
  const fetchProductList = useCallback(async (params = {}) => {
    try {
      const { page = 1, limit = 10, search = "", status = "All" } = params;
      const response = await callSetter({
        url: userListApi,
        bodyData: {
          page,
          limit,
          search,
          status: status === "All" ? "" : status,
        },
      });
      setTotalCount(response?.data?.totalRecords || 0);
      if (response?.data?.users) {
        const formattedProducts = response.data.users.map((user) => ({
          id: user?.id,
          Name: (
            <Link
              to={`/customer-details/`}
              className="text-[#0F1419] hover:underline cursor-pointer"
            >
              {user?.first_name} {user?.last_name}
            </Link>
          ),
          EmailAddress: user?.email,
          Phone: user?.mobile_number,
          Location: user?.address || "N/A",
          AddedOn: formatDate(user?.created_at),
          Wallet: `₹ ${user?.walletBalance || 0.0}`,
          first_name: user?.first_name,
          last_name: user?.last_name,
          received_email: user?.received_email ? true : false,
          received_sms: user?.received_sms ? true : false,
          status: user?.status,
        }));
        setUserList(formattedProducts);
      } else {
        setUserList([]);
      }
    } catch (err) {
      console.error("Error fetching product data:", err);
      setError("Error fetching product data. Please try again later.");
    }
  }, []);
  const handleDownload = async () => {
    try {
      const {
        page = 1,
        limit = 100000,
        search = search,
        status,
        flag,
      } = flagData;
      const response = await callSetter({
        url: userListApi,
        bodyData: {
          page: 1,
          limit: 100000,
          search,
          status: status === "All" ? "" : status,
        },
      });
      setTotalCount(response?.data?.totalRecords || 0);
      if (response?.data?.users) {
        const formattedCostomer = response.data.users.map((user) => ({
          id: user?.id,
          Name: (
            <Link
              to={`/customer-details/`}
              className="text-[#0F1419] hover:underline cursor-pointer"
            >
              {user?.first_name} {user?.last_name}
            </Link>
          ),
          Name: user?.first_name + " " + user?.last_name,
          Email: user?.email || "N/A",
          Phone: user?.mobile_number || "/AN",
          AddedOn: formatDate(user?.created_at),
          Wallet: user?.walletBalance || 0.0,
        }));

        const csv = Papa.unparse(formattedCostomer);
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        saveAs(blob, "customer.csv");
      } else {
        setUserList([]);
      }
    } catch (error) {
      console.error("Error exporting products:", error);
    }
  };
  return (
    <div className="w-full py-6 px-6 flex flex-col">
      <div className="w-full flex md:flex-row flex-col justify-between md:items-center mb-6 mt-2 gap-2">
        <MotionComp direction={"left"}>
          <div className="flex flex-row justify-end align-middle items-center gap-2">
            <h1 className="text-textPri font-bold text-[18px]">Customer</h1>
          </div>
        </MotionComp>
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
          <button
            className="black-button"
            onClick={(e) => {
              e.stopPropagation();
              navigate("/add-customer");
            }}
          >
            <p className="text-base">Add Customer</p>
            <Add className="text-base" sx={{ fontSize: "20px" }} />
          </button>
        </div>
      </div>
      <AllCustomerTable
        fetchProductList={fetchProductList}
        totalCount={totalCount}
        setTotalCount={setTotalCount}
        rows={userList}
        flagFun={setFlagData}
      />
    </div>
  );
};
export default CustomerSection;
