 
import MotionComp from "../../sharedComponents/MotionComp";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import ContentMenus from "../../sharedComponents/ContentMenus"
// import ContentFiles from "../../sharedComponents/ContentFiles";
// import ContentTable from "../../components/Content-files/ContentTable"
import ContentMenuTable from "../../components/ContentMenus/ContentMenuTable"
// import AllCollectionsTable from "../../components/CollectionComp/AllCollectionsTable";

const ContentMenu = () => {
  const navigate = useNavigate();
  const [totalCount, setTotalCount] = useState(0);

  return (
    <div className="w-full py-6 px-6 flex flex-col">
      <div className="w-full flex md:flex-row flex-col justify-between md:items-center mb-6 mt-2 gap-2">
        <MotionComp
          direction={"left"}
          className="text-textPri font-bold text-[18px]"
        >
          <ContentMenus/>
        </MotionComp>
        <div className="flex flex-row justify-end items-center gap-2">
        <button
            className="other-buttons flex flex-row items-center bg-white border border-black gap-2 pl-3 pr-2 py-[6px] rounded-[3px]  cursor-pointer"
            onClick={(e) => {
              e.stopPropagation();
              navigate("");
            }}
          >
            <p className="">Url Redirects</p>
            {/* <Add className="text-base" sx={{ fontSize: "20px" }} /> */}
          </button>
          <button
            className="black-button"
            onClick={(e) => {
              e.stopPropagation();
              navigate("/create-menu");
            }}
          >
            <p className="text-base">Create Menus</p>
            {/* <Add className="text-base" sx={{ fontSize: "20px" }} /> */}
          </button>
        </div>
      </div>
      <ContentMenuTable
        totalCount={totalCount}
        setTotalCount={setTotalCount}
      />
    </div>
  );
};
export default ContentMenu;
