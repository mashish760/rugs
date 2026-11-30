 
import React, { useState } from "react";
import { Popover } from "@mui/material";
import MotionComp from "./MotionComp";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import { useNavigate } from "react-router-dom";
import { useSetterRow } from "../hooks/setterRow";
import { sserChangeStatusApi } from "../constant/url";
import { toast, ToastContainer } from "react-toastify";
import 'react-toastify/dist/ReactToastify.css';
const ActionButton = ({ rowData,fetchProductList }) => {
  const { callSetterRow } = useSetterRow();
  const navigate = useNavigate();
  const blockUser = async (userId,status) => {
    const url = sserChangeStatusApi;
    const response = await callSetterRow({
      url,
      bodyData: {"id":userId,"status":status=="inactive"?"active":"inactive"},
    });
    if (response.status) {
      // rowData.status=status=="inactive"?"active":"inactive".
      if(fetchProductList){
        fetchProductList();
      }
      // toast.success(response?.msg || "status updated");
    }
  };
  const [anchorEl, setAnchorEl] = useState(null);

  const handleClick = (event) => {
    event.stopPropagation(); // Prevents table row selection
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const open = Boolean(anchorEl);
  const id = open ? "avatar-menu-popover" : undefined;

  return (
    <div>
      {/* Dropdown Button */}
      <button
        className="other-buttons flex flex-row items-center gap-2 pl-3 pr-2 py-[6px]"
        onClick={handleClick}
      >
        <MoreVertIcon className="text-blackPri" sx={{ fontSize: "20px" }} />
      </button>

      {/* Popover Menu */}
      <Popover
        id={id}
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "center",
        }}
        transformOrigin={{
          vertical: "top",
          horizontal: "center",
        }}
        sx={{
          width: "100%",
          "& .MuiPaper-root": {
            backgroundColor: "#fff !important",
          },
        }}
      >
        <MotionComp type="div" direction={"right"}>
          {/* Edit Option */}
          <button
            className="flex flex-row items-center justify-center gap-2 px-[36px] py-[8px]"
            onClick={() => {
              handleClose(); // Call handleClose first
              navigate(`/customer-details/${rowData.id}`); // Then navigate to the cart
            }}

          >
            <p className="text-grey500 text-[14px]" >View Customer Details</p>
          </button>
          <button
            className="flex flex-row items-center justify-center gap-2 px-[36px] py-[8px]"
            onClick={handleClose}
          >
            <p className="text-grey500 text-[14px]" onClick={() => navigate('/create-orders')}>Create Orders</p>
          </button>

          {/* Delete Option */}
          {/* <button
            className="flex flex-row items-center justify-center gap-2 px-[36px] py-[8px]"
            onClick={() => {
              handleClose(); // Call handleClose first
              navigate(`/cart`); // Then navigate to the cart
            }}
          >
            Shopping Cart
          </button> */}

          {/* <button
            className="flex flex-row items-center justify-center gap-2 px-[36px] py-[8px]"
            onClick={() => {
              handleClose();
              navigate(`/wishlist`)
            }}
          >
            Wishlist
          </button> */}
          <button
            className="flex flex-row items-center justify-center gap-2 px-[36px] py-[8px]"
            onClick={() => {
              handleClose();
              navigate(`/wallet`)
            }}
          >
            <p className="text-grey500 text-[14px]">Wallet</p>
          </button>
          {/* <button
            className="flex flex-row items-center justify-center gap-2 px-[36px] py-[8px]"
            onClick={handleClose}
          >
            <p className="text-grey500 text-[14px]">Points</p>
          </button> */}
          {/* <button
            className="flex flex-row items-center justify-center gap-2 px-[36px] py-[8px]"
            onClick={handleClose}
          >
            <p className="text-grey500 text-[14px]">Send Login Details</p>
          </button> */}
          <button
            className="flex flex-row items-center justify-center gap-2 px-[36px] py-[8px]"
            onClick={() => {
              handleClose();
              blockUser(rowData.id,rowData.status);
            }}
          >
            <p className="text-grey500 text-[14px]">{rowData.status=="active"?"Block":"Unblock"}</p>
          </button>
          {/* <button
            className="flex flex-row items-center justify-center gap-2 px-[36px] py-[8px]"
            onClick={() =>{
                handleClose();
                navigate(`/view`)
            }}
          >
          View
          </button> */}
          <button
            className="flex flex-row items-center justify-center gap-2 px-[36px] py-[8px]"
            onClick={() => {
              handleClose();
              navigate('/edit-customer', {
                state: {
                  id: rowData.id,
                  first_name: rowData.first_name,
                  last_name: rowData.last_name,
                  email: rowData.EmailAddress,
                  mobile_number: rowData.Phone,
                  received_email: rowData.received_email || false,
                  received_sms: rowData.received_sms || false,
                  // only include plain data here
                }
              });
            }}
          >
            Edit
          </button>
        </MotionComp>
      </Popover>
    </div>
  );
};

export default ActionButton;
