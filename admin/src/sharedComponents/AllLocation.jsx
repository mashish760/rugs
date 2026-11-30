 
import React, { useState } from "react";
import { Popover } from "@mui/material";
// import { useNavigate } from "react-router-dom";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import MotionComp from "./MotionComp";
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import LocationCityIcon from '@mui/icons-material/LocationCity';

const AllLocation = () => {
  //   const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState(null);

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const open = Boolean(anchorEl);
  const id = open ? "avatar-menu-popover" : undefined;

  return (
    <div className="">
      <button
        className="other-buttons flex flex-row items-center  gap-2 px
        pl-3 pr-2 py-[6px] rounded-[3px] "
        onClick={(e) => {
          handleClick(e);
        }}
      >
        <p className="text-blackPri">All Location</p>
        <KeyboardArrowDownIcon
          className="text-blackPri"
          sx={{ fontSize: "20px" }}
        />
      </button>
      {/* Popover */}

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
            backgroundColor: `${"#fff"} !important`,
          },
        }}
      >
        <MotionComp type="div" direction={"right"}>
          <button
            className="flex flex-row items-center justify-center gap-2 px-4 py-[8px]"
            onClick={() => {
              handleClose();
            }}
          >
            <LocationOnIcon sx={{ fontSize: "20px" }} className="text-grey500" />
            <p className="text-grey500 text-[14px]">My Custom Location</p>
          </button>
          <div className="w-full h-[1px] bg-grey200"></div>
          <button
            className="flex flex-row items-center justify-center gap-2 px-4 py-[8px]"
            onClick={() => {
              handleClose();
            }}
          >
            <ShoppingCartIcon
              sx={{ fontSize: "18px" }}
              className="text-grey500"
            />
            <p className="text-grey500 text-[14px]">Shop Location</p>
          </button>
          <div className="w-full h-[1px] bg-grey200"></div>
          <button
            className="flex flex-row items-center justify-center gap-2 px-4 py-[8px]"
            onClick={() => {
              handleClose();
            }}
          >
            <LocationCityIcon
              sx={{ fontSize: "18px" }}
              className="text-grey500"
            />
            <p className="text-grey500 text-[14px]">Snow City Warehouse</p>
          </button>
        </MotionComp>
      </Popover>
    </div>
  );
};
export default AllLocation;
















