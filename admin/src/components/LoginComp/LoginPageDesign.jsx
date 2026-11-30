import React from "react";
import BlackShadow from "../../assets/Images/loginShadow.png";
import MiddleCard from "./MiddleCard";
import MotionComp from "../../sharedComponents/MotionComp";
import SupportAgentIcon from "@mui/icons-material/SupportAgent";

const LoginDesign = () => {
  return (
    <div className="h-full bg-blackPri relative overflow-hidden">
      <div className="w-full flex flex-row justify-between">
        <div className="w-[40%]" />
        <div className="w-full relative">
          <div className="absolute top-8 left-20 flex items-center gap-2 z-10">
            <SupportAgentIcon sx={{ color: "#fff" }} />
            <p className="text-white text-[14px]">Support</p>
          </div>
          <img
            src={BlackShadow}
            alt="login-shadow"
            className="w-full object-cover h-full"
          />
        </div>
      </div>
      <div className="absolute h-full w-full flex flex-col justify-center items-center top-0 gap-2">
        <MiddleCard />
        <MotionComp
          direction={"bottom"}
          className="text-white text-[30px] leading-tight max-w-md w-full"
        >
          Introducing features like
        </MotionComp>
        <MotionComp
          direction={"bottom"}
          className="text-white text-[12px] max-w-md"
        >
          Live Analytics—track real-time data, uncover trends instantly, and
          make smarter decisions on the go. Log in now and experience the power
          of Live Analytics!
        </MotionComp>
      </div>
    </div>
  );
};

export default LoginDesign;
