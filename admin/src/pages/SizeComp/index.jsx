 
import MotionComp from "../../sharedComponents/MotionComp";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import BackButton from '../../sharedComponents/BackButton';

import SizeForm from "../../components/SizeForm";
import AllSizeTable from "../../components/SizeTable/AllSizeTable";

const SizeComp = () => {
  const navigate = useNavigate();
  const [totalCount, setTotalCount] = useState(0);

  return (
    <div className="bg-[#F1F1F1] py-6 px-6 flex flex-col">
      <div className="w-full flex md:flex-row flex-col justify-between md:items-center mb-6 mt-2 gap-2">
        <MotionComp
          direction={"left"}
        >
          <div className="flex flex-row justify-end align-middle items-center gap-2">
            <BackButton />
            <h1 className="text-textPri font-bold text-[18px]"> All Size</h1>
          </div>
        </MotionComp>
        <div className="flex flex-row justify-end items-center gap-2">
          <button
            className="black-button"
            onClick={(e) => {
              e.stopPropagation();
              navigate("");
            }}
          >
            <p className="text-base">Save</p>
          </button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-8 p-4">
        {/* Table Section */}
        <div className="w-full md:w-full lg:w-[60%] bg-white rounded-lg shadow p-4">
          <AllSizeTable totalCount={totalCount} setTotalCount={setTotalCount} />
        </div>

        {/* Form Section */}
        <div className="w-full md:w-full lg:w-[38%] h-[60%] bg-white rounded-lg shadow p-4">
          <SizeForm />
        </div>
      </div>

    </div>
  );
};
export default SizeComp;
