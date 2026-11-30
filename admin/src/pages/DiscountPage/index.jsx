 
import { Add, Close } from "@mui/icons-material";
import MotionComp from "../../sharedComponents/MotionComp";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import BackButton from "../../sharedComponents/BackButton";

// import AllLocation from "../../sharedComponents/AllLocation";
// import OrderListHeader from "../../components/OrderListHeader";
import DiscountTable from "../../components/DiscountTable";

const DiscountPage = () => {
  const navigate = useNavigate();
  return (
    <div className="w-full py-6 px-6 flex flex-col">
      {/* Header Section */}
      <div className="w-full flex md:flex-row flex-col justify-between md:items-center mb-6 mt-2 gap-2">
        <MotionComp
          direction={"left"}
          className="text-textPri font-bold text-[18px]"
        >
          <div className="flex flex-row justify-end align-middle items-center gap-2">
            <h1> Discount</h1>
          </div>
        </MotionComp>

        {/* Buttons */}
        <div className="flex flex-row justify-end items-center gap-2">
          {/* Create Order Button */}
          <button
            className="black-button"
            onClick={() => navigate("/discount-detail")}
          >
            <p className="text-base">Create Discount</p>
            <Add className="text-base" sx={{ fontSize: "20px" }} />
          </button>
        </div>
      </div>

      {/* <OrderListHeader /> */}
      <DiscountTable />
    </div>
  );
};

export default DiscountPage;
