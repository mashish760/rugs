 
import MotionComp from "../../sharedComponents/MotionComp";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import AbandonedCheckoutsTable from "../../components/abandoned-checkouts/AbandonedCheckoutsTable"

const AbandonedCheckouts = () => {
  const navigate = useNavigate();
  const [totalCount, setTotalCount] = useState(0);

  return (
    <div className="w-full py-6 px-6 flex flex-col">
      <div className="w-full flex md:flex-row flex-col justify-between md:items-center mb-6 mt-2 gap-2">
        <MotionComp
          direction={"left"}
          className="text-textPri font-bold text-[18px]"
        >
          Abandoned Checkouts  <span className="text-[#747474]">(120 Found)</span> 
        </MotionComp>
        {/* <div className="flex flex-row justify-end items-center gap-2">
          <ActionsPopover />
          <button
            className="other-buttons flex flex-row items-center bg-textSec gap-2 pl-3 pr-2 py-[6px] rounded-[3px] hover:bg-grey600 cursor-pointer"
            onClick={(e) => {
              e.stopPropagation();
              navigate("/add-product");
            }}
          >
            <p className="text-base">Add Product</p>
            <Add className="text-base" sx={{ fontSize: "20px" }} />
          </button>
        </div> */}
      </div>
      <AbandonedCheckoutsTable totalCount={totalCount} setTotalCount={setTotalCount} />
    </div>
  );
};
export default AbandonedCheckouts;
