/* eslint-disable eqeqeq */
 
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import TrendingDownOutlinedIcon from "@mui/icons-material/TrendingDownOutlined";
import TrendingUpOutlinedIcon from "@mui/icons-material/TrendingUpOutlined";

const DbCard = (props) => {
  const navigate = useNavigate();
  const { val, dbData, showTrend } = props;
  const [isHovering, setIsHovering] = useState(false);
  return (
    <div
      onClick={(e) => {
        e.stopPropagation();
       // navigate(val?.link);
      }}
      className={`bg-primary  rounded-[4px]  px-5 py-5 w-full`}
      style={{
        boxShadow: `0 0 8px rgba(128, 128, 128, 0.3) /* Outer shadow */`,
      }}
      onMouseEnter={() => {
        setIsHovering(true);
      }}
      onMouseLeave={() => {
        setIsHovering(false);
      }}
    >
      <div className="flex flex-row justify-between gap-2">
        <div className="w-1/4 flex justify-center">
          <div
            className={`${"bg-base"} flex justify-center items-center w-[50px]  h-[50px]  rounded-full shadow-md`}
          >
            {val?.icon}
          </div>
        </div>
        <div className="w-3/4 flex flex-col">
          <h6 className="text-grey500 text-[18px]">{showTrend ? val?.valueToday:val?.value}</h6>
          <p className="text-grey400 text-[14px] ">
            {showTrend ? val?.label2 : val?.label}
          </p>
        </div>
      </div>
      {showTrend && (
        <div className="flex flex-row items-center mt-2 gap-2">
          {val?.valuePer>0 ? (
            <TrendingUpOutlinedIcon
              className={`${val?.valuePer>0 ? "text-green" : "text-red"}`}
            /> 
          ) : (
            <TrendingDownOutlinedIcon
              className={`${val?.valuePer>0 ? "text-green" : "text-red"}`}
            />
          )}

          <p
            className={`${
              val?.valuePer>0 ? "text-green" : "text-red"
            } text-[12px]`}
          >
            {showTrend ? val?.percentageChange?.value:''}%
          </p>
          <p className="text-grey400 text-[12px] ">from yesterday</p>
        </div>
      )}
    </div>
  );
};
export default DbCard;
