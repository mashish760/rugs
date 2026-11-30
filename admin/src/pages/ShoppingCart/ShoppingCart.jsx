 
// import { Add } from "@mui/icons-material";
import MotionComp from "../../sharedComponents/MotionComp";
import { useNavigate } from "react-router-dom";
// import ActionsPopover from "../../sharedComponents/ActionsPopover";
import { useState } from "react";
import BackButton from '../../sharedComponents/BackButton';

import SentimentVeryDissatisfiedIcon from '@mui/icons-material/SentimentVeryDissatisfied';
// import AllProductTable from "../../components/ProductsComp/AllProductTable";

const ShoppingCart = () => {
  const navigate = useNavigate();
  const [totalCount, setTotalCount] = useState(0);

  return (
    <div>
    <div className="w-full py-6 px-6 flex flex-col">
      <MotionComp
        direction={"left"}
      >
          <div className="flex flex-row justify-end align-middle items-center gap-2">
            <BackButton />
            <h1 className="text-textPri font-bold text-[18px]"> Shopping Cart</h1>
          </div>
      </MotionComp>
      <div className="bg-primary mb-4 mt-4   py-4 rounded-sm">
      <p className="text-textPri py-4 px-4 font-bold text-[20px]">John doe
      </p>
      <hr/>
        <div className=" flex md:flex-row flex-col-reverse justify-center items-center mt-3 mb-5 mx-5  gap-2">
          <SentimentVeryDissatisfiedIcon sx={{ fontSize: "60px" }}  className="text-#76767E" /><br/>
          </div>
     
         <p className="text-textPri text-center py-4 font-bold text-[20px]">Your Shopping Cart is empty
         </p>
         <hr className="px-4 py-4"/>

        </div>

      </div>
      </div>
  );
};
export default ShoppingCart;
