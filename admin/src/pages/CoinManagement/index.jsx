import { useState } from "react";
import MotionComp from "../../sharedComponents/MotionComp";
import Select from "react-select";
import BackButton from '../../sharedComponents/BackButton';

import PaidOutlinedIcon from '@mui/icons-material/PaidOutlined'; 
import CoinsTabls from "../../components/CoinsTabls";

const CoinManagement = () => {
  const [AddWallet, setAddWallet] = useState("");
  const [Customer, setCustomer] = useState(null);
  const [walletBalance, setWalletBalance] = useState(0);

  const CustomerOptions = [
    { value: "Ram Singh", label: "Ram Singh" },
    { value: "John Doe", label: "John Doe" },
    { value: "Mike", label: "Mike" },
  ];

  const handleAddAmount = () => {
    if (AddWallet) {
      setWalletBalance((prevBalance) => prevBalance + parseFloat(AddWallet));
      setAddWallet(""); // Clear input after adding
    }
  };

  const handleCustomerChange = (selectedOption) => {
    setCustomer(selectedOption);
    setWalletBalance(0); // Reset wallet balance when customer changes
  };

  return (
    <div className="w-full py-6 px-6 flex flex-col">
      <div className="w-full flex md:flex-row flex-col justify-between md:items-center mb-6 mt-2 gap-2">
        <MotionComp direction={"left"} >
          <div className="flex flex-row justify-end align-middle items-center gap-2">
            <BackButton />
            <h1 className="text-textPri font-bold text-[18px]">         Coin Management
</h1>
          </div>
        </MotionComp>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        <div className="flex flex-col md:col-span-8 col-span-12 gap-5">
                  <CoinsTabls />
        </div>

        <div className="flex flex-col md:col-span-4 col-span-12 gap-5">
          <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
            <div className="balance flex gap-2 align-middle items-center">
              <div className="walleticon">
                              <PaidOutlinedIcon sx={{ fontSize: "80px", color: "#717171" }} />
              </div>
              <div className="walletBalnce">
                <span className=" mb-2 text-[#717171] text-[30px]  font-semibold">
                  ₹{walletBalance.toFixed(2)}
                </span>
                <h1 className="block text-[#717171] text-[17px] font-semibold">
                 Coins
                </h1>
              
              </div>
            </div>
          </div>

          <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
            <div className="bg-primary rounded-xl flex flex-col gap-4">
              <div className="w-full">
                <label className="block mb-2 text-grey600 text-[14px] font-semibold">
                  Customer
                </label>
                <Select
                  options={CustomerOptions}
                  placeholder="Select a Customer"
                  value={Customer}
                  onChange={handleCustomerChange}
                  className="w-full"
                />
              </div>
            </div>

            <h6 className="block text-grey600 text-[14px] font-semibold"> Coins</h6>
            <div className="w-full">
              <input
                type="number"
                id="AddWallet"
                value={AddWallet}
                onChange={(e) => setAddWallet(e.target.value)}
                placeholder="Add Amount"
                className="w-full text-grey600 rounded-xl px-4 py-[10px] border-grey300 border-[1px] placeholder-gray-500 focus:outline-none"
              />
              <div className="w-full relative flex justify-end mt-4 mb-2 max-w-lg">
                <button
                  className="black-button"
                  onClick={handleAddAmount}
                  disabled={!Customer || !AddWallet || parseFloat(AddWallet) <= 0}
                >
                  Add
                </button>
              </div>
            </div>
          </div>

          {/* <div className="w-full relative flex justify-end mb-2 max-w-lg">
            <button className="black-button" disabled={!Customer}>
              Save
            </button>
          </div> */}
        </div>
      </div>
    </div>
  );
};

export default CoinManagement;
