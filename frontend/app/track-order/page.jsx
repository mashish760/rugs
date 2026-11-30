"use client"
import React, { useEffect, useState } from 'react'
// import bagsdummy from "@/public/assets/Images/bagsdummy.png"
import Image from 'next/image'
import Timeline from './TimelineOrder';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter, useSearchParams } from 'next/navigation';
// import { deviceID } from '../../src/redux_prog/slices/userSlice';
import { setloading } from '../../src/redux_prog/slices/loaderSlice';

import { capitalizeFirstLetter, format_amount } from '../../src/utilities';
import empty_cart from "../../public/assets/images/delivery-cancelled.png";
import { useAxios, usePostAxios } from '../../src/apis';
// import { useNavigate } from 'react-router-dom';

const TrackOrder = () => {
    const navigate = useRouter();
    const searchParams = useSearchParams();
    const loading = useSelector(state => state?.loader_data?.loading);
    const order_id = searchParams.get("order_id");
    const redux_State = useSelector((state) => state?.user_details?.user_detail);
    const [tracking_details, settracking_details] = useState({});
    const [return_tracking_details, setreturn_tracking_details] = useState({});

    const [order_details, setorder_details] = useState({});
    const dispatch = useDispatch();
    const post_Axios = usePostAxios();
    const get_axios = useAxios({ return_obj: true });

    const get_order_details = () => {
        dispatch(setloading(true));
        get_axios.refetch('api/v1/order/view/' + order_id).then((res) => {
            setorder_details(res.data?.order);
            if (res.data?.order?.return?.request_status) {
                get_track_order_api({ id: res.data?.order?.return?.id, type: "Return" }, redux_State?.token).then((res) => {
                    setreturn_tracking_details(res.data?.data?.tracking_data || {});
                }).catch((err) => {
                    console.warn(err);
                })
            }
            dispatch(setloading(false));
        }).catch((err) => {
            dispatch(setloading(false));
            console.warn(err);
        })
    };

    const get_tracking_details = () => {
        post_Axios.postData({ url: 'api/v1/order/track-delivery-manual', body: { id: order_id, type: "Order" }, no_error: true }).then((res) => {
            settracking_details(res.data?.data?.data?.tracking_data || {});
        }).catch((err) => {
            console.warn(err);
        })
    };

    useEffect(() => {
        get_order_details();
        get_tracking_details();
    }, []);

    const get_order_status = (status, createdAt) => {

        const orderPlaced = {
            "sr-status-label": "Order Placed",
            location: "",
            date: createdAt,
            completed: true,
        };

        const processing = {
            "sr-status-label": "Processing",
            location: "",
            date: createdAt,
            completed: true,
        };

        const cancelled = {
            "sr-status-label": "Cancelled",
            location: "",
            date: createdAt,
            completed: true,
        };

        const failed = {
            "sr-status-label": "Failed",
            location: "",
            date: createdAt,
            completed: true,
        };

        if (status == "pending") {
            return [orderPlaced];
        }
        else if (status == "cancelled") {
            return [orderPlaced, processing, cancelled];
        }
        else if (status == "failed") {
            return [failed];
        }
        else {
            return [orderPlaced, processing];
        };
    };

    const prop_track_data = {
        ...tracking_details,
        shipment_track_activities: (return_tracking_details?.shipment_track_activities?.length > 0) ? [...tracking_details?.shipment_track_activities, ...return_tracking_details?.shipment_track_activities?.map((el) => {
            return {
                ...el,
                'sr-status-label': 'RETURN - ' + el['sr-status-label']
            }
        })] : tracking_details?.shipment_track_activities
    }

    return (
        <div className='w-full bg-[#EFECE7]'>
            {
                (loading) ?
                    <div className="w-full h-[80vh] flex items-center justify-center flex-col">

                    </div>
                    :
                    order_details?.id ?
                        <div className='w-full flex justify-between pb-5 flex-wrap md:px-[40px]'>
                            <div

                                className='w-[100%] md:w-[48%] p-4 '>
                                {
                                    ((order_details?.order_status != "cancelled") && (order_details?.order_status != "returned") && (order_details?.order_status != "delivered") && (order_details?.order_status != "failed")) ?
                                        <div>
                                            <p>Arriving in</p>
                                            <b>7 to 8 days</b>
                                        </div>
                                        :
                                        <div>
                                            <b>
                                                {capitalizeFirstLetter(order_details?.return?.request_status ? "Return " + order_details?.return?.request_status : order_details.order_status)}
                                            </b>
                                            <p>{(order_details?.order_status == "delivered") ? tracking_details?.shipment_track_activities?.filter((el) => {
                                                return el['sr-status-label'] == 'DELIVERED'
                                            })[0]?.date?.slice(0, 10) : (order_details?.order_status == "cancelled") ? order_details?.cancellation_date_time?.slice(0, 10) : (order_details?.return?.request_status == "Requested") ? order_details?.return?.request_date_time?.slice(0, 10) : (order_details?.return?.request_status == "Confirmed") ? order_details?.return?.return_date_time?.slice(0, 10) : order_details?.created_at?.slice(0, 10)}</p>
                                        </div>
                                }

                                <div
                                    style={{
                                        boxShadow: 'rgba(0, 0, 0, 0.24) 0px 3px 8px'
                                    }}
                                    className='w-full rounded bg-white mt-3 p-3'>
                                    <div className='border-b pb-2'>
                                        <span className='text-lg font-bold'>Order Detail</span>
                                        &nbsp;
                                        <span className='text-xs'>Placed on: {order_details?.created_at?.slice(0, 10)}</span>
                                    </div>
                                    <div className='w-full py-2 border-b h-[50vh] overflow-y-auto'>
                                        {
                                            order_details?.order_details?.length > 0 &&
                                            order_details?.order_details?.map((el, index) => {
                                                return (
                                                    <div key={index} className='flex justify-between items-center flex-wrap mb-2'>
                                                        <div className='flex items-center gap-3'>
                                                            <Image
                                                                src={el?.product?.thumbnail?.url} alt="bags image"
                                                                className="w-16 h-16 object-contain rounded"
                                                                width={50} height={50} />
                                                            <div className='text-[11px] uppercase font-medium'>
                                                                <span >
                                                                    {el?.product?.title}
                                                                </span>
                                                                <br />
                                                                <span >
                                                                    Qty: {el?.total_qtn}
                                                                </span>
                                                                <br />
                                                                <span >
                                                                    {format_amount(el?.product.price)} INR
                                                                </span>
                                                            </div>
                                                        </div>
                                                        {/* <div className='text-sm font-medium'>
                                                {format_amount(el?.product.price)} INR

                                            </div> */}
                                                    </div>
                                                )
                                            })
                                        }

                                    </div>
                                    <div className='border-b flex justify-between items-center flex-wrap text-sm font-medium py-2'>
                                        <div>
                                            OrderId
                                        </div>
                                        <div>
                                            {order_details?.order_no}
                                        </div>
                                    </div>
                                    <div className='flex justify-between items-center flex-wrap text-lg font-medium pt-2'>
                                        <div>
                                            Subtotal
                                        </div>
                                        <div>
                                            {format_amount(order_details?.total_amount)} INR
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div
                                className='w-[100%] md:w-[48%] p-4'>
                                <div>
                                    <p>Delivered by:</p>
                                    <b>{(tracking_details?.shipment_track?.length > 0) ? tracking_details?.shipment_track[0]?.courier_name : "N/A"}</b>
                                </div>
                                <div style={{
                                    boxShadow: 'rgba(0, 0, 0, 0.24) 0px 3px 8px'
                                }} className='w-full rounded bg-white  p-3 mt-3'>
                                    <div className='border-b pb-2'>
                                        <span className='text-lg font-bold'>Order Tracking</span>
                                        &nbsp;
                                        <div className='flex'>
                                            <span className='text-xs'>Current Status:
                                                <span className='text-sm font-bold'>
                                                    {/* {capitalizeFirstLetter(order_details?.order_status)} */}
                                                    {capitalizeFirstLetter(order_details?.return?.request_status ? "Return " + order_details?.return?.request_status : order_details.order_status)}
                                                </span></span>
                                        </div>
                                    </div>
                                    <div className='w-full pt-2'>
                                        <Timeline return_flag={Object.keys(return_tracking_details)?.length > 0} order_status={get_order_status(order_details?.order_status, order_details?.created_at)} tracking_details={prop_track_data} />
                                    </div>
                                </div>
                            </div>
                        </div>
                        :
                        <div className="w-full h-[80vh] flex items-center justify-center flex-col gap-4">
                            <Image alt="empty cart" src={empty_cart}
                                className="h-[100px] w-[100px]"
                            />
                            <b>Order not found!</b>
                            <button
                                onClick={() => {
                                    navigate.replace("/");
                                }}
                                className="border-[#383434] hover:border-[#c9c9c9] uppercase border-[1px] bg-transparent text-[#383434] leading-[100%] tracking-[1px] font-avenir text-[12px] md:px-44 px-10 py-[18px] md:py-[14px] rounded-sm"
                            >
                                {`Back to dashboard`}
                            </button>
                        </div>
            }

        </div>
    )
}

export default TrackOrder