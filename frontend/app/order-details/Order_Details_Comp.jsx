"use client";
// import MotionComp from "@/src/sharedComponents/motion";
// import bagsdummy from "@/public/assets/Images/bagsdummy.png"
import LocalAtmOutlinedIcon from '@mui/icons-material/LocalAtmOutlined';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import Image from 'next/image';
import { useRouter, useSearchParams } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
// import { get_download_inv_url_api, get_order_details_api } from "../ ../src/apis/apis";
import { useEffect, useState } from "react";
import { setloading } from "../../src/redux_prog/slices/loaderSlice";
import { capitalizeFirstLetter, format_amount, order_status_color } from "../../src/utilities";
import Reason_Modal from "./Reason_Modal";
import WriteReview from "./WriteReview";
import empty_cart from "../../public/assets/images/delivery-cancelled.png";
import { useAxios, usePostAxios } from '../../src/apis';

const Order_Details_Comp = ({ confirmation }) => {
    // const navigate = useRouter();
    const loading = useSelector(state => state?.loader_data?.loading);
    const router = useRouter();
    const searchParams = useSearchParams();
    const order_id = searchParams.get("id");
    const redux_State = useSelector((state) => state?.user_details?.user_detail);
    const [order_details, setorder_details] = useState({});
    const dispatch = useDispatch();
    const [review_modal, setreview_modal] = useState(false);
    const [reason_dialog, setreason_dialog] = useState(false);
    const get_axios = useAxios({ return_obj: true });
    const post_axios = usePostAxios();

    const get_order_details = () => {
        dispatch(setloading(true));
        get_axios.refetch("api/v1/order/view/" + order_id).then((res) => {
            setorder_details(res?.data?.order);
            dispatch(setloading(false));
        }).catch((err) => {
            dispatch(setloading(false));
            console.warn(err);
        })
    };

    useEffect(get_order_details, []);

    const download_invoice = () => {
        dispatch(setloading(true));
        post_axios.postData({ url: 'api/v1/order/invoice', body: { id: order_details?.id } }).then((res) => {
            window.open(res.data.data?.invoiceUrl);
            dispatch(setloading(false));
        }).catch((err) => {
            console.warn(err);
            dispatch(setloading(false));
        })
    };

    return (
        <div className="w-full mb-4 py-6 px-6 flex flex-col">
            {
                (loading) ?
                    <div className="w-full h-[80vh] flex items-center justify-center flex-col">

                    </div>
                    :
                    order_details?.id ?
                        <>
                            <div className="w-full flex md:flex-row flex-col justify-between md:items-center mb-6 mt-2 ">
                                <div direction={"left"} className="w-full font-avenir text-[#231F20] px-2  text-textPri font-bold text-[24px]">
                                    <div className="w-full flex items-center justify-between flex-wrap gap-3">
                                        {
                                            confirmation &&
                                            <b style={{ fontSize: "40px", fontWeight: 700 }} className="text-[green] uppercase">
                                                Order placed successfully!
                                            </b>
                                        }
                                        <div> Order #{order_details?.order_no}</div>

                                        {
                                            (!confirmation) &&
                                            <div className="flex items-center gap-3 flex-wrap">
                                                {
                                                    (order_details?.return?.request_status || (order_details?.order_status == "cancelled")) &&
                                                    <button
                                                        onClick={() => {
                                                            router.replace("/track-order?order_id=" + order_details?.id);
                                                        }}
                                                        className="cursor-pointer uppercase bg-white text-[#ec4429] border border-[#ec4429] text-[10px] rounded p-2">
                                                        Track Order
                                                    </button>
                                                }
                                                {
                                                    ((order_details?.order_status == "delivered") && !(order_details?.return?.request_status)) &&
                                                    <>
                                                        <button
                                                            onClick={() => {
                                                                router.replace("/track-order?order_id=" + order_details?.id);
                                                            }}
                                                            className="cursor-pointer uppercase bg-white text-[#ec4429] border border-[#ec4429] text-[10px] rounded p-2">
                                                            Track Order
                                                        </button>
                                                        <button
                                                            onClick={() => {
                                                                setreview_modal(true);
                                                            }}
                                                            className="cursor-pointer uppercase bg-white text-[#ec4429] border border-[#ec4429] text-[10px] rounded p-2">
                                                            Write Review
                                                        </button>
                                                        {
                                                            (order_details?.isReturnAllowed?.isValid) ?
                                                                <button
                                                                    onClick={() => {
                                                                        setreason_dialog(true);
                                                                    }}
                                                                    className="cursor-pointer uppercase bg-white text-[#ec4429] border border-[#ec4429] text-[10px] rounded p-2">
                                                                    {'Return'}
                                                                </button>
                                                                :
                                                                <></>
                                                        }
                                                    </>
                                                }
                                                {
                                                    (
                                                        !(order_details?.return?.request_status || (order_details?.order_status == "cancelled"))
                                                        &&
                                                        (order_details?.order_status != "delivered")
                                                        &&
                                                        (order_details?.order_status != "failed")
                                                    ) &&
                                                    <>
                                                        <button
                                                            onClick={() => {
                                                                router.replace("/track-order?order_id=" + order_details?.id);
                                                            }}
                                                            className="cursor-pointer uppercase bg-white text-[#ec4429] border border-[#ec4429] text-[10px] rounded p-2">
                                                            Track Order
                                                        </button>
                                                        {
                                                            ((order_details?.order_status == "pending") || (order_details?.order_status == "processing")) &&
                                                            <button
                                                                onClick={() => {
                                                                    setreason_dialog(true);
                                                                }}
                                                                className="cursor-pointer uppercase bg-white text-[#ec4429] border border-[#ec4429] text-[10px] rounded p-2">
                                                                {'Cancel'}
                                                            </button>
                                                        }

                                                    </>
                                                }

                                                {
                                                    (order_details?.order_status != "failed") &&
                                                    <button
                                                        onClick={download_invoice}
                                                        className="cursor-pointer uppercase bg-white text-[#ec4429] border border-[#ec4429] text-[10px] rounded p-2">
                                                        Download Invoice
                                                    </button>
                                                }

                                            </div>
                                        }

                                    </div>

                                </div>

                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                                <div className="flex flex-col md:col-span-8 col-span-12 gap-5">

                                    <div className="bg-[#f7f7f7] rounded-xl py-5 px-5 flex flex-col">
                                        <h6
                                            style={{
                                                color: order_status_color(order_details?.order_status)
                                            }}
                                            className="font-avenir  text-start  flex items-center font-bold  md:text-[16px]  text-[#231F20]  text-[14px]"><LocationOnOutlinedIcon />
                                            {capitalizeFirstLetter(order_details?.return?.request_status ? "Return " + order_details?.return?.request_status : order_details.order_status)}
                                        </h6>
                                        {
                                            ((order_details?.order_status == "delivered") && !(order_details?.return?.request_status)) ?
                                                <p className="text-left font-avenir text-grey600 text-[15px] mt-2 mb-2 mx-3 px-3 font-semibold border-l-2 border-black border-dashed tracking-[1px]">
                                                    Return window {((order_details?.isReturnAllowed?.isValid)) ? 'closes' : 'closed'} on {order_details?.isReturnAllowed?.returnDeadline?.split("T")[0]}
                                                </p>
                                                :
                                                <></>
                                        }

                                        {
                                            ((order_details?.order_status != "cancelled") && (order_details?.order_status != "returned") && (order_details?.order_status != "delivered") && (order_details?.order_status != "failed")) &&
                                            <p className="text-left font-avenir text-grey600 text-[15px] mt-2 mb-2 mx-3 px-3 font-semibold border-l-2 border-black border-dashed tracking-[1px]">Expected delivery - within 7 to 8 days</p>
                                        }
                                        {
                                            (!confirmation) && ((order_details?.order_status != "cancelled") && (order_details?.order_status != "returned") && (order_details?.order_status != "delivered") && (order_details?.order_status != "failed")) &&
                                            <div className="justify-end flex-col lg:flex-row gap-4 w-full">
                                                <p className="text-left font-avenir font-[600] text-[#2b2b2b]  text-[16px] px-3 mt-4 mb-4 tracking-[1px]">Haven't received your delivery? <a href="mailto:dbramate@example.com" className="text-[#ec4429] cursor-pointer hover:underline">Let us Know</a> </p>
                                            </div>
                                        }


                                    </div>

                                    <div className="bg-[#f7f7f7] rounded-xl py-5 px-5 flex flex-col">
                                        <h6 className="uppercase text-left font-avenir font-bold md:text-[16px] text-[#231F20] text-[14px]">
                                            Order Details
                                        </h6>

                                        <div className="flex flex-col md:flex-row justify-between border-gray-300 rounded-lg gap-4 md:gap-6 mt-4">

                                            <div className="w-full">
                                                <h4 className="mt-1 md:mt-4 mb-1 text-left font-avenir font-bold text-[#838383] text-[14px] uppercase">Contact Information</h4>
                                                <h4 className="text-left  font-avenir font-[600] text-[#2b2b2b] text-[13px] tracking-[1px]">{order_details?.user?.first_name + " " + order_details?.user?.last_name}</h4>
                                                <h4 className=" mb-4 text-left  font-avenir font-[600] text-[#2b2b2b] text-[13px] tracking-[1px]">{order_details?.user?.email}</h4>


                                                <h4 className="mt-4 mb-1 text-left font-avenir font-bold text-[14px] text-[#838383] uppercase">Shipping Address</h4>
                                                <p className="text-left   font-avenir font-[600] text-[#2b2b2b] text-[13px] tracking-[1px]">{order_details?.ship_to?.first_name + " " + order_details?.ship_to?.last_name}</p>
                                                <p className="text-left   font-avenir font-[600] text-[#2b2b2b] text-[13px] tracking-[1px]">{order_details?.ship_to?.aportment}</p>
                                                <p className="text-left   font-avenir font-[600] text-[#2b2b2b] text-[13px] tracking-[1px]">{order_details?.ship_to?.address}</p>
                                                <p className="text-left   font-avenir font-[600] text-[#2b2b2b] text-[13px] tracking-[1px]">{order_details?.ship_to?.pincode}</p>
                                                <p className="text-left   font-avenir font-[600] text-[#2b2b2b] text-[13px] tracking-[1px]">{order_details?.ship_to?.city + " " + order_details?.ship_to?.state}</p>

                                                <h4 className="mt-4 mb-1 text-left font-avenir font-bold text-[14px] text-[#838383] uppercase">Payment Method</h4>
                                                <p className="text-left  font-avenir font-[600] text-[#2b2b2b] text-[13px] tracking-[1px]">{order_details?.payment_mode?.toLowerCase() == "cod" ? "COD (Cash On Delivery)" : capitalizeFirstLetter(order_details?.payment_mode)}</p>
                                            </div>

                                            <div className="w-full">
                                                <h4 className="md:mt-4 mb-1 text-left font-avenir font-bold text-[14px] text-[#838383] uppercase">Payments</h4>
                                                <h4 className="mb-4 text-left flex gap-1 items-center  font-avenir font-[600] text-[#2b2b2b] text-[13px]">{format_amount(order_details?.total_amount)} INR</h4>

                                                <h4 className="mt-4 mb-1 text-left font-avenir font-bold text-[14px] text-[#838383] uppercase">Billing Address</h4>
                                                <p className="text-left   font-avenir font-[600] text-[#2b2b2b] text-[13px] tracking-[1px]">{order_details?.bill_to?.first_name + " " + order_details?.bill_to?.last_name}</p>
                                                <p className="text-left   font-avenir font-[600] text-[#2b2b2b] text-[13px] tracking-[1px]">{order_details?.bill_to?.aportment}</p>
                                                <p className="text-left   font-avenir font-[600] text-[#2b2b2b] text-[13px] tracking-[1px]">{order_details?.bill_to?.address}</p>
                                                <p className="text-left   font-avenir font-[600] text-[#2b2b2b] text-[13px] tracking-[1px]">{order_details?.bill_to?.pincode}</p>
                                                <p className="text-left   font-avenir font-[600] text-[#2b2b2b] text-[13px] tracking-[1px]">{order_details?.bill_to?.city + " " + order_details?.bill_to?.state}</p>

                                            </div>

                                        </div>
                                        {
                                            confirmation &&
                                            <p className="text-left mt-2 opacity-[0.7] font-avenir font-[600] text-[#2b2b2b] text-[13px] tracking-[1px]"> To receive updates about your order, please make sure your email address and mobile number in your profile are correct and up to date.</p>
                                        }
                                    </div>


                                </div>





                                <div className="flex flex-col md:col-span-4 col-span-12 gap-5">


                                    <div className="bg-[#f7f7f7] rounded-xl py-5 px-5 flex flex-col gap-4">
                                        {
                                            (order_details?.order_details?.length > 0) &&
                                            order_details?.order_details?.map((el, index) => {
                                                return (
                                                    <div key={index} className="notes flex items-center flex-wrap align-middle mb-2 justify-between">
                                                        <div className="mb-2 flex gap-2  items-center relative align-middle">
                                                            <div className='relative'>
                                                                <Image
                                                                    src={el?.product?.thumbnail?.url}
                                                                    alt="Product"
                                                                    className="w-[80px] h-[80px] object-contain rounded"
                                                                    width={640}
                                                                    height={640}
                                                                />
                                                                <span className=" absolute -top-[5px] right-[-5px] rounded-xl p-1 text-[10px] text-white w-[22px]  flex justify-center items-center bg-[#ec4429]">{el?.total_qtn}</span>
                                                            </div>
                                                            <div className="name  flex flex-wrap gap-[2px] md:gap-[8px]">
                                                                <p className=" w-[200px] tracking-[1px] text-[11px] font-avenir  text-left uppercase">{el?.product?.title}</p>

                                                                <p className="text-[12px] font-avenir font-[600] text-[#2b2b2b]  mb-2 text-left">{format_amount(el?.total_amount)} INR</p>
                                                            </div>


                                                        </div>

                                                    </div>
                                                )
                                            })
                                        }


                                        <div className="flex justify-between">
                                            <div className="mb-2">
                                                <p className="text-[12px] font-avenir   font-[600] text-[#2b2b2b] mb-2 text-left ">Subtotal</p>
                                                {
                                                    (order_details?.coupon_discount > 0) ?
                                                        <p className="text-[12px]  font-avenir font-[600] text-[#2b2b2b]  mb-2  text-left ">Coupon Discount</p>
                                                        :
                                                        ''}

                                                <p className="text-[12px]  font-avenir font-[600] text-[#2b2b2b]  mb-2  text-left ">Tax</p>
                                                <p className="text-[12px]  font-avenir font-[600] text-[#2b2b2b]  mb-2  text-left ">Shipping</p>

                                                <p className="text-[14px] font-avenir font-bold text-[#2b2b2b] mt-8 mb-2 text-left ">Total
                                                    {/* <span className="text-xs">(Taxes inclusive)</span> */}
                                                </p>
                                                {
                                                    (order_details?.wallet_deduction?.amount > 0) ?
                                                        <p className="text-[12px]  font-avenir font-[600] text-[#2b2b2b] text-left ">
                                                            Wallet/Loyalty Point
                                                        </p>
                                                        :
                                                        <></>
                                                }
                                                {
                                                    ((order_details?.total_amount - order_details?.wallet_deduction?.amount) > 0) ?
                                                        <p className="text-[12px]  font-avenir font-[600] text-[#2b2b2b]  text-left ">
                                                            {order_details?.payment_mode?.split("+")[1]}
                                                        </p>
                                                        :
                                                        <></>
                                                }
                                            </div>

                                            <div className="mb-2">
                                                <p className="text-[12px] font-avenir font-[600] text-[#2b2b2b]  mb-2 text-right">{format_amount(order_details?.sub_total_amount) + " INR"}</p>
                                                {
                                                    (order_details?.coupon_discount > 0) ?
                                                        <p className="text-[12px]  font-avenir font-[600] text-[#2b2b2b] mb-2  text-right">{" - " + format_amount(order_details?.coupon_discount) + " INR"}</p>
                                                        :
                                                        ''}
                                                <p className="text-[12px]  font-avenir font-[600] text-[#2b2b2b] mb-2  text-right">{format_amount(order_details?.tax) + " INR"}</p>
                                                <p className="text-[12px]  font-avenir font-[600] text-[#2b2b2b] mb-2  text-right">{format_amount(order_details?.shipping_charges) + " INR"}</p>

                                                <p className="text-[14px]  font-avenir font-bold text-[#2b2b2b] mt-8 mb-2 text-right">{format_amount(order_details?.total_amount) + " INR"}</p>
                                                {
                                                    (order_details?.wallet_deduction?.amount > 0) ?
                                                        <p className="text-[12px]  font-avenir font-[600] text-[#2b2b2b]  text-right">{format_amount(order_details?.wallet_deduction?.amount) + " INR"}</p>
                                                        :
                                                        <></>
                                                }
                                                {
                                                    ((order_details?.total_amount - order_details?.wallet_deduction?.amount) > 0) ?
                                                        <p className="text-[12px]  font-avenir font-[600] text-[#2b2b2b]  text-right">{format_amount(order_details?.total_amount - order_details?.wallet_deduction?.amount) + " INR"}</p>

                                                        :
                                                        <></>
                                                }
                                            </div>
                                        </div>
                                    </div>



                                </div>
                            </div>
                        </>
                        :
                        <div className="w-full h-[80vh] flex items-center justify-center flex-col gap-4">
                            <Image alt="empty cart" src={empty_cart}
                                className="h-[100px] w-[100px]"
                            />
                            <b>Order not found!</b>
                            <button
                                onClick={() => {
                                    router.replace("/profile");
                                }}
                                className=" border-[#383434] hover:border-[#c9c9c9] uppercase border-[1px] bg-transparent text-[#383434] leading-[100%] tracking-[1px] font-avenir text-[12px] md:px-44 px-10 py-[18px] md:py-[14px] rounded-sm"
                            >
                                {`Back to dashboard`}
                            </button>
                        </div>
            }


            <WriteReview func={get_order_details} modal_open={review_modal} setmodal_open={setreview_modal} order_details={order_details?.order_details} order_id={order_details?.id} />
            <Reason_Modal func={get_order_details} modal_open={reason_dialog} setmodal_open={setreason_dialog} order_id={order_details?.id} return_flag={order_details?.order_status == "delivered"} selected_payment={order_details?.payment_mode} />
        </div>
    );
};

export default Order_Details_Comp;
