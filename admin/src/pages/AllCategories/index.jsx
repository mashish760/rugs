 
import { Add } from "@mui/icons-material";
import MotionComp from "../../sharedComponents/MotionComp";
import { useNavigate } from "react-router-dom";
import BackButton from '../../sharedComponents/BackButton';

import { useState } from "react";
import AllSubCategoriesTable from "../../components/SubCategoriesComp/AllSubcategoriesTable";

const AllCategories = () => {
  const navigate = useNavigate();
  const [totalCount, setTotalCount] = useState(0);

  return (
    <div className="w-full py-6 px-6 flex flex-col">
      <div className="w-full flex md:flex-row flex-col justify-between md:items-center mb-6 mt-2 gap-2">
        <MotionComp
          direction={"left"}
        >

          <div className="flex flex-row justify-end align-middle items-center gap-2">
            <h1 className="text-textPri font-bold text-[18px]">  All Categories</h1>
          </div>
        </MotionComp>
        <div className="flex flex-row justify-end items-center gap-2">
          <button
            className="black-button"
            onClick={(e) => {
              e.stopPropagation();
              navigate("/add-sub-category");
            }}
          >
            <p className="text-base">Add category</p>
            <Add className="text-base" sx={{ fontSize: "20px" }} />
          </button>
        </div>
      </div>
      <AllSubCategoriesTable
        totalCount={totalCount}
        setTotalCount={setTotalCount}
      />
    </div>
  );
};
export default AllCategories;
