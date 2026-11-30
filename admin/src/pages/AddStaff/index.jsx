import { useState } from "react";
import VideoInput from "../../pages/VideoInput";

import MotionComp from "../../sharedComponents/MotionComp";
import TextEditor from "../../sharedComponents/TextEditor";
import FileUpload from "../../sharedComponents/FileUpload";
import CustomSelectDropdown from "../../sharedComponents/CustomSelect";
import { ProductStatusTypes } from "../../constant";
import TagsSection from "../../pages/TagsSection";
import Addressform from "../../sharedComponents/Addressform";
import { useEffect } from "react";
import BackButton from '../../sharedComponents/BackButton';

import CategorySection from "../../pages/CategorySection";
import AddCircleIcon from "@mui/icons-material/AddCircle";
// import ParentCategorySection from "../../pages/ParentCategorySection"

const AddStaff = () => {
  const [title, setTitle] = useState("");
  const [metadescription, setMetaDescription] = useState("");
  const [description, setDescription] = useState("");
  const [length, setLength] = useState("");
  const [height, setHeight] = useState("");
  const [width, setWidth] = useState("");
  const [mediaUpload, setMediaUpload] = useState(null);
  const [thumbnailUpload, setThumbnailUpload] = useState(null);

  const [category, setCategory] = useState("");
  const [statusSel, setStatusSel] = useState("1");
  const [isFeatured, setIsFeatured] = useState(false);
  const [price, setPrice] = useState("");
  const [pricingCateg, setPricingCateg] = useState("");
  const [quantity, setQuantity] = useState("");
  const [isChargeTax, setIsChargeTax] = useState(false);
  const [costPerItem, setCostPerItem] = useState("");
  const [Weight, setWeight] = useState("");

  const [profit, setProfit] = useState("");
  const [margin, setMargin] = useState("");
  const [invProfit, setInvProfit] = useState("");
  const [isContinueSelling, setIsContinueSelling] = useState(false);
  const [invPrice, setInvPrice] = useState("");
  const [invCateg, setInvCateg] = useState("");
  const [isOnlineStore, setIsOnlineStore] = useState(false);
  const [isPOS, setIsPOS] = useState(false);
  const [isSalesChannels, setIsSalesChannels] = useState(false);
  const [type, setType] = useState("");
  const [vendor, setVendor] = useState("");
  const [collections, setCollections] = useState("");
  const [tags, setTags] = useState("");
  const [TT, setTT] = useState("");
  const [sku, setSku] = useState("");

  useEffect(() => {
    console.log("Media Upload:", mediaUpload);
    console.log("Thumbnail Upload:", thumbnailUpload);
  }, [mediaUpload, thumbnailUpload]);

  return (
    <div className="w-full py-6 px-6 flex flex-col">
      <div className="w-full flex md:flex-row flex-col justify-between md:items-center mb-6 mt-2 gap-2">
        <MotionComp direction={"left"}>
          <div className="flex flex-row justify-end align-middle items-center gap-2">
            <BackButton />
            <h1 className="text-textPri font-bold text-[18px]"> Add Staff</h1>
          </div>
        </MotionComp>
      </div>
      <div className="  grid grid-cols-1 md:grid-cols-12 gap-5">
        <div className="flex flex-col md:col-span-8 col-span-12 gap-5">
          <div className="bg-primary  rounded-xl py-5 px-5 flex flex-col gap-4">
            <div className="w-full">
              <label
                htmlFor="title"
                className="block mb-2  text-grey600 text-[14px]"
              >
                Name
              </label>
              <input
                type="text"
                id="title"
                maxLength={100}
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                }}
                placeholder=""
                className="w-full text-grey600  px-4 py-[10px] border-grey300 border-[1px]   rounded-[4px]  placeholder-gray-500 focus:outline-none focus:ring-0 focus:ring-lightBlue"
              />
            </div>

            <div className="flex flex-col gap-2">
              <div className="w-full flex md:flex-row flex-col gap-4">
                <div className="md:w-1/2 w-full">
                  <label
                    htmlFor="price"
                    className="block mb-2  text-grey600 text-[14px]"
                  >
                    Email Id
                  </label>
                  <input
                    type="text"
                    id="price"
                    maxLength={100}
                    value={price}
                    onChange={(e) => {
                      setPrice(e.target.value);
                    }}
                    placeholder=""
                    className="w-full text-grey600  px-4 py-[10px] border-grey300 border-[1px]   rounded-[4px]  placeholder-gray-500 focus:outline-none focus:ring-0 focus:ring-lightBlue"
                  />
                </div>
                <div className="md:w-1/2 w-full">
                  <label
                    htmlFor="pricingCateg"
                    className="block mb-2  text-grey600 text-[14px]"
                  >
                    Contact Number
                  </label>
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

              {/* <button className="text-[#3178FD]  w-fit" type="button">
              Manage International Pricing
            </button> */}
            </div>
          </div>

          <div className="bg-primary  rounded-xl py-5 px-5 flex flex-col gap-4">
            <h6 className="text-blackPri ">Roles</h6>

            <div className="w-full flex md:flex-row flex-col gap-4">
              {/* Length Input */}

              {/* Length Unit Dropdown */}
              <div className=" w-full">
                <select className="w-full text-grey600 px-4 py-[13px] border-grey300 border-[1px] rounded-[4px] bg-white focus:outline-none focus:ring-0 focus:border-lightBlue cursor-pointer">
                  <option value="m">Admin</option>
                  <option value="cm">Sales Executive</option>
                  <option value="mm">Operation</option>
                </select>
              </div>

              {/* Height Input */}

              {/* Height Unit Dropdown */}

              {/* Width Input */}

              {/* Width Unit Dropdown */}
            </div>
          </div>
        </div>

        <div className="flex flex-col md:col-span-4 col-span-12 gap-5">
          <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
            <div className="w-full">
              <Addressform />
            </div>
          </div>

          <div className="w-full relative flex justify-end  mb-2 max-w-lg">
            <button className="save-button">Save</button>
          </div>
        </div>
      </div>
    </div>
  );
};
export default AddStaff;
