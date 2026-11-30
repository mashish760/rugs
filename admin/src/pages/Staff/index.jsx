 
import { Add, Close } from "@mui/icons-material";
import MotionComp from "../../sharedComponents/MotionComp";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import BackButton from '../../sharedComponents/BackButton';

import StaffTable from "../../components/StaffTable"

// Set modal root for accessibility

const Staff = () => {
    const navigate = useNavigate();
    const [totalCount, setTotalCount] = useState(0);

    return (
        <div className="w-full py-6 px-6 flex flex-col">
            {/* Header Section */}
            <div className="w-full flex md:flex-row flex-col justify-between md:items-center mb-6 mt-2 gap-2">
                <MotionComp direction={"left"} className="text-textPri font-bold text-[18px]">
                    <div className="flex flex-row justify-end align-middle items-center gap-2">
                        <BackButton />
                        <h1 className="text-textPri font-bold text-[18px]">  Staff</h1>
                    </div>
                </MotionComp>

                {/* Buttons */}
                <div className="flex flex-row justify-end items-center gap-2">
                    {/* Import Button */}
                    {/* <button
            className="gray-button"
            onClick={() => setIsImportModalOpen(true)}
          >
            <p className="text-black">Import</p>
          </button> */}



                    {/* Create Order Button */}
                    <button
                        className="black-button"
                        onClick={() => navigate("/add-staff")}
                    >
                        <p className="text-base">Add Staff</p>
                        <Add className="text-base" sx={{ fontSize: "20px" }} />
                    </button>
                </div>
            </div>

            {/* <OrderListHeader /> */}
            <StaffTable totalCount={totalCount} setTotalCount={setTotalCount} />

        </div>
    );
};

export default Staff;
