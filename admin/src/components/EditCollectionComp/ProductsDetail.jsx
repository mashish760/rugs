import { useState } from "react";
import CustomSelectDropdown from "../../sharedComponents/CustomSelect";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import { Add } from "@mui/icons-material";

const ProductDetail = () => {
  const [priceSel, setPriceSel] = useState("1");
  const [rangeSel, setRangeSel] = useState("1");
  const [amountSel, setAmountSel] = useState("1");
  let data={data:[{ value: "1", label: "Price" }]};
  return (
    <div className="bg-primary rounded-sm py-5 px-5 flex flex-col gap-4">
      <h6 className="text-blackPri ">Product Organization</h6>
      {Array(2)
        .fill("")
        .map((_, index) => {
          return (
            <div className="flex flex-row items-center" key={index}>
              <div className=" grid grid-cols-1 md:grid-cols-12 gap-2 w-[95%]">
                <div className="border-grey300 border-[1px]   rounded-[4px] flex flex-col md:col-span-4 col-span-10">
                  <CustomSelectDropdown
                    data={data}
                    selectedValue={priceSel}
                    handleChange={(val) => {
                      setPriceSel(val);
                    }}
                  />
                </div>
                <div className="border-grey300 border-[1px]   rounded-[4px] flex flex-col md:col-span-4 col-span-10">
                  <CustomSelectDropdown
                    data={[
                      { value: "1", label: "is less than" },
                      { value: "2", label: "is more than" },
                    ]}
                    selectedValue={rangeSel}
                    handleChange={(val) => {
                      setRangeSel(val);
                    }}
                  />
                </div>
                <div className="border-grey300 border-[1px]   rounded-[4px] flex flex-col md:col-span-4 col-span-10">
                  <CustomSelectDropdown
                    data={[
                      { value: "1", label: `${"\u20B9"}800` },
                      { value: "2", label: `${"\u20B9"}1000` },
                    ]}
                    selectedValue={amountSel}
                    handleChange={(val) => {
                      setAmountSel(val);
                    }}
                  />
                </div>
                <div className="flex flex-col md:col-span-1 col-span-12 "></div>
              </div>
              <div className="flex justify-end items-center w-[5%] ">
                <DeleteOutlinedIcon color="error" />
              </div>
            </div>
          );
        })}

      <p className=" text-blackPri text-[14px] ">
        This collection will include all products with at least one variant that
        matches: Price.
      </p>
      <button
        className="other-buttons w-fit flex flex-row items-center border-border border-[1px]  gap-2 pl-3 pr-2 py-[6px] rounded-[3px]  cursor-pointer"
        onClick={(e) => {
          e.stopPropagation();
        }}
      >
        {" "}
        <Add className="text-blackPri" sx={{ fontSize: "20px" }} />
        <p className="text-blackPri text-[14px]">Add another condition</p>
      </button>
    </div>
  );
};
export default ProductDetail;
