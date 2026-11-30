import { useState, useEffect } from "react";
import { useFormik } from "formik";
import MotionComp from "../../sharedComponents/MotionComp";
import AccountBalanceWalletSharpIcon from '@mui/icons-material/AccountBalanceWalletSharp';
import WalletTable from "../../components/WalletTable";
import BackButton from '../../sharedComponents/BackButton';
import CustomerCreateOrder from "../../sharedComponents/CustomerCreateOrder";
import { userListApi, walletTransactionsAPI, walletTransactionsCreateAPI } from "../../constant/url";
import { useSetter } from "../../hooks/setter";
import { useSetterRow } from "../../hooks/setterRow";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const Wallet = () => {
  const [walletBalance, setWalletBalance] = useState(0);
  const [customersData, setCustomersData] = useState([]);
  const [walletsData, setWalletsData] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const { callSetter } = useSetter();
  const { callSetterRow } = useSetterRow();

  // Transaction types for the select box
  const transactionTypes = [
    { value: "Deposit", label: "Deposit" },
    // { value: "refund", label: "Refund" },
    // { value: "withdrawal", label: "Withdrawal" },
    // { value: "deduction", label: "Deduction" }
  ];

  const fetchUserList = async (params = {}) => {
    try {
      const { page = 1, limit = 100000, search = "", status = "All", flag = "all" } = params;
      const response = await callSetter({
        url: userListApi,
        bodyData: {
          page,
          limit,
          search,
          flag: flag === "all" ? "" : flag,
          status: status === "All" ? "" : status
        },
      });
      if (response?.data?.users) {
        setCustomersData(response.data.users.map(user => ({
          id: user?.id,
          fname: user?.first_name || '',
          lname: user?.last_name || '',
          phone: user?.mobile_number || '',
          email: user?.email || '',
        })));
      } else {
        setCustomersData([]);
      }
    } catch (err) {
      console.error("Error fetching product data:", err);
      setCustomersData([]);
    }
  };
  const fetchWalletList = async (params = {}) => {
    try {
      const { page = 1, limit = 10, search = "", status = "All", flag = "all" } = params;
      const response = await callSetter({
        url: walletTransactionsAPI,
        bodyData: {
          page,
          limit,
          search,
          flag: flag === "all" ? "" : flag,
          status: status === "All" ? "" : status
        },
      });
      if (response?.status) {
        console.log(response.data)
        setWalletsData(response.data.map(wallet => ({
          id: wallet?.user_id || '',
          userName: wallet?.user_name || 'N/A',
          deposits: wallet?.deposits || '0.00',
          refunds: wallet?.refunds || '0.00',
          withdrawals: wallet?.withdrawals || '0.00',
          deductions: wallet?.deductions || '0.00',
          balance: wallet?.balance || '0.00',
        })));
      } else {
        setWalletsData([]);
      }
    } catch (err) {
      console.error("Error fetching product data:", err);
      setWalletsData([]);
    }
  };

  useEffect(() => {
    fetchUserList();
    fetchWalletList();
  }, []);

  const formik = useFormik({
    initialValues: {
      customer: null,
      walletAmount: 0,
      addAmount: "",
      transactionType: "Deposit" // Default to deposit
    },
    onSubmit: async (values) => {
      if (!values.customer) {
        toast.error("Please select a customer first");
        return;
      }

      if (!values.addAmount || isNaN(values.addAmount) || parseFloat(values.addAmount) <= 0) {
        toast.error("Please enter a valid amount");
        return;
      }

      const amount = parseFloat(values.addAmount);
      let newBalance = walletBalance;

      // Handle different transaction types
      switch (values.transactionType) {
        case "Deposit":
        case "refund":
          newBalance += amount;
          break;
        case "withdrawal":
        case "deduction":
          newBalance -= amount;
          break;
        default:
          break;
      }

      setWalletBalance(newBalance);
      formik.setFieldValue("walletAmount", newBalance);
      formik.setFieldValue("addAmount", "");
      const date = new Date();
      const formattedDate = date.toISOString().split("T")[0];
      const finalData = {
        amount: amount,
        date: formattedDate,
        userId: values.customer.id,
        type: values.transactionType,
        
      };
      const isEdit = !!values?.id;
      const url = isEdit ? `${walletTransactionsCreateAPI}/${values?.id}` : walletTransactionsCreateAPI;
      delete values?.id;
      const response = await callSetterRow({
        url,
        bodyData: finalData,
      });
      if (response.status || (isEdit && response.ok)) {
        toast.success(response.msg);
        fetchWalletList()
      } else {
        toast.error(response.message || "Failed to create color");
      }
    }
  });

  const handleCustomerSelect = async (customer) => {
    try {
      if (!customer?.id) return;

      formik.setFieldValue("customer", customer);
    } catch (error) {
      console.error("Error fetching customer details:", error);
    }
  };

  return (
    <div className="w-full py-6 px-6 flex flex-col">
      <div className="w-full flex md:flex-row flex-col justify-between md:items-center mb-6 mt-2 gap-2">
        <MotionComp direction={"left"} >
          <div className="flex flex-row justify-end align-middle items-center gap-2">
            <h1 className="text-textPri font-bold text-[18px]"> Wallet</h1>
          </div>
        </MotionComp>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        <div className="flex flex-col md:col-span-8 col-span-12 gap-5">
          <WalletTable walletsData={walletsData} fetchWalletListFun={fetchWalletList}/>
        </div>

        <div className="flex flex-col md:col-span-4 col-span-12 gap-5">
          {/* <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
            <div className="balance flex gap-2 align-middle items-center">
              <div className="walleticon">
                <AccountBalanceWalletSharpIcon sx={{ fontSize: "80px", color: "#717171" }} />
              </div>
              <div className="walletBalnce">
                <span className="ms-2 mb-2 text-[#717171] text-[25px]  font-semibold">
                  ₹{formik.values.walletAmount.toFixed(2)}
                </span>
                <h1 className="block text-[#717171] text-[15px] font-semibold">
                  Wallet Balance
                </h1>
              </div>
            </div>
          </div> */}

          <form onSubmit={formik.handleSubmit} className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
            <div className="bg-primary rounded-xl flex flex-col gap-4">
              <CustomerCreateOrder
                customersData={customersData}
                onCustomerSelect={handleCustomerSelect}
                selectedCustomer={formik.values.customer}
                addresses={addresses}
                type={'wallet'}
              />
            </div>

            <h6 className="block text-grey600 text-[14px] font-semibold">Transaction Type</h6>
            <select
              id="transactionType"
              name="transactionType"
              value={formik.values.transactionType}
              onChange={formik.handleChange}
              className="w-full text-grey600 rounded-xl px-4 py-[10px] border-grey300 border-[1px] focus:outline-none"
            >
              {transactionTypes.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>

            <h6 className="block text-grey600 text-[14px] font-semibold">Amount</h6>
            <div className="w-full">
              <input
                type="number"
                id="addAmount"
                name="addAmount"
                value={formik.values.addAmount}
                onChange={formik.handleChange}
                placeholder="Enter Amount"
                className="w-full text-grey600 rounded-xl px-4 py-[10px] border-grey300 border-[1px] placeholder-gray-500 focus:outline-none"
                min="0"
                step="0.01"
              />
              <div className="w-full relative flex justify-end mt-4 mb-2 max-w-lg">
                <button
                  type="submit"
                  className="black-button"
                 
                >
                  {formik.values.transactionType === "Deposit" ? "Deposit" :
                    formik.values.transactionType === "refund" ? "Refund" :
                      formik.values.transactionType === "withdrawal" ? "Withdraw" : "Deduct"}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Wallet;