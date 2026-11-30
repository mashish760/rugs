import { useState } from "react";
import AddMenu from "../../sharedComponents/AddMenu"
import BackButton from '../../sharedComponents/BackButton';

import MotionComp from "../../sharedComponents/MotionComp";
// import ParentCategorySection from "../../pages/ParentCategorySection"

const MenuCreate = () => {
    const [title, setTitle] = useState("");




    return (
        <div className="w-full py-6 px-6 flex flex-col">
            <div className="w-full flex md:flex-row flex-col justify-between md:items-center mb-6 mt-2 gap-2">
                <MotionComp
                    direction={"left"}
                >
                    <div className="flex flex-row justify-end align-middle items-center gap-2">
                        <BackButton />
                        <h1 className="text-textPri font-bold text-[18px]"> Add Menu</h1>
                    </div></MotionComp>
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
                                placeholder="e.g. Sidebar menu"
                                className="w-full text-grey600  px-4 py-[10px] border-grey300 border-[1px]   rounded-[4px]  placeholder-gray-500 focus:outline-none focus:ring-0 focus:ring-lightBlue"
                            />
                            <h6 className="mt-2">Handle:</h6>
                        </div>


                    </div>
                    <div className="bg-primary  rounded-xl py-5 px-5 flex flex-col gap-4">
                        <AddMenu />
                    </div>
                    <div className="w-full relative flex justify-end  mb-2 ">
                        <button className="black-button">
                            Save
                        </button>
                    </div>





                </div>


            </div>



        </div>
    );
};
export default MenuCreate;
