import { useState } from "react";
import MotionComp from "../../sharedComponents/MotionComp";
import TextEditor from "../../sharedComponents/TextEditor";
import BackButton from '../../sharedComponents/BackButton';

import FileUpload from "../../sharedComponents/FileUpload";
import LocalOfferOutlinedIcon from "@mui/icons-material/LocalOfferOutlined";
import { Edit } from "@mui/icons-material";

const CreateMenu = () => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [mediaUpload, setMediaUpload] = useState(null);
  const [isOnlineStore, setIsOnlineStore] = useState(false);
  const [isPOS, setIsPOS] = useState(false);
  const [productMediaUpload, setProductMediaUpload] = useState(null);
  const [TT, setTT] = useState("");
  const [isManual, setIsManual] = useState(false);
  const [isSmart, setIsSmart] = useState(false);
  const [searchProduct, setSearchProduct] = useState("");
  const [sort, setSort] = useState("");

  return (
    <div className="w-full py-6 px-6 flex flex-col">
      <div className="w-full flex md:flex-row flex-col justify-between md:items-center mb-6 mt-2 gap-2">
        <MotionComp
          direction={"left"}
        >
          <div className="flex flex-row justify-end align-middle items-center gap-2">
            <BackButton />
            <h1 className="text-textPri font-bold text-[18px]">           Create Category
</h1>
          </div>
        </MotionComp>
      </div>
      <div className="  grid grid-cols-1 md:grid-cols-12 gap-5">
        <div className="flex flex-col md:col-span-8 col-span-12 gap-5">
          <div className="bg-primary  rounded-sm py-5 px-5 flex flex-col gap-4">
            <div className="w-full">
              <label
                htmlFor="title"
                className="block mb-2  text-grey600 text-[14px]"
              >
                Category Name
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
            {/* <div className="w-full">
              <label
                htmlFor="description"
                className="block mb-2  text-grey600 text-[14px]"
              >
                Category Name
              </label>
              <TextEditor
                setValue={(val) => setDescription(val)}
                value={description}
              />
            </div> */}

            <div className="w-full">
              <label
                htmlFor="media"
                className="block mb-2  text-grey600 text-[14px]"
              >
                Banner Image
              </label>
              <FileUpload setFile={setMediaUpload} file={mediaUpload} />
            </div>
            {/* <div className="w-full">
              <label
                htmlFor="media"
                className="block mb-2  text-grey600 text-[14px]"
              >
                Thumbnail Image
              </label>
              <FileUpload setFile={setMediaUpload} file={mediaUpload} />
            </div> */}
          </div>
          <div className="bg-primary  rounded-sm py-5 px-5 flex flex-col gap-4">
            <h6 className="text-blackPri ">Pricing</h6>

            <div className="flex flex-row">
              <div className="w-[4%]">
                <input
                  type="checkbox"
                  id="isManual"
                  checked={isManual}
                  onChange={(e) => setIsManual(e.target.checked)}
                  className="w-4 h-4 border-gray-300 rounded focus:ring-2 focus:ring-gray-500"
                />
              </div>
              <div className="ml-2">
                <label htmlFor="isManual" className=" text-grey600 text-[14px]">
                  Manual
                </label>
                <p className=" text-grey600 text-[14px] mt-1">
                  Add Products to this collection one by one. Learn more about
                  <span className="text-[#3178FD]"> Manual Collections</span>
                </p>
              </div>
            </div>
            <div className="flex flex-row">
              <div className="w-[4%]">
                <input
                  type="checkbox"
                  id="isSmart"
                  checked={isSmart}
                  onChange={(e) => setIsSmart(e.target.checked)}
                  className="w-4 h-4 border-gray-300 rounded focus:ring-2 focus:ring-gray-500"
                />
              </div>
              <div className="ml-2">
                <label htmlFor="isSmart" className=" text-grey600 text-[14px]">
                  Smart
                </label>
                <p className=" text-grey600 text-[14px] mt-1">
                  Existing and future products that match the conditions you set
                  will automatically be added to this collection. Learn more
                  about
                  <span className="text-[#3178FD]"> Smart Collections</span>
                </p>
              </div>
            </div>
          </div>
          <div className="bg-primary  rounded-sm py-5 px-5 flex flex-col gap-4">
            <h6 className="text-blackPri ">Products</h6>

            <div className="flex md:flex-row gap-4 flex-col">
              <div className="flex flex-row md:w-[60%] w-full  items-end gap-3">
                <div className="w-full">
                  <label
                    htmlFor="searchProduct"
                    className="block mb-2  text-grey600 text-[14px]"
                  >
                    Search Products
                  </label>
                  <input
                    type="text"
                    id="searchProduct"
                    maxLength={100}
                    value={searchProduct}
                    onChange={(e) => {
                      setSearchProduct(e.target.value);
                    }}
                    placeholder=""
                    className="w-full text-grey600  px-4 py-[10px] border-grey300 border-[1px]   rounded-[4px]  placeholder-gray-500 focus:outline-none focus:ring-0 focus:ring-lightBlue"
                  />
                </div>
                <div className="border-grey300 border-[1px]   rounded-[4px] text-center px-4 py-[10px] w-fit  h-fit">
                  Browse
                </div>
              </div>
              <div className="md:w-[40%] w-full">
                <label
                  htmlFor="sort"
                  className="block mb-2  text-grey600 text-[14px]"
                >
                  Sort
                </label>
                <input
                  type="text"
                  id="sort"
                  maxLength={100}
                  value={sort}
                  onChange={(e) => {
                    setSort(e.target.value);
                  }}
                  placeholder=""
                  className="w-full text-grey600  px-4 py-[10px] border-grey300 border-[1px]   rounded-[4px]  placeholder-gray-500 focus:outline-none focus:ring-0 focus:ring-lightBlue"
                />
              </div>
            </div>
            <div className="flex flex-col justify-center items-center py-5 ">
              <LocalOfferOutlinedIcon
                className="text-grey400 "
                sx={{ fontSize: "30px" }}
              />
              <p className="  text-grey400 text-[14px] mt-4">
                There is no product in this collection.
              </p>
              <p className="  text-grey400 text-[14px]">
                Search or browse to add product.
              </p>
            </div>
          </div>
          <div className="bg-primary rounded-sm py-5 px-5 flex flex-col gap-4">
            <div className="flex flex-row justify-between items-center">
              <h6 className="text-blackPri ">Thumbnail Image</h6>
              <button
                className="other-buttons  cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                }}
              >
                <Edit sx={{ fontSize: "20px" }} />
              </button>
            </div>
            <p className=" text-blackPri text-[14px] ">
              Add a title and description to see how this collection might
              appear in search engine listing
            </p>
          </div>
        </div>
        <div className="flex flex-col md:col-span-4 col-span-12 gap-5">
          <div className="bg-primary  rounded-sm py-5 px-5 flex flex-col gap-4">
            <div className="flex flex-row justify-between items-center">
              <h6 className="text-blackPri ">Publishing</h6>
              <button className="text-[#3178FD]  w-fit" type="button">
                Manage
              </button>
            </div>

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
          </div>
          <div className="bg-primary  rounded-sm py-5 px-5 flex flex-col gap-4">
            <div className="flex flex-row justify-between items-center">
              <h6 className="text-blackPri ">Status</h6>
              
            </div>

           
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
                Active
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
                Inactive
                </label>
              
               
              </div>
            </div>
          </div>
          <div className="bg-primary  rounded-sm py-5 px-5 flex flex-col gap-4">
            <h6 className="text-blackPri ">Thumbnail Image</h6>

            <FileUpload
              setFile={setProductMediaUpload}
              file={productMediaUpload}
            />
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
export default CreateMenu;
