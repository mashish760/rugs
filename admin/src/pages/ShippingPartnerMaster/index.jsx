 
import MotionComp from "../../sharedComponents/MotionComp";
import { useNavigate } from "react-router-dom";
import React, { useEffect, useState } from "react";
import ShippingPartnerTable from "../../components/ShippingPartnerTable"
import BackButton from '../../sharedComponents/BackButton';


const TabMaster = () => {

    const navigate = useNavigate();
    const [totalCount, setTotalCount] = useState(0);
    const [rows, setRows] = useState([]);
    const [tabname, setTabname] = useState();
    const [ShippingPartner, setShippingPartner] = useState();




    return (
        <div className="p-4">

            <form >
                <div className="bg-[#F1F1F1] flex flex-col">
                    <div className="w-full flex md:flex-row flex-col justify-between md:items-center mb-6 mt-2 gap-2">
                        <MotionComp
                            direction={"left"}
                            className="text-textPri font-bold text-[18px]"
                        >
                            <div className="flex flex-row justify-end align-middle items-center gap-2">
                                <BackButton />
                                <h1 className="text-textPri font-bold text-[18px]">Shipping Partner </h1>
                            </div>
                        </MotionComp>
                    </div>

                    <div className="flex flex-col md:flex-row gap-8 p-4">
                        {/* Table Section */}
                        <div className="w-full md:w-full lg:w-[60%] bg-white rounded-lg shadow p-4">
                            <ShippingPartnerTable
                                totalCount={totalCount}
                                setTotalCount={setTotalCount}
                                rows={rows}
                            />
                        </div>

                        {/* Form Section */}
                        <div className="w-full md:w-full lg:w-[38%] h-[35%] bg-white rounded-lg shadow p-4">
                            <h1 className="text-textPri font-bold text-[18px] mb-6">
                                Create New Shipping Partner
                            </h1>
                            <input
                                className="appearance-none mt-4 block w-full text-gray-700 border border-[#CFCFD0] rounded py-3 px-3 leading-tight focus:outline-none focus:bg-white"
                                type="text"
                                placeholder="Enter Shipping Partner name"
                                value={ShippingPartner}
                                name="name"
                                onChange={(e) => setShippingPartner(e.target.value)}

                                required
                            />
                            <div className="w-full mt-4 flex justify-end relative ms-4 mb-2 px-3 max-w-lg">
                                <button
                                    type="submit"
                                    className="black-button"

                                >
                                    Save
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default TabMaster;
