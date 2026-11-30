 
import { Add, Close } from "@mui/icons-material";
import MotionComp from "../../sharedComponents/MotionComp";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
// import OrderTable from "../../components/AllOrderTable/OrderTable";
// import AllLocation from "../../sharedComponents/AllLocation";
// import OrderListHeader from "../../components/OrderListHeader";
import BackButton from '../../sharedComponents/BackButton';

import Modal from "react-modal";
import ImportOrder from "../../sharedComponents/ImportOrder"
import ContentMenus from "../../sharedComponents/ContentMenus"
import ContentMenuTable from "../../components/ContentMenus/ContentMenuTable"

// Set modal root for accessibility
Modal.setAppElement("#root");

const MenuPage = () => {
  const navigate = useNavigate();
  const [totalCount, setTotalCount] = useState(0);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  return (
    <div className="w-full py-6 px-6 flex flex-col">
      {/* Header Section */}
      <div className="w-full flex md:flex-row flex-col justify-between md:items-center mb-6 mt-2 gap-2">
        <MotionComp direction={"left"} className="text-textPri font-bold text-[18px]">
          <div className="flex flex-row justify-end align-middle items-center gap-2">
            <BackButton />
            <h1 className="text-textPri font-bold text-[18px]">Menus</h1>
          </div>
        </MotionComp>

        {/* Buttons */}
        <div className="flex flex-row justify-end items-center gap-2">
          {/* Import Button */}
          <button
            className="gray-button"
            onClick={() => setIsImportModalOpen(true)}
          >
            <p className="text-black">Import</p>
          </button>

          {/* Export Button */}
          <button
            className="gray-button"
            onClick={() => navigate("")}
          >
            <p className="text-black">Url Redirect</p>
          </button>

          {/* Create Order Button */}
          <button
            className="black-button"
            onClick={() => navigate("/create-menu")}
          >
            <p className="text-base">Create Menu</p>
          </button>
        </div>
      </div>

      {/* <OrderListHeader /> */}
      <ContentMenuTable totalCount={totalCount} setTotalCount={setTotalCount} />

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
        <ImportOrder />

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

export default MenuPage;
