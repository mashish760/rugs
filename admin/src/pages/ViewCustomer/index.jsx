import { useState } from "react";
import MotionComp from "../../sharedComponents/MotionComp";
import CircleIcon from '@mui/icons-material/Circle';
import StoreIcon from '@mui/icons-material/Store';
import PanoramaFishEyeIcon from '@mui/icons-material/PanoramaFishEye';
import Page from "../../components/TrackOrder/Page";
import { useEffect } from "react";
import CustomerDetailsEdit from "../../sharedComponents/CustomerDetailsEdit"
import CropSquareIcon from '@mui/icons-material/CropSquare';
import SquareIcon from '@mui/icons-material/Square';
import ContentPasteIcon from '@mui/icons-material/ContentPaste';
import BackButton from '../../sharedComponents/BackButton';
import { useSetter } from "../../hooks/setter";
import { customerviewAPI } from "../../constant/url";
import { toast, ToastContainer } from "react-toastify";
import { useParams } from "react-router-dom";
import { useNavigate } from "react-router-dom";
const ViewCustomer = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [userDetails, getUserDetails] = useState(null);
  const [defaultAddress, getDefaultAddress] = useState(null);
  const [orderDetails, getOrderDetails] = useState(null);
  const [orderItems, getOrderItems] = useState(null);

  const { callSetter } = useSetter()
  useEffect(() => {
    userDetailsInfo();
  }, []);
  const userDetailsInfo = async () => {
    const url = `${customerviewAPI}/${id}`;
    const response = await callSetter({ url });
    if (response.status) {
      getUserDetails(response?.data?.user);
      getDefaultAddress(response?.data?.address);
      getOrderDetails(response?.data?.lastOrder);
      getOrderItems(response?.data?.lastOrder?.order_details);
      //   setHeading(response?.data?.heading);
      //   setSubHeading(response?.data?.sub_heading);
      //   const formattedList = (response?.data?.hotLists || []).map((hotList) => {
      //     const selectedProducts = (hotList?.hotListProducts || []).map((product) => ({
      //       id: product?.id ?? '',
      //       name: product?.title ?? '',
      //       image: product?.file ?? '',
      //       price: product?.price ?? '',
      //     }));

      //     return {
      //       appliesTo: hotList?.id ?? '',
      //       selectedCategories: [hotList?.id ?? ''],
      //       selectedProducts,
      //     };
      //   });
      //   setAppliesToList(formattedList);
      //   setButtonUrl(response?.data?.button_url);
      //   setButtonText(response?.data?.button_text);
      //   setButtonStyle(response?.data?.button_style)

    }
  }
  return (
    <div className="w-full py-6 px-6 flex flex-col">
      <div className="w-full flex md:flex-row flex-col justify-between md:items-center mb-6 mt-2 gap-2">
        <MotionComp
          direction={"left"}
        >
          <div className="flex flex-row justify-end align-middle items-center gap-2">
            <BackButton />
            <h1 className="text-textPri font-bold text-[18px]">           Customer Details
            </h1>
          </div>
        </MotionComp>
      </div>
      <div className="customer-name">
        <h6 className="text-gray-700  font-bold text-[20px]">
          {userDetails?.first_name} {userDetails?.last_name}
        </h6>
        <p className="text-grey400 text-[12px] " >Created On {
          new Date(userDetails?.created_at).toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
          })
        }</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        <div className="flex flex-col md:col-span-8 col-span-12 gap-5 mt-5">
          {/* <CustomerViewHeader /> */}

          <div className="bg-primary rounded-xl py-5 px-5 gap-4">
            <h6 className="block mb-2 text-grey600 text-[14px] font-semibold">Last order placed</h6>
            {orderDetails ?
              <div className="border rounded-xl py-5 px-5">
                <div className="flex justify-between border-gray-300">
                  <div className="bg-primary rounded-xl mb-4 align-middle items-center flex gap-2">
                    <h1 className="text-[#005BD3] font-normal text-[16px]">#{orderDetails ? orderDetails?.order_no : '000000'}</h1>
                    <h1 className="bg-gray-200 text-[14px] px-2 py-[2px] rounded-xl"><CircleIcon sx={{ fontSize: "10px" }} />   {orderDetails?.payment_mode} </h1>
                    <h1 className="bg-[#FFEB78] text-[14px] px-2 py-[2px] rounded-xl"><PanoramaFishEyeIcon sx={{ fontSize: "10px" }} />{orderDetails?.payment_status}</h1>
                  </div>
                  <div className="amount">
                    <h1 className="block mb-0 text-grey600 text-[14px] font-semibold">
                      ₹{orderDetails?.total_amount}</h1>
                  </div>
                </div>
                <div className="para-deatils">
                  <p>Created On {
                    new Date(orderDetails?.created_at).toLocaleString('en-US', {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                      hour: 'numeric',
                      minute: '2-digit',
                      hour12: true,
                    })

                  } from <StoreIcon />{orderDetails?.source}</p>
                </div>
                <div>

                  {orderItems ? orderItems.map((item, index) => (
                    <div
                      key={item.id}
                      className={`main-div border-b flex justify-between ${index === 0 ? "border-t" : ""
                        } mt-4`}
                    >
                      <div className="customer-order-section py-4 flex gap-2">
                        <div className="product-image w-10">
                          <img
                            src={item.products?.Thumbnail?.file}
                            alt="product-image"
                            className="w-full h-auto"
                          />
                        </div>
                        <div className="details">
                          <p>{item.products?.title}</p>
                          <p className="text-[14px] rounded-xl text-gray-500">Transparent</p>
                        </div>
                      </div>
                      <div className="flex gap-4 py-4">
                        <p>x{item.total_qtn}</p>
                        <p>₹{parseFloat(item.unit_price).toFixed(2)}</p>
                      </div>
                    </div>
                  )) : <p>No Orders Placed</p>}
                </div>

              </div> : <p className="text-center">No Orders Placed</p>}
            <div className="flex gap-2 mt-4 justify-between">
              <div className="track-order">
                {/* {orderDetails ? <button className="gray-button">Track Order</button> : ''} */}

              </div>
              <div className="flex gap-2">
                {orderDetails ? <button className="White-button" onClick={() => navigate(`/orders?user=${id}`)}>View all order</button> : ''}
                <button className="black-button" onClick={() => navigate('/create-orders')}>Create order</button>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col mt-5 md:col-span-4 col-span-12 gap-5">
          <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-2">
            {/* <div className="">
              <CustomerDetailsEdit userDetails={userDetails} />
            </div> */}

            {/* <p className="mb-2">Has a legacy account</p> */}
            <h6 className="block mb-0 mt-4 text-grey600 text-[14px] font-semibold">Contact information</h6>
            <div className="flex justify-between">
              <p className="text-[#005BD3] hover:underline cursor-pointer">{userDetails?.email}</p>
              <p>{userDetails?.first_name} {userDetails?.last_name}</p>
              <p>{userDetails?.mobile_number}</p>
              {/* <ContentPasteIcon sx={{ fontSize: "18px" }} /> */}
            </div>
            {/* <p>Will receive notifications in English</p> */}
            <h6 className="block mb-0 mt-4 text-grey600 text-[14px] font-semibold">Default address</h6>
            <p>{defaultAddress?.first_name} {defaultAddress?.last_name}</p>
            {defaultAddress ? (<p>{defaultAddress?.address} {defaultAddress?.aportment} {defaultAddress?.city} </p>) : ''}
            <p> {defaultAddress?.state}  ({defaultAddress?.pincode})</p>
            <p>{defaultAddress?.defaultAddress?.country}</p>
            <p>{userDetails?.mobile_number}</p>
            {/* <h6 className="block mb-0 mt-4 text-grey600 text-[14px] font-semibold">Marketing
              <div className="flex gap-2 align-middle items-center">
                {userDetails?.received_email ? <SquareIcon sx={{ fontSize: "8px" }} /> : <CropSquareIcon sx={{ fontSize: "10px" }} />}
                <p className="cursor-pointer">Email subscribed</p>
              </div>
              <div className="flex gap-2 align-middle items-center">
                {userDetails?.received_sms ? <SquareIcon sx={{ fontSize: "8px" }} /> : <CropSquareIcon sx={{ fontSize: "10px" }} />}
                <p className="cursor-pointer">SMS not subscribed</p>
              </div>
            </h6> */}
          </div>


        </div>
      </div>
      {/* <div className="w-full grid gap-5 mt-5">
        <Page />
      </div> */}
    </div>
  );
};

export default ViewCustomer;