 
import { Add, Close } from "@mui/icons-material";
import MotionComp from "../../sharedComponents/MotionComp";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import RolesTable from "../../components/RolesTable"
import BackButton from '../../sharedComponents/BackButton';

import Modal from "react-modal";


// Set modal root for accessibility

const RolesPermission = () => {
  const navigate = useNavigate();
  const [totalCount, setTotalCount] = useState(0);
  const [Role, setRole] = useState("");
  const [Status, setStatus] = useState("")
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);


  return (
    <div className="w-full py-6 px-6 flex flex-col">
      {/* Header Section */}
      <div className="w-full flex md:flex-row flex-col justify-between md:items-center mb-6 mt-2 gap-2">
        <MotionComp direction={"left"} className="text-textPri font-bold text-[18px]">
          <div className="flex flex-row justify-end align-middle items-center gap-2">
            <BackButton />
            <h1 className="text-textPri font-bold text-[18px]"> Roles</h1>
          </div>
        </MotionComp>

        {/* Buttons */}
        <div className="flex flex-row justify-end items-center gap-2">
          {/* Import Button */}
          {/* <button
            className="gray-button"
            onClick={() => setIsImportModalOpen(true)}
          >
            <p className="text-black">Import</p>
          </button> */}



          {/* Create Order Button */}
          <button
            className="black-button"
            onClick={() => setIsImportModalOpen(true)}
          >
            <p className="text-base">Add Roles</p>
            <Add className="text-base" sx={{ fontSize: "20px" }} />
          </button>
        </div>
      </div>
      {/* Import Modal */}
      <Modal
        isOpen={isImportModalOpen}
        onRequestClose={() => setIsImportModalOpen(false)}
        contentLabel="Import Modal"
        className="bg-white  w-[30vw]   rounded-lg p-6 shadow-lg  mx-auto mt-20 relative"
        overlayClassName="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-[1000]"

      >
        {/* Close Button (Top Right) */}
        <button
          onClick={() => setIsImportModalOpen(false)}
          className="absolute top-3 right-3 text-gray-500 hover:text-black"
        >
          <Close fontSize="large" />
        </button>

        <h2 className="text-xl font-bold mt-4 mb-4">Add Roles</h2>
        <div className="w-full">
          <label className="mb-4">Role Name</label>
          <input
            type="text"
            id="Role"
            maxLength={100}
            value={Role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full text-grey600 rounded-xl px-4 py-[10px] border-grey300 border-[1px] placeholder-gray-500 focus:outline-none"
          />
        </div>
        <div className="w-full mt-4 mb-4">
          <label className="mb-4">Status</label>
          <select
            id="Status"
            value={Status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full bg-white border border-gray-300 rounded-md px-4 py-[12px] text-gray-700"
          >
            <option value="gpay">Active</option>
            <option value="paypal">Draft </option>

          </select>
        </div>
        {/* Modal Buttons */}
        <div className="flex justify-end mt-4 gap-2">
          <button
            className="gray-button"
            onClick={() => setIsImportModalOpen(false)}
          >
            Cancel
          </button>
          <button className="black-button">
            Add Role
          </button>
        </div>
      </Modal>
      {/* <OrderListHeader /> */}
      <RolesTable totalCount={totalCount} setTotalCount={setTotalCount} />

    </div>
  );
};

export default RolesPermission;
