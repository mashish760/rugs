 
import { Add } from "@mui/icons-material";
import MotionComp from "../sharedComponents/MotionComp";
import { useNavigate } from "react-router-dom";
import ActionsPopover from "../sharedComponents/ActionsPopover";
import BackButton from "../sharedComponents/BackButton";
import { userListApi } from "../constant/url";
import { useSetter } from "../hooks/setter";
import AllCustomerTable from "../components/AllCustomer/AllCustomerTable";
import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { saveAs } from "file-saver";
import Papa from "papaparse";

const B2bList = () => {
  const navigate = useNavigate();
  const [totalCount, setTotalCount] = useState(0);
  const { callSetter } = useSetter();
  const [userList, setUserList] = useState([]);
  const [error, setError] = useState("");
  const [flagData, setFlagData] = useState({});

  const formatDate = (isoDateString) => {
    const date = new Date(isoDateString);
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  };

  const getFullName = (firstName, lastName) => {
    if (!firstName && !lastName) return "N/A";
    return `${firstName || ""} ${lastName || ""}`.trim();
  };

  const fetchProductList = useCallback(
    async (params = {}) => {
      try {
        const { page = 1, limit = 10, search = "", status = "All" } = params;
        const response = await callSetter({
          url: userListApi,
          bodyData: {
            page,
            limit,
            search,
            status: status === "All" ? "" : status,
            role: "b2b",
          },
        });
        setTotalCount(response?.data?.totalRecords || 0);
        if (response?.data?.users) {
          const formattedProducts = response.data.users.map((user) => {
            const fullName = getFullName(user?.first_name, user?.last_name);
            return {
              id: user?.id,
              Name: user?.company_name,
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
              businessDetails: user?.business_details || "N/A",
              address: user?.state + " (" + user?.pin_code + ")",
            };
          });
          setUserList(formattedProducts);
        } else {
          setUserList([]);
        }
      } catch (err) {
        console.error("Error fetching product data:", err);
        setError("Error fetching product data. Please try again later.");
      }
    },
    [callSetter]
  );

  useEffect(() => {
    fetchProductList(flagData);
  }, [flagData]);

  const handleDownload = async () => {
    try {
      const { search = "", status = "All" } = flagData;
      const response = await callSetter({
        url: userListApi,
        bodyData: {
          page: 1,
          limit: 100000,
          search,
          status: status === "All" ? "" : status,
          role: "b2b",
        },
      });

      if (response?.data?.users) {
        const formattedCustomer = response.data.users.map((user) => ({
          ID: user?.id || "N/A",
          Name: getFullName(user?.first_name, user?.last_name),
          Email: user?.email || "N/A",
          Phone: user?.mobile_number || "N/A",
          Location: user?.address || "N/A",
          AddedOn: formatDate(user?.created_at),
          Wallet: user?.walletBalance || 0.0,
        }));

        const csv = Papa.unparse(formattedCustomer);
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        saveAs(blob, "b2b_customers.csv");
      } else {
        console.warn("No users found for export");
      }
    } catch (error) {
      console.error("Error exporting customers:", error);
    }
  };

  return (
    <div className="w-full py-6 px-6 flex flex-col">
      <div className="w-full flex md:flex-row flex-col justify-between md:items-center mb-6 mt-2 gap-2">
        <MotionComp direction={"left"}>
          <div className="flex flex-row justify-end align-middle items-center gap-2">
            <h1 className="text-textPri font-bold text-[18px]">B2B Customer</h1>
          </div>
        </MotionComp>
        <div className="flex flex-row justify-end items-center gap-2">
          <button className="gray-button" onClick={handleDownload}>
            <p className="text-black">Export</p>
          </button>
        </div>
      </div>
      <AllCustomerTable
        fetchProductList={fetchProductList}
        totalCount={totalCount}
        setTotalCount={setTotalCount}
        rows={userList}
        flagFun={setFlagData}
        type="b2b"
      />
    </div>
  );
};

export default B2bList;
