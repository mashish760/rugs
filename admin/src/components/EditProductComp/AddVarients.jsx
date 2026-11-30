import { Add } from "@mui/icons-material";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";
import VarientsTable from "./VarientsTable";

const AddVarients = () => {
  return (
    <div className="bg-primary rounded-sm py-5 px-5 flex flex-col gap-4">
      <div className="flex flex-row justify-between items-center">
        <h6 className="text-blackPri ">Varients</h6>
        <button
          className="other-buttons flex flex-row items-center bg-textSec gap-2 px-3  py-[6px] rounded-[3px] hover:bg-grey600 cursor-pointer"
          onClick={(e) => {
            e.stopPropagation();
          }}
        >
          <Add className="text-base" sx={{ fontSize: "16px" }} />
          <p className="text-base text-[12px]">Add Varient</p>
        </button>
      </div>
      <div className="border-grey300 border-[1px]   rounded-[4px] flex flex-col">
        <div className=" flex flex-row gap-2 py-4">
          <div className="w-[10%] flex justify-center items-center">
            <DragIndicatorIcon
              className="text-border"
              sx={{ fontSize: "20px" }}
            />
          </div>
          <div className="flex flex-col gap-2">
            <p className="text-blackPri text-[14px]">Denominations</p>
            <div className=" flex flex-row gap-3">
              <div className="bg-grey300 px-2 py-1 ">
                {" "}
                <p className="text-blackPri text-[14px] text-center">
                  {"\u20B9"}1000
                </p>
              </div>
              <div className="bg-grey300 px-2 py-1 ">
                {" "}
                <p className="text-blackPri text-[14px] text-center">
                  {" "}
                  {"\u20B9"}1000
                </p>
              </div>
              <div className="bg-grey300 px-2 py-1 ">
                {" "}
                <p className="text-blackPri text-[14px] text-center">
                  {" "}
                  {"\u20B9"}1000
                </p>
              </div>
            </div>
          </div>
        </div>
        <div className="border-t-grey300 border-t-[1px] px-4 py-2 flex flex-row items-center ">
          <Add sx={{ fontSize: "22px" }} />
          <p className="text-blackPri text-[14px] ml-2">Add another option</p>
        </div>
      </div>
      <VarientsTable />
      <div className="bg-base py-4 flex justify-center items-center border-grey200 border-[1px] rounded-[4px]">
        <p className="text-[14px]">Inventory is not tracked at any location</p>
      </div>
    </div>
  );
};
export default AddVarients;
