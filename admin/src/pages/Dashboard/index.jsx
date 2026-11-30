 
import { useState, useEffect } from "react";
import DbCard from "../../components/DashboardComp/DbCard";
import MotionComp from "../../sharedComponents/MotionComp";
import TodaysTable from "../../components/DashboardComp/TodaysTable";
import { useSetter } from "../../hooks/setter";
import { dashboardAPI, dashboardDataForB2bAPI } from "../../constant/url";
import DataThresholdingOutlinedIcon from "@mui/icons-material/DataThresholdingOutlined";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import Person2OutlinedIcon from "@mui/icons-material/Person2Outlined";
import HandshakeOutlinedIcon from "@mui/icons-material/HandshakeOutlined";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import TrendingDownIcon from "@mui/icons-material/TrendingDown";
import { FormControl, Select, MenuItem } from "@mui/material";

const Dashboard = () => {
  const [dbData, setDbData] = useState();
  const [returnedOrders, setReturnedOrders] = useState([]);
  const [productList, setProductList] = useState([]);
  const [dbCardKeys, setDbCardKeys] = useState([]);
  const [userType, setUserType] = useState("users"); // Default to "users"
  const { callSetter } = useSetter();

  useEffect(() => {
    getHomeSectionData();
  }, [userType]); // Re-fetch when userType changes

  const formatPercentageChange = (value) => {
    if (value === undefined || value === null) return 0;
    const isNegative = value < 0;
    const absoluteValue = Math.abs(value);
    return {
      value: absoluteValue,
      isNegative,
      icon: isNegative ? (
        <TrendingDownIcon color="error" />
      ) : (
        <TrendingUpIcon color="success" />
      ),
      formatted: `${isNegative ? "-" : ""}${absoluteValue}`, // Removed the + sign
    };
  };

  const getHomeSectionData = async () => {
    // Determine which API endpoint to use based on userType
    const endpoint = userType === "b2b" ? dashboardDataForB2bAPI : dashboardAPI;
    const url = `${endpoint}`;
    const response = await callSetter({ url });

    if (response.status) {
      const salesChange = formatPercentageChange(
        response?.data?.data?.percentageChangeFromYesterday?.totalSales
      );
      const customersChange = formatPercentageChange(
        response?.data?.data?.percentageChangeFromYesterday?.totalCustomers
      );
      const productsChange = formatPercentageChange(
        response?.data?.data?.percentageChangeFromYesterday?.totalProductsSold
      );
      const ordersChange = formatPercentageChange(
        response?.data?.data?.percentageChangeFromYesterday?.totalOrders
      );

      setDbCardKeys([
        {
          key: "1",
          value: `₹${response?.data?.data?.allTime?.totalSales || 0}`,
          valueToday: `₹${response?.data?.data?.today?.totalSales || 0}`,
          valuePer: salesChange.formatted,
          percentageChange: salesChange,
          label: "Total Sales",
          label2: "Sales Today",
          link: "/sales-report",
          icon: <DataThresholdingOutlinedIcon />,
        },
        {
          key: "2",
          value:
            userType === "b2b"
              ? `${response?.data?.allUniqueCustomers || 0}`
              : `${response?.data?.data?.allTime?.totalCustomers || 0}`,
          valueToday:
            userType === "b2b"
              ? `${response?.data?.todayUniqueCustomers || 0}`
              : `${response?.data?.data?.today?.totalCustomers || 0}`,
          valuePer: customersChange.formatted,
          percentageChange: customersChange,
          label: userType === "b2b" ? "Total B2B Users" : "Total Users",
          label2: userType === "b2b" ? "B2B Users Today" : "Users Today",
          link: "/customer",
          icon: <Person2OutlinedIcon />,
        },
        {
          key: "3",
          value: `${response?.data?.data?.allTime?.totalProductsSold || 0}`,
          valueToday: `${response?.data?.data?.today?.totalProductsSold || 0}`,
          valuePer: productsChange.formatted,
          percentageChange: productsChange,
          label: "Total Units Sold",
          label2: "Units Sold Today",
          // link: "/product-performance-report",
          icon: <Inventory2OutlinedIcon />,
        },
        {
          key: "4",
          value:
            userType === "b2b"
              ? `${response?.data?.numOfEnquiries || 0}`
              : `${response?.data?.data?.allTime?.totalOrders || 0}`,
          valueToday:
            userType === "b2b"
              ? `${response?.data?.todayNumOfEnquiries || 0}`
              : `${response?.data?.data?.today?.totalOrders || 0}`,
          valuePer: ordersChange.formatted,
          percentageChange: ordersChange,
          label: userType === "b2b" ? "Total Enquiries" : "Total Orders",
          label2: userType === "b2b" ? "Enquiries Today" : "Today's Orders",
          link: "/orders",
          icon: <HandshakeOutlinedIcon />,
        },
      ]);

      const formattedOrders =
        response?.data?.data?.today?.placedOrders?.map((order) => ({
          id: order.orderId,
          orderNo: order.order_no,
          customer: order.customerName,
          product: "",
          price: `₹${order.orderPrice}`,
          status: order.status,
        })) || [];

      const formattedReturnedOrders =
        response?.data?.data?.today?.returnedOrders?.map((order) => ({
          id: order.orderId,
          orderNo: order.order_no,
          customer: order.customerName,
          product: "",
          price: `₹${order.orderPrice}`,
          status: order.status,
        })) || [];

      setProductList(formattedOrders);
      setReturnedOrders(formattedReturnedOrders);
      setDbData(response.data.data);
    }
  };

  const handleUserTypeChange = (event) => {
    setUserType(event.target.value);
  };

  return (
    <div className="w-full py-6 px-6 flex flex-col">
      <div className="w-full flex flex-row justify-between items-center mt-2">
        <MotionComp
          direction={"left"}
          className="text-textPri font-bold text-[18px]"
        >
          Welcome to the dashboard!
        </MotionComp>

        <FormControl size="small" sx={{ minWidth: 200 }}>
          <Select
            value={userType}
            onChange={handleUserTypeChange}
            displayEmpty
            sx={{
              backgroundColor: "white",
              "& .MuiOutlinedInput-notchedOutline": {
                borderColor: "#e0e0e0",
              },
              "&:hover .MuiOutlinedInput-notchedOutline": {
                borderColor: "#b0b0b0",
              },
            }}
          >
            <MenuItem value="users">Users Details</MenuItem>
            <MenuItem value="b2b">B2B Users Details</MenuItem>
          </Select>
        </FormControl>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 my-5 gap-3">
        {dbCardKeys?.map((val) => (
          <MotionComp type="div" key={val.key} className="w-full">
            <DbCard val={val} dbData={dbData} />
          </MotionComp>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {dbCardKeys?.map((val) => (
          <MotionComp type="div" key={val.key} className="w-full">
            <DbCard val={val} dbData={dbData} showTrend={true} />
          </MotionComp>
        ))}
      </div>

      <TodaysTable productList={productList} returnedOrders={returnedOrders} />
    </div>
  );
};

export default Dashboard;
