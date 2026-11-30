import React, { useState } from "react";
import { Popover } from "@mui/material";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import UpgradeIcon from "@mui/icons-material/Upgrade";
import FileDownloadOutlinedIcon from "@mui/icons-material/FileDownloadOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";



const OrderListDropdowns = () => {
  const [anchorEl, setAnchorEl] = useState({
    status: null,
    date: null,
    created: null,
    via: null,
  });

  const handleClick = (event, type) => {
    setAnchorEl((prev) => ({
      ...prev,
      [type]: event.currentTarget,
    }));
  };

  const handleClose = (type) => {
    setAnchorEl((prev) => ({
      ...prev,
      [type]: null,
    }));
  };

  return (
    <div className="flex gap-8 ">
      {/* Status Dropdown */}
      <Dropdown
        label="Status"
        anchorEl={anchorEl.status}
        handleClick={(e) => handleClick(e, "status")}
        handleClose={() => handleClose("status")}
        options={[
          { icon: <UpgradeIcon />, text: "Cancelled" },
          { icon: <FileDownloadOutlinedIcon />, text: "Shipped" },
          { icon: <FileDownloadOutlinedIcon />, text: "Completed" },
          { icon: <VisibilityOutlinedIcon />, text: "Processed" },
        ]}
      />

      {/* Date Dropdown */}
      <Dropdown
        label="Date"
        anchorEl={anchorEl.date}
        handleClick={(e) => handleClick(e, "date")}
        handleClose={() => handleClose("date")}
        options={[
          { icon: <UpgradeIcon />, text: "2 Nov" },
          { icon: <FileDownloadOutlinedIcon />, text: "5 Dec" },
          { icon: <VisibilityOutlinedIcon />, text: "8 Jan" },
        ]}
      />

      {/* Created Dropdown */}
      <Dropdown
        label="Created"
        anchorEl={anchorEl.created}
        handleClick={(e) => handleClick(e, "created")}
        handleClose={() => handleClose("created")}
        options={[
          { icon: <UpgradeIcon />, text: "Export" },
          { icon: <FileDownloadOutlinedIcon />, text: "Import" },
          { icon: <VisibilityOutlinedIcon />, text: "Show Analytics bar" },
        ]}
      />

      {/* Via Dropdown */}
      <Dropdown
        label="Via"
        anchorEl={anchorEl.via}
        handleClick={(e) => handleClick(e, "via")}
        handleClose={() => handleClose("via")}
        options={[
          { icon: <UpgradeIcon />, text: "Web" },
          { icon: <FileDownloadOutlinedIcon />, text: "mobile-web" },
          { icon: <VisibilityOutlinedIcon />, text: "web" },
        ]}
      />
    </div>
  );
};

const Dropdown = ({ label, anchorEl, handleClick, handleClose, options }) => {
  const open = Boolean(anchorEl);
  return (
    <div>
      <button
        className="flex items-center w-full gap-2 px-4 py-[6px] rounded-[3px] border border-[#EBEBEB]"
        onClick={handleClick}
      >
        <p className="text-blackPri">{label}</p>
        <KeyboardArrowDownIcon className="text-blackPri" sx={{ fontSize: "20px" }} />
      </button>

      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        transformOrigin={{ vertical: "top", horizontal: "center" }}
        sx={{ "& .MuiPaper-root": { backgroundColor: "#fff" ,     
        } }}
        
      >
        <div>
          {options.map((option, index) => (
            <div key={index}>
              <button
                className="flex items-center gap-2 px-4 py-[8px] text-grey500 text-[14px]"
                onClick={handleClose}
              >
                {option.icon}
                <p>{option.text}</p>
              </button>
              {index < options.length - 1 && <div className="w-full h-[1px] bg-grey200"></div>}
            </div>
          ))}
        </div>
      </Popover>
    </div>
  );
};

export default OrderListDropdowns;
