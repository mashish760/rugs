import React, { useState, useEffect, useCallback } from 'react';
import MotionComp from "../../sharedComponents/MotionComp";
import CircleIcon from '@mui/icons-material/Circle';
import StoreIcon from '@mui/icons-material/Store';
import PanoramaFishEyeIcon from '@mui/icons-material/PanoramaFishEye';
import CustomerViewHeader from "../../components/CustomerViewHeader"
import Modal from "react-modal";
import TextEditor from '../../sharedComponents/TextEditor';
import { Add, Close } from "@mui/icons-material";

import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import CustomerDetailsEdit from "../../sharedComponents/CustomerDetailsEdit"
// import MoreHorizIcon from '@mui/icons-material/MoreHoriz';
import CropSquareIcon from '@mui/icons-material/CropSquare';
import LocalPrintshopOutlinedIcon from '@mui/icons-material/LocalPrintshopOutlined';
import SquareIcon from '@mui/icons-material/Square';
import ContentPasteIcon from '@mui/icons-material/ContentPaste';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';


import BackButton from '../../sharedComponents/BackButton';


const OrderView = () => {
    const [Paymentstatus, setPaymentstatus] = useState("");
    const [isCopied, setIsCopied] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const [deliveryagent, setdeliveryagent] = useState('');

    const [isImportModalOpen, setIsImportModalOpen] = useState(false);

    const [RefundAmount, setRefundAmount] = useState("₹1580");
    const [PaymentMethod, setPaymentMethod] = useState("");
    const [RefundReason, setRefundReason] = useState("Write your reason for refund");
    const [Deliverystatus, setDeliverystatus] = useState("");
    const [ReasonForRefund, setReasonForRefund] = useState("");
    const [paymentmode, setPaymentmode] = useState("");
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

    // Dropdown menu state
    const [anchorEl, setAnchorEl] = useState(null);
    const open = Boolean(anchorEl);

    const handleClick = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    useEffect(() => {
        console.log("Media Upload:", mediaUpload);
        console.log("Thumbnail Upload:", thumbnailUpload);
    }, [mediaUpload, thumbnailUpload]);

    const LanguageOptions = [
        { value: "Hindi", label: "Hindi" },
        { value: "English", label: "English" },
        { value: "French", label: "French" },
    ];
     const handleSubmit = async () => {
        
     
          
      
      };

    return (
        <div className="w-full py-6 px-6 flex flex-col">
            <div className="w-full flex md:flex-row flex-col justify-between md:items-center mb-6 mt-2 gap-2">
                <MotionComp
                    direction={"left"}
                >
                    <div className=" flex-row justify-end align-middle items-center gap-1">
                        <div className="flex gap-4 items-center">
                        <BackButton />
                        <h1 className="text-gray-700  font-bold text-[20px]"> #5463</h1>
                        <h1 className="bg-[#d94f4f] text-white text-[14px] px-2 py-[2px] rounded-xl"><CircleIcon sx={{ fontSize: "10px" , color:"white" }} />   Failed </h1>
                            <h1 className="bg-[#FFEB78] text-[14px] px-2 py-[2px] rounded-xl"><PanoramaFishEyeIcon sx={{ fontSize: "10px" }} /> GPay</h1>
                        </div>
                        <p className="px-8 py-2" >March 11, 2025 at 4:54 pm from <StoreIcon />Online Store</p>

                    </div>
                 
                    
                   
                   
                </MotionComp>

                <div className="button  align-middle flex gap-2">
                  
                </div>
            </div>
            <div className="customer-name">
                {/* <h6 className="text-gray-700  font-bold text-[20px]">
                    John Doe
                </h6>
                <p className="text-grey400 text-[12px] " >Noida UP, India • Customer for 15 days</p> */}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                <div className="flex flex-col md:col-span-8 col-span-12 gap-5">
                    {/* <CustomerViewHeader /> */}
                  
                    <div className="bg-primary rounded-xl py-5 px-5 gap-4">
                        {/* <h6 className="block mb-2 text-grey600 text-[14px] font-semibold">Last order placed</h6> */}
                        <div className="border rounded-xl py-5 px-5">
                            
                            {/* <div className="para-deatils">
                                <p>
                                pm from <StoreIcon />Online Store</p>
                            </div> */}
                            <div className="main-div  border-b flex justify-between mt-4">
                                <div className="customer-order-section py-4 flex gap-2">
                                    <div className="product-image w-10">
                                        <img src="https://truebuymart-admin.in/cdn/shop/files/EL16CL006433_ea00e831-a421-4ff5-8fa7-47b3032b6e82.webp?v=1737636386&width=540" alt="product-image" />
                                    </div>
                                    <div className="details ">
                                        <p>Eco-lens - iPhone 16 Pro/16 Pro Max - Clear</p>
                                        <p className=" text-[14px] rounded-xl">Transparent</p>

                                    </div>
                                </div>
                                <div className="flex gap-4 py-4">
                                    <p>x1</p>
                                    <p>₹1631.10</p>
                                </div>
                            </div>
                            <div className="main-div border-b flex justify-between">
                                <div className="customer-order-section py-4 flex gap-2">
                                    <div className="product-image w-10">
                                        <img src="https://truebuymart-admin.in/cdn/shop/files/ES61BF001792_487847ea-f05a-4a8b-ba7b-86064d583196.webp?v=1740472957&width=540" alt="product-image" />
                                    </div>
                                    <div className="details">
                                        <p>Eco-shield - iPhone 16e/14/13/13 Pro - Black Edge
                                        </p>
                                        <p className=" rounded-xl">Black</p>
                                    </div>
                                </div>
                                <div className="flex gap-4 py-4">
                                    <p>x1</p>
                                    <p>₹3148.40</p>
                                </div>
                            </div>
                            <div className="main-div flex justify-between">
                                <div className="customer-order-section py-4 flex gap-2">
                                    <div className="product-image w-10">
                                        <img src="https://truebuymart-admin.in/cdn/shop/files/EP61CL006192_e6dd9c89-ae84-488a-879d-f3fce516cb7d.webp?v=1737636051&width=540" alt="product-image" />
                                    </div>
                                    <div className="details">
                                        <p>eco-protect - iPhone 16 Pro - Clear</p>
                                        <p className=" rounded-xl">Transparent</p>
                                    </div>
                                </div>
                                <div className="flex gap-4 py-4">
                                    <p>x1</p>
                                    <p>₹2516.19</p>
                                </div>
                            </div>
                        </div>
                        
                      
                    </div>
               
                        {/* Pricing Section */}
                        <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">

                            <div className="  flex justify-between px-4 py-4 border-gray-300 rounded-lg">
                                <div className="subtotoal    mt-4 mb-4  justify-between">
                                    <h4 className=" mt-4 mb-4 text-[14px]  ">Subtotal</h4>
                                    <h4 className=" mt-4 mb-4 text-[14px]  ">Shipping & Delivery</h4>

                                    <h4 className=" mt-4 mb-4 text-[14px]  ">Taxes</h4>
                                    <h4 className=" mt-4 mb-4 text-[14px]  ">Coupon Discount</h4>

                                    <h4 className=" mt-4 mb-4 text-[14px]  ">Additional Discount</h4>
                                    <h4 className=" mt-4 mb-4 text-[14px]  ">Wallet Amount</h4>

                                    <h4 className="block mb-2 text-grey600 text-[16px] font-semibold">Payble Amount</h4>




                                </div>
                                <div className="subtotoal    mt-4 mb-4  justify-between">
                                    <h4 className=" mt-4 mb-4 text-[14px]  ">1 item</h4>
                                    <h4 className=" mt-4 mb-4 text-[14px]  ">Ktwerfdf</h4>

                                    <h4 className=" mt-4 mb-4 text-[14px]  ">Cash On delivery</h4>
                                    <h4 className=" mt-4 mb-4 text-[14px]  ">--</h4>
                                    <h4 className=" mt-4 mb-4 text-[14px]  ">--</h4>
                                    <h4 className=" mt-4 mb-4 text-[14px]  ">--</h4>

                                </div>
                                <div className="subtotoal mt-4 mb-4 ">
                                    <h4 className=" mt-4 mb-4 text-[14px]  ">₹549</h4>
                                    <h4 className=" mt-4 mb-4 text-[14px]  ">-₹498</h4>
                                    <h4 className=" mt-4 mb-4 text-[14px]  ">₹49</h4>
                                    <h4 className=" mt-4 mb-4 text-[14px]  ">₹0.00</h4>
                                    <h4 className=" mt-4 mb-4 text-[14px]  ">₹0.00</h4>
                                    <h4 className=" mt-4 mb-4 text-[14px]  ">₹10.00</h4>

                                    <h4 className="block mb-2 text-grey600 text-[16px] font-semibold" >₹100.00</h4>

                                </div>

                            </div>



                        </div>
                   

                      
                </div>

                <div className="flex flex-col  md:col-span-4 col-span-12 gap-5">
                    <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-2">
                      
                       
                        <h6 className="block mb-0 mt-4 text-grey600 text-[14px] font-semibold">Contact information</h6>
                        <div className="flex justify-between">
                            <p className="text-[#005BD3] hover:underline cursor-pointer">himanshusankhla009@gmail.com</p>
                            <ContentPasteIcon sx={{ fontSize: "18px" }} />
                        </div>
                        <p>Will receive notifications in English</p>
                        <h6 className="block mb-0 mt-4 text-grey600 text-[14px] font-semibold">Default address</h6>
                        <p>Avadesh Sankhala</p>
                        <p>Bawdi bera near Vishnu dairy thakur ji ka mandir magara punjala jodhpur rajasthan Magra punjala</p>
                        <p>342304 Jodhpur Rajasthan</p>
                        <p>India</p>
                        <p>7792812330</p>
                        {/* <h6 className="block mb-0 mt-4 text-grey600 text-[14px] font-semibold">Marketing
                            <div className="flex gap-2 align-middle items-center">
                                <SquareIcon sx={{ fontSize: "8px" }} />
                                <p className="cursor-pointer">Email subscribed</p>
                            </div>
                            <div className="flex gap-2 align-middle items-center">
                                <CropSquareIcon sx={{ fontSize: "10px" }} />
                                <p className="cursor-pointer">SMS not subscribed</p>
                            </div>
                        </h6> */}
                    </div>
                   
                    <div className="flex gap-2 mt-4 justify-between">
                        <div className="track-order">


                        </div>
                     
                    </div>
                </div>
            </div>
               {/* Import Modal */}
                  <Modal
                    isOpen={isImportModalOpen}
                    onRequestClose={() => setIsImportModalOpen(false)}
                    contentLabel="Import Modal"
                    className="bg-white w-[90vw] max-w-2xl rounded-lg p-6 shadow-lg mx-auto mt-20 relative"
                    overlayClassName="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-[1000]"
                  >
                    <button
                      onClick={() => setIsImportModalOpen(false)}
                      className="absolute top-3 right-3 text-gray-500 hover:text-black"
                    >
                      <Close fontSize="large" />
                    </button>
            
                    <h2 className="text-xl font-bold mb-4">Refund</h2>
                  
                <div className="w-full">
                    <label
                        htmlFor="RefundAmount"
                        className="block mb-2  text-grey600 text-[14px]"
                    >
                    Refund Amount
                    </label>
                    <input
                        type="text"
                        id="RefundAmount"
                        maxLength={100}
                        value={RefundAmount}
                        onChange={(e) => {
                            setRefundAmount(e.target.value);
                        }}
                        placeholder=""
                        className="w-full text-grey600  px-4 py-[10px] border-grey300 border-[1px]   rounded-[4px]  placeholder-gray-500 focus:outline-none focus:ring-0 focus:ring-lightBlue"
                    />
                    <p className='text-grey400 text-[12px] mt-2 mb-2'>₹589.00 available for refund</p>
                </div>
                <div className="w-full mt-3 mb-3">
                    <label className="block mb-2 text-grey600 text-[14px]">Refund Method</label>
                    <select
                        name="PaymentMethod"
                        className="w-full text-grey600 px-4 py-[13px] border-grey300 border-[1px] rounded-[4px] bg-white focus:outline-none focus:ring-0 focus:border-lightBlue cursor-pointer"
                        value={PaymentMethod}
                        onChange={(e) => setPaymentMethod(e.target.value)}>


                        <option value="Original">Original Payment</option>
                        <option value="Wallet">Wallet</option>
                    </select>
                </div>
                <div className="w-full mt-3 mb-3">
                    <label className="block mb-2 text-grey600 text-[14px]">Reason for Refund</label>
                    <select
                        name="ReasonForRefund"
                        className="w-full text-grey600 px-4 py-[13px] border-grey300 border-[1px] rounded-[4px] bg-white focus:outline-none focus:ring-0 focus:border-lightBlue cursor-pointer"
                        value={ReasonForRefund}
                        onChange={(e) => setReasonForRefund(e.target.value)}>


                        <option value="OrderFailed">Order Failed</option>
                        <option value="OrderReturn">Order Return</option>
                        <option value="other">other</option>
                    </select>
                
                    {ReasonForRefund === "other" && (
                    <div className="w-full">
                        <label className="block mb-2 mt-4 text-grey600 text-[14px] font-semibold">
                           Reason
                        </label>
                        <TextEditor
                            value={RefundReason}
                            onChange={(e) => {
                                setRefundReason(e.target.value);
                            }}
                        />
                    </div>
                    )
                }
                    
                </div>
                    <div className="flex justify-end mt-4 gap-2">
                      <button
                        className="gray-button"
                        onClick={() => setIsImportModalOpen(false)}
                      >
                        Cancel
                      </button>
                      <button className="black-button" onClick={handleSubmit}>
                       Refund
                      </button>
                    </div>
                  </Modal>
        </div>
    );
};

export default OrderView;