import { useState } from "react";
import SearchEngineListing from "../../sharedComponents/SearchEngineListing";
import MotionComp from "../../sharedComponents/MotionComp";
import TextEditor from "../../sharedComponents/TextEditor";
import FileUpload from "../../sharedComponents/FileUpload";

import TagsSection from "../../pages/TagsSection";
import DeleteIcon from "@mui/icons-material/Delete";
import GiftCardDetailsEdit from "../../sharedComponents/GiftCardDetailsEdit";
// import MoreHorizIcon from '@mui/icons-material/MoreHoriz';
import CropSquareIcon from "@mui/icons-material/CropSquare";
import SquareIcon from "@mui/icons-material/Square";
import ContentPasteIcon from "@mui/icons-material/ContentPaste";
import { useEffect } from "react";
import ModeEditOutlineOutlinedIcon from "@mui/icons-material/ModeEditOutlineOutlined";

import CategorySection from "../../pages/CategorySection";
// import ParentCategorySection from "../../pages/ParentCategorySection"

const CreateGiftCard = () => {
  const [title, setTitle] = useState("");
  const [denominations, setDenominations] = useState([
    { id: Date.now(), value: "" },
  ]);

  const [isEditMode, setIsEditMode] = useState(false);

  const [description, setDescription] = useState("");

  const [mediaUpload, setMediaUpload] = useState(null);

  const [pricingCateg, setPricingCateg] = useState("");

  useEffect(() => {
    console.log("Media Upload:", mediaUpload);
  }, [mediaUpload]);
  const handleAdd = () => {
    setDenominations([...denominations, { id: Date.now(), value: "" }]);
  };

  const handleChange = (index, value) => {
    const updated = [...denominations];
    updated[index].value = value;
    setDenominations(updated);
  };

  const handleDelete = (index) => {
    const updated = denominations.filter((_, i) => i !== index);
    setDenominations(updated);
  };

  return (
    <div className="w-full py-6 px-6 flex flex-col">
      <div className="w-full flex md:flex-row flex-col justify-between md:items-center mb-6 mt-2 gap-2">
        <MotionComp
          direction={"left"}
          className="text-textPri font-bold text-[18px]"
        >
          Create gift card product
        </MotionComp>
      </div>
      <div className="  grid grid-cols-1 md:grid-cols-12 gap-5">
        <div className="flex flex-col md:col-span-8 col-span-12 gap-5">
          <div className="bg-primary  rounded-xl py-5 px-5 flex flex-col gap-4">
            <div className="w-full">
              <label
                htmlFor="title"
                className="block mb-2 text-grey600 text-[14px] font-semibold"
              >
                Title
              </label>
              <input
                type="text"
                id="title"
                maxLength={100}
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                }}
                placeholder="TrueBuyMart Gift Card"
                className="w-full text-grey600  px-4 py-[10px] border-grey300 border-[1px]   rounded-[4px]  placeholder-gray-500 focus:outline-none focus:ring-0 focus:ring-lightBlue"
              />
            </div>
            <div className="w-full">
              <label
                htmlFor="description"
                className="block mb-2 text-grey600 text-[14px] font-semibold"
              >
                Description
              </label>
              <TextEditor
                setValue={(val) => setDescription(val)}
                value={description}
              />
            </div>

            <div className="w-full">
              <label
                htmlFor="media"
                className="block mb-2 text-grey600 text-[14px] font-semibold"
              >
                Media
              </label>
              <FileUpload onFileSelect={setMediaUpload} file={mediaUpload} />
            </div>
          </div>
          <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
            <h6 className="block mb-2 text-grey600 text-[14px] font-semibold">
              Denominations
            </h6>
            <div className="flex flex-col gap-2">
              <div className="w-full flex flex-col gap-4">
                {denominations.map((denom, index) => (
                  <div
                    key={denom.id}
                    className="w-full flex gap-2 items-center"
                  >
                    <input
                      type="text"
                      value={denom.value}
                      onChange={(e) => handleChange(index, e.target.value)}
                      placeholder=""
                      className="w-full text-grey600 px-4 py-[10px] border-grey300 border-[1px] rounded-[4px] placeholder-gray-500 focus:outline-none focus:ring-0 focus:ring-lightBlue"
                    />
                    <button onClick={() => handleDelete(index)}>
                      <DeleteIcon />
                    </button>
                  </div>
                ))}
              </div>

              <div className="denomination mt-4">
                <button className="gray-button" onClick={handleAdd}>
                  Add Denominations
                </button>
              </div>
            </div>
          </div>
          <div className="bg-primary  rounded-xl py-5 px-5 flex flex-col gap-4">
            <h6 className="block mb-2 text-grey600 text-[14px] font-semibold">
              Metafields
            </h6>
            <div className="flex flex-col gap-2">
              <div className="w-full flex md:flex-row flex-col gap-4">
                <div className="md:w-1/2 w-full">
                  <label
                    htmlFor="price"
                    className="block mb-2  text-grey600  font-semibold text-[14px]"
                  >
                    Additional Information
                  </label>
                </div>
                <div className="md:w-3/2 w-full">
                  <input
                    type="text"
                    id="pricingCateg"
                    maxLength={100}
                    value={pricingCateg}
                    onChange={(e) => {
                      setPricingCateg(e.target.value);
                    }}
                    placeholder=""
                    className="w-full text-grey600  px-4 py-[10px] border-grey300 border-[1px]   rounded-[4px]  placeholder-gray-500 focus:outline-none focus:ring-0 focus:ring-lightBlue"
                  />
                </div>
              </div>
            </div>
          </div>
          <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
            <SearchEngineListing />
          </div>
        </div>

        <div className="flex flex-col md:col-span-4 col-span-12 gap-5">
          <div className="bg-primary  rounded-xl py-5 px-5 flex flex-col gap-4">
            <h6 className="block mb-2 text-grey600 text-[14px] font-semibold">
              Status
            </h6>

            <div className="w-full">
              {/* select section  */}

              <select
                id="Tax-collection"
                className="w-full text-grey600 px-2 py-[10px] border-grey300 border-[1px] rounded-xl bg-white focus:outline-none focus:ring-0 focus:border-lightBlue cursor-pointer"
              >
                <option value="Active">Active</option>
                <option value="Draft">Draft </option>
              </select>

              {/* select section  */}
            </div>
          </div>

          <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-2">
            <div className="">
              <GiftCardDetailsEdit />
            </div>

            <h6 className="block mb-2 text-grey600 text-[14px] font-semibold">
              Sales Channel
              <div className="flex gap-2 align-middle mt-2 items-center">
                <SquareIcon sx={{ fontSize: "8px" }} />
                <p className="cursor-pointer">Online Store</p>
              </div>
              <div className="flex gap-2 align-middle items-center">
                <CropSquareIcon sx={{ fontSize: "10px" }} />
                <p className="cursor-pointer">Shop and Facebook & Instagram</p>
              </div>
              <div className="flex gap-2 align-middle items-center">
                <CropSquareIcon sx={{ fontSize: "10px" }} />
                <p className="cursor-pointer">Point of Sale</p>
              </div>
            </h6>
            <h6 className="block mb-2 text-grey600 text-[14px] font-semibold">
              Market
              <div className="flex gap-2 mt-2 align-middle items-center">
                <SquareIcon sx={{ fontSize: "8px" }} />
                <p className="cursor-pointer ">India and International</p>
              </div>
            </h6>
          </div>

          {/* <div className="w-full relative flex justify-end mb-2  max-w-lg">
                        <button className="black-button">
                            Save
                        </button>
                    </div> */}

          <div className="bg-primary  rounded-xl py-5 px-5 flex flex-col gap-4">
            <h6 className="block mb-2 text-grey600 text-[14px] font-semibold">
              Product Organization
            </h6>

            <div className=" w-full">
              <label
                htmlFor="tags"
                className="block   text-grey600 text-[14px]"
              >
                Category{" "}
              </label>
              <CategorySection />
            </div>

            <div className=" w-full">
              <label
                htmlFor="tags"
                className="block   text-grey600 text-[14px]"
              >
                Tags
              </label>
              <TagsSection />
            </div>
          </div>

          <div className="w-full relative flex justify-end  mb-2 max-w-lg">
            <button className="black-button">Save</button>
          </div>
        </div>
      </div>
    </div>
  );
};
export default CreateGiftCard;
