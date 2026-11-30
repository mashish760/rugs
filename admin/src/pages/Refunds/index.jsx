 
import { Add, Close } from "@mui/icons-material";
import MotionComp from "../../sharedComponents/MotionComp";
import { useNavigate } from "react-router-dom";
import { useState,useEffect } from "react";
import RefundTable from "../../components/RefundTable"
import OrderTable from "../../components/AllOrderTable/OrderTable";
// import AllLocation from "../../sharedComponents/AllLocation";
  // import OrderListHeader from "../../components/OrderListHeader";
import Modal from "react-modal";
import ImportOrder from "../../sharedComponents/ImportOrder"
import BackButton from '../../sharedComponents/BackButton';
import { useSetter } from "../../hooks/setter";
import { refundsOrderListAPI } from "../../constant/url";
import dayjs from 'dayjs';
import calendar from 'dayjs/plugin/calendar';
import relativeTime from 'dayjs/plugin/relativeTime';
dayjs.extend(calendar);
dayjs.extend(relativeTime);
// Set modal root for accessibility
Modal.setAppElement("#root");

const Refunds = () => {
  const navigate = useNavigate();
  const [totalCount, setTotalCount] = useState(0);
  const [rows, setRows] = useState([]);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
   const { callSetter } = useSetter();
    useEffect(() => {
    fetchProductList();
  },[])
  const fetchProductList = async (params = {}) => {
    try {
      const { page = 1, limit = 10, search = "", status = "All", flag = "all" } = params;

      const response = await callSetter({
        url: refundsOrderListAPI,
        bodyData: {
          page,
          limit,
          search,
          flag: flag === "all" ? "" : flag,
          status: status === "All" ? "" : status
        },
      });
      setTotalCount(response?.data?.count || 0);
      if (response?.status) {
        const orders = response?.data?.refunds.map((order) => {
          return {
            id: order?.id,
            orderId: order?.order_id,
            reason: order?.reason ,
            paymentDateTime:order?.payment_date_time?dayjs(order?.payment_date_time).format('YYYY-MM-DD'):'Pending',
            status: order?.status,
            custName: order?.custName,
            orderNo: order?.orderNo,
            requestDateTime:dayjs(order?.request_date_time).format('YYYY-MM-DD'),
          }
        });
        console.log(orders,"777777777777777777777")
        setRows(orders)
      } else {
        setRows([]);
      }
    } catch (err) {
      console.error("Error fetching product data:", err);
      // setError("Error fetching product data. Please try again later.");
    }
  };
  return (
    <div className="w-full py-6 px-6 flex flex-col">
      {/* Header Section */}
      <div className="w-full flex md:flex-row flex-col justify-between md:items-center mb-6 mt-2 gap-2">
        <MotionComp direction={"left"} className="text-textPri font-bold text-[18px]">
          <div className="flex flex-row justify-end align-middle items-center gap-2">
            
            <h1 className="text-textPri font-bold text-[18px]"> Refunds</h1>
          </div>
        </MotionComp>

        {/* Buttons */}
        <div className="flex flex-row justify-end items-center gap-2">
          {/* Import Button */}
        

          {/* Export Button */}
          

          {/* Create Order Button */}
        
        </div>
      </div>

      {/* <OrderListHeader /> */}
          <RefundTable totalCount={totalCount} setTotalCount={setTotalCount} rowsData={rows} fetchProductList={fetchProductList}/>
          

      {/* Import Modal */}
      <Modal
        isOpen={isImportModalOpen}
        onRequestClose={() => setIsImportModalOpen(false)}
        contentLabel="Import Modal"
        className="bg-white  w-[90vw]  max-w-2xl rounded-lg p-6 shadow-lg  mx-auto mt-20 relative"
        overlayClassName="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-[1000]"

      >
        {/* Close Button (Top Right) */}
        <button
          onClick={() => setIsImportModalOpen(false)}
          className="absolute top-3 right-3 text-gray-500 hover:text-black"
        >
          <Close fontSize="large" />
        </button>

        <h2 className="text-xl font-bold mb-4">Import Orders</h2>
       <ImportOrder/>
        
        {/* Modal Buttons */}
        <div className="flex justify-end mt-4 gap-2">
          <button
            className="bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-500"
            onClick={() => setIsImportModalOpen(false)}
          >
            Cancel
          </button>
          <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
            Upload
          </button>
        </div>
      </Modal>
    </div>
  );
};

export default Refunds;
