import { useState } from "react";
import MotionComp from "../../sharedComponents/MotionComp";
import TextEditor from "../../sharedComponents/TextEditor";
import FileUpload from "../../sharedComponents/FileUpload";
import CustomSelectDropdown from "../../sharedComponents/CustomSelect";
import { ProductStatusTypes } from "../../constant";
import BackButton from '../../sharedComponents/BackButton';


import AddVarients from "../../components/EditProductComp/AddVarients";
import ProductOrganization from "../../components/EditProductComp/ProductOrganization";

const EditProduct = () => {
  const [title, setTitle] = useState("Gift Card");
  const [description, setDescription] = useState(
    "Taskmanly is a Task Management Website UI Kit with detailed high-quality screens and easy to use in Figma. We designed 80+ light and dark page design|"
  );
  const [mediaUpload, setMediaUpload] = useState(
    "https://s3-alpha-sig.figma.com/img/611a/89ac/931b21acde9fd0dd314794586e3793c4?Expires=1740960000&Key-Pair-Id=APKAQ4GOSFWCW27IBOMQ&Signature=XEukl4KecUxlJhrnvCBLjniVLO0CkKcalOi1OTWWyFR7yLwx9ZLu6yKcTsU1VfFN~B99fOVuluq~I60OB~ICfOOu7hRLHJDY8U8zCPaahwTYbFPtxuKtFKbXDAUIgFKYl7AlMJuD~KqBvAogmfWknVY6GN6AiiOh1y0yem31rdSFCrcmKB1OTwCwPmLW6PH0VmMaC8irXCa-kPrh1oBC3p76d4a9yuZr9k1PiwxPIJvPle2jkHSIWX-byf48xye3w~1wPGVDDn6LAyagdx4J6lJapm0bc9hAiCsEWXdSSjRn3uo3zu1txKCiHI9XI5d3x44Fv4-Y6ZnHC8ph3kzs0A__"
  );
  const [category, setCategory] = useState("Gift Card");
  const [statusSel, setStatusSel] = useState("1");
  const [isOnlineStore, setIsOnlineStore] = useState(true);
  const [isPOS, setIsPOS] = useState(true);
  const [isSalesChannels, setIsSalesChannels] = useState(true);
  const [type, setType] = useState("Gift Card");
  const [vendor, setVendor] = useState("Snow board vendor");
  const [collections, setCollections] = useState("");
  const [tags, setTags] = useState("");
  const [TT, setTT] = useState("");

  return (
    <div className="w-full py-6 px-6 flex flex-col">
      <div className="w-full flex md:flex-row flex-col justify-between md:items-center mb-6 mt-2 gap-2">
        <MotionComp
          direction={"left"}
        >
          <div className="flex flex-row justify-end align-middle items-center gap-2">
            <BackButton /><h1>  Edit Product</h1>
          </div>        </MotionComp>
      </div>
      <div className="  grid grid-cols-1 md:grid-cols-12 gap-5">
        <div className="flex flex-col md:col-span-8 col-span-12 gap-5">
          <div className="bg-primary  rounded-sm py-5 px-5 flex flex-col gap-4">
            <div className="w-full">
              <label
                htmlFor="title"
                className="block mb-2  text-grey600 text-[14px]"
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
                placeholder=""
                className="w-full text-grey600  px-4 py-[10px] border-grey300 border-[1px]   rounded-[4px]  placeholder-gray-500 focus:outline-none focus:ring-0 focus:ring-lightBlue"
              />
            </div>
            <div className="w-full">
              <label
                htmlFor="description"
                className="block mb-2  text-grey600 text-[14px]"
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
                className="block mb-2  text-grey600 text-[14px]"
              >
                Media
              </label>
              <FileUpload setFile={setMediaUpload} file={mediaUpload} />
            </div>
            <div className="w-full">
              <label
                htmlFor="category"
                className="block mb-2  text-grey600 text-[14px]"
              >
                Category
              </label>
              <input
                type="text"
                id="category"
                maxLength={100}
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                }}
                placeholder=""
                className="w-full text-grey600  px-4 py-[10px] border-grey300 border-[1px]   rounded-[4px]  placeholder-gray-500 focus:outline-none focus:ring-0 focus:ring-lightBlue"
              />
              <p className="text-grey400 text-[12px] mt-2">
                Determine tax rates and add metafields to improve search, filter
                and cross channel sales
              </p>
            </div>
          </div>
          <AddVarients />
          <ProductOrganization />
        </div>
        <div className="flex flex-col md:col-span-4 col-span-12 gap-5">
          <div className="bg-primary rounded-sm py-5 px-5 flex flex-col gap-4">
            <div className="w-full">
              <label
                htmlFor="status"
                className="block mb-2  text-grey600 text-[14px]"
              >
                Status
              </label>
              <div className="border-grey300 border-[1px]   rounded-[4px]">
                <CustomSelectDropdown
                  data={ProductStatusTypes}
                  selectedValue={statusSel}
                  handleChange={(val) => {
                    setStatusSel(val);
                  }}
                />
              </div>
            </div>
          </div>
          <div className="bg-primary  rounded-sm py-5 px-5 flex flex-col gap-4">
            <h6 className="text-blackPri ">Publishing</h6>
            <p className="block mb-2  text-grey600 text-[14px]">
              Sales Channels
            </p>
            <div className="flex flex-row items-center">
              <input
                type="checkbox"
                id="isOnlineStore"
                checked={isOnlineStore}
                onChange={(e) => setIsOnlineStore(e.target.checked)}
                className="w-4 h-4 border-gray-300 rounded focus:ring-2 focus:ring-gray-500"
              />
              <label
                htmlFor="isOnlineStore"
                className="ml-2 text-grey600 text-[14px]"
              >
                Online store
              </label>
            </div>

            <div className="flex flex-row">
              <div className="w-[4%]">
                <input
                  type="checkbox"
                  id="isPOS"
                  checked={isPOS}
                  onChange={(e) => setIsPOS(e.target.checked)}
                  className="w-4 h-4 border-gray-300 rounded focus:ring-2 focus:ring-gray-500"
                />
              </div>

              <div className="ml-2">
                <label htmlFor="isPOS" className=" text-grey600 text-[14px]">
                  Point of Sale
                </label>
                <p className=" text-grey600 text-[14px] mt-1">
                  Point of Sale has not been set up, finish the remaining steps
                  to start selling in person
                </p>
                <button className="text-[#3178FD]  w-fit" type="button">
                  Learn More
                </button>{" "}
              </div>
            </div>
            <div className="flex flex-row items-center">
              <input
                type="checkbox"
                id="isSalesChannels"
                checked={isSalesChannels}
                onChange={(e) => setIsSalesChannels(e.target.checked)}
                className="w-4 h-4 border-gray-300 rounded focus:ring-2 focus:ring-gray-500"
              />
              <label
                htmlFor="isSalesChannels"
                className="ml-2 text-grey600 text-[14px]"
              >
                India, International and Mexico
              </label>
            </div>
          </div>
          <div className="bg-primary  rounded-sm py-5 px-5 flex flex-col gap-4">
            <h6 className="text-blackPri ">Product Organization</h6>
            <div className=" w-full">
              <label
                htmlFor="type"
                className="block mb-2  text-grey600 text-[14px]"
              >
                Type
              </label>
              <input
                type="text"
                id="type"
                maxLength={100}
                value={type}
                onChange={(e) => {
                  setType(e.target.value);
                }}
                placeholder=""
                className="w-full text-grey600  px-4 py-[10px] border-grey300 border-[1px]   rounded-[4px]  placeholder-gray-500 focus:outline-none focus:ring-0 focus:ring-lightBlue"
              />
            </div>
            <div className=" w-full">
              <label
                htmlFor="vendor"
                className="block mb-2  text-grey600 text-[14px]"
              >
                Vendor
              </label>
              <input
                type="text"
                id="vendor"
                maxLength={100}
                value={vendor}
                onChange={(e) => {
                  setVendor(e.target.value);
                }}
                placeholder=""
                className="w-full text-grey600  px-4 py-[10px] border-grey300 border-[1px]   rounded-[4px]  placeholder-gray-500 focus:outline-none focus:ring-0 focus:ring-lightBlue"
              />
            </div>
            <div className=" w-full">
              <label
                htmlFor="collections"
                className="block mb-2  text-grey600 text-[14px]"
              >
                Collections
              </label>
              <input
                type="text"
                id="collections"
                maxLength={100}
                value={collections}
                onChange={(e) => {
                  setCollections(e.target.value);
                }}
                placeholder=""
                className="w-full text-grey600  px-4 py-[10px] border-grey300 border-[1px]   rounded-[4px]  placeholder-gray-500 focus:outline-none focus:ring-0 focus:ring-lightBlue"
              />
            </div>
            <div className=" w-full">
              <label
                htmlFor="tags"
                className="block mb-2  text-grey600 text-[14px]"
              >
                Tags
              </label>
              <input
                type="text"
                id="tags"
                maxLength={100}
                value={tags}
                onChange={(e) => {
                  setTags(e.target.value);
                }}
                placeholder=""
                className="w-full text-grey600  px-4 py-[10px] border-grey300 border-[1px]   rounded-[4px]  placeholder-gray-500 focus:outline-none focus:ring-0 focus:ring-lightBlue"
              />
            </div>
          </div>
          <div className="bg-primary  rounded-sm py-5 px-5 flex flex-col gap-4">
            <div className=" w-full">
              <label
                htmlFor="TT"
                className="block mb-2  text-grey600 text-[14px]"
              >
                Theme Template
              </label>
              <input
                type="text"
                id="TT"
                maxLength={100}
                value={TT}
                onChange={(e) => {
                  setTT(e.target.value);
                }}
                placeholder=""
                className="w-full text-grey600  px-4 py-[10px] border-grey300 border-[1px]   rounded-[4px]  placeholder-gray-500 focus:outline-none focus:ring-0 focus:ring-lightBlue"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default EditProduct;
