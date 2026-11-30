
import { useAxios, usePostAxios } from '../../src/apis';
import DialogBox from '../../src/utilities/DialogBox';
import InputBox from '../../src/utilities/InputBox';
import Image from 'next/image';
import React, { useEffect, useState } from 'react'
import { useSelector } from 'react-redux';
// import { Rating } from 'react-simple-star-rating'
import Select from 'react-tailwindcss-select';
import { toast } from 'react-toastify';

const Reason_Modal = ({ modal_open, setmodal_open, return_flag, order_id, func, selected_payment }) => {
    const redux_State = useSelector((state) => state?.user_details?.user_detail);
    const [reason, setreason] = useState({});
    const [other_reason, setother_reason] = useState('');
    const [refundType, setrefundType] = useState({ label: 'Wallet', value: "Wallet" });
    const [review_images, setreview_images] = useState([]);
    const get_axios = useAxios({ return_obj: true });
    const post_axios = usePostAxios();
    const [refund_type_options, setrefund_type_options] = useState([]);

    const get_refund_type_options = () => {
        get_axios.refetch('api/v1/allowed-refund-source-list').then((res) => {
            console.warn(res?.data);
            if ((res?.data?.refund_to_original_source == 1) && (res?.data?.refund_to_wallet == 1)) {
                setrefund_type_options([
                    { label: 'Wallet', value: "Wallet" },
                    { value: "Original Source", label: "Original Source" }
                ]);
            }
            else if (res?.data?.refund_to_original_source == 1) {
                setrefundType({ value: "Original Source", label: "Original Source" })
                setrefund_type_options([
                    { value: "Original Source", label: "Original Source" }
                ]);
            }
            else {
                setrefund_type_options([
                    { label: 'Wallet', value: "Wallet" }
                ])
            }

            // setrefund_type_options(((res?.data?.refund_to_original_source == 1) && (res?.data?.refund_to_wallet == 1)) ? [
            //     { label: 'Wallet', value: "Wallet" },
            //     { value: "Original Source", label: "Original Source" }
            // ] : (res?.data?.refund_to_original_source == 1) ? [{ value: "Original Source", label: "Original Source" }] : [{ label: 'Wallet', value: "Wallet" }])
            
        }).catch((Err) => {
            console.warn(Err);
        })
    };

    const cancel_order = () => {
        post_axios.postData({
            url: "api/v1/order/cancel-order", body: {
                id: order_id,                     // order ID
                cancellationReason: reason?.value,
                otherCancellationReason: other_reason || undefined,
                refundType: refundType?.value
            }
        }).then((res) => {
            if (res.data.status) {
                toast.success('Order cancelled successfully!');
                if (func) {
                    func();
                }
                setmodal_open(false);
            }
            else {
                toast.error(res?.data?.msg);
            }
        }).catch((Err) => {
            console.warn(Err);
            toast.error(Err.response?.data?.msg);
        })
    };

    const return_order = () => {
        const data = {
            orderId: order_id,                     // order ID
            reason: reason?.value,
            remark: other_reason || undefined,
            refundType: refundType?.value,
            file: review_images,
            source: "Web"
        };
        const form_data = new FormData();

        const keys = Object.keys(data);
        for (let index = 0; index < keys.length; index++) {
            const element = keys[index];
            form_data.append(element, data[element])
        }

        post_axios.postData({
            url: "api/v1/order/return-order",
            body: form_data,
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        }).then((res) => {
            if (res.data.status) {
                if (func) {
                    func();
                }
                toast.success('Return request sent successfully!');
                setmodal_open(false);
            }
            else {
                toast.error(res?.data?.msg);
            }
        }).catch((Err) => {
            console.warn(Err);
            toast.error(Err.response?.data?.msg);
        })
    };

    useEffect(() => {
        get_refund_type_options();
    }, []);


    return (
        <DialogBox zIndex={3003}
            handleClose={() => setmodal_open(false)}
            open={modal_open} setOpen={setmodal_open}
            label={return_flag ? 'Return Order' : 'Cancel Order'}

        >
            <div className='w-full md:w-[400px] p-5 min-w-[250px] flex flex-col gap-[20px]'>
                <div className='w-full'>
                    <div className='w-full uppercase text-[13px] text-gray-400 mb-2'>Reason</div>
                    <Select
                        value={reason}
                        searchInputPlaceholder='Reason'
                        // isSearchable
                        onChange={(e) => {
                            setreason(e);
                        }}
                        // isMultiple={true}
                        options={return_flag ?
                            [
                                { label: "Product is not as described", value: "Product is not as described" },
                                { label: "Wrong item received", value: "Wrong item received" },
                                { label: "Product missing parts or accessories", value: "Product missing parts or accessories" },
                                // { label: "Received expired product (for consumables)", value: "Received expired product (for consumables)" },
                                { label: "Received a defective or damaged item", value: "Received a defective or damaged item" },
                                { label: "Size issue", value: "Size issue" },
                                { label: "Changed my mind", value: "Changed my mind" },
                                { label: "Found a better alternative", value: "Found a better alternative" },
                                { label: "Don’t like the quality", value: "Don’t like the quality" },
                                { label: "Not worth the price", value: "Not worth the price" },
                                { label: "Item arrived too late", value: "Item arrived too late" },
                                { label: "Package was tampered with", value: "Package was tampered with" },
                                { label: "Received empty package", value: "Received empty package" },
                                { label: "Other", value: "Other" }
                            ]
                            :
                            [
                                { label: "Ordered by mistake", value: "Ordered by mistake" },
                                { label: "No longer needed the item", value: "No longer needed the item" },
                                { label: "Found a better price elsewhere", value: "Found a better price elsewhere" },
                                { label: "Changed my mind", value: "Changed my mind" },
                                { label: "Ordered the wrong item/variant (size, color, etc.)", value: "Ordered the wrong item/variant (size, color, etc.)" },
                                { label: "Delivery time is too long", value: "Delivery time is too long" },
                                { label: "Payment failed", value: "Payment failed" },
                                { label: "Shipping cost is too high", value: "Shipping cost is too high" },
                                { label: "Other", value: "Other" }
                            ]
                        }
                        formatOptionLabel={(data) => {
                            return (
                                <div className='text-gray-500 cursor-pointer py-1 px-1'>{data?.label}</div>
                            )
                        }}
                    />
                </div>
                {/* <CountryDropdown
                    label={'Reason'}
                    options={return_flag ? [
                        { name: "Product is not as described", value: "product_is_not_as_described" },
                        { name: "Wrong item sent", value: "wrong_item_sent" },
                        { name: "Product missing parts or accessories", value: "product_missing_parts_or_accessories" },
                        { name: "Received expired product (for consumables)", value: "received_expired_product" },
                        { name: "Received a defective or damaged item", value: "received_defective_or_damaged_item" },
                        { name: "Size isseue", value: "size_isseue" },
                        { name: "Changed my mind", value: "changed_my_mind" },
                        { name: "Found a better alternative", value: "found_better_alternative" },
                        { name: "Don’t like the quality", value: "dont_like_the_quality" },
                        { name: "Not worth the price", value: "not_worth_the_price" },
                        { name: "Item arrived too late", value: "item_arrived_too_late" },
                        { name: "Package was tampered with", value: "package_was_tampered_with" },
                        { name: "Received empty package", value: "received_empty_package" },
                        { name: "Other", value: "other" }
                    ]
                        : [
                            { name: "Ordered by mistake", value: "Ordered by mistake" },
                            { name: "No longer needed the item", value: "No longer needed the item" },
                            { name: "Found a better price elsewhere", value: "Found a better price elsewhere" },
                            { name: "Changed my mind", value: "Changed my mind" },
                            { name: "Ordered the wrong item/variant (size, color, etc.)", value: "Ordered the wrong item/variant (size, color, etc.)" },
                            { name: "Delivery time is too long", value: "Delivery time is too long" },
                            { name: "Payment failed", value: "Payment failed" },
                            { name: "Shipping cost is too high", value: "Shipping cost is too high" },
                            { name: "Other", value: "other" }
                        ]}
                    value={reason}
                    onChange={(e) => {
                        setreason(e.target.value);
                    }}
                /> */}
                {
                    (reason?.value == 'Other') &&
                    <InputBox
                        placeholder={'Other reason'}
                        value={other_reason}
                        onChange={(e) => {
                            setother_reason(e.target.value);
                        }}
                    />
                }

                {
                    ((return_flag) ? true : (selected_payment?.toLowerCase() != "cod")) &&
                    <div className='w-full'>
                        <div className='w-full uppercase text-[13px] text-gray-400 mb-2'>Refund Type</div>
                        <Select
                            options={
                                ((selected_payment?.toLowerCase() == "wallet") ||
                                    (selected_payment?.toLowerCase() == "cod")) ? [
                                    { value: "Wallet", label: "Wallet" }
                                ] : refund_type_options}
                            value={refundType}
                            onChange={(e) => {
                                setrefundType(e);
                            }}
                            formatOptionLabel={(data) => {
                                return (
                                    <div className='text-gray-500 cursor-pointer py-1'>{data?.label}</div>
                                )
                            }}
                        />
                    </div>
                }

                {
                    return_flag &&
                    <>
                        <div className='text-gray-400 text-[12px]'>
                            IMAGES
                        </div>
                        {/* <div className=''> */}
                        <input type='file'
                            onChange={(e) => {
                                if (e.target.files[0]) {
                                    setreview_images([...review_images, e.target.files[0]]);
                                }
                            }}
                            className='hidden' id="file_input_review" />
                        {/* </div> */}

                        <div className='w-full flex items-center flex-wrap gap-[8px]'>

                            {
                                (review_images?.length > 0) &&
                                review_images?.map((el, index) => {
                                    return (
                                        <div
                                            key={index}
                                            className='relative'>
                                            <Image
                                                // key={index}
                                                alt="lit"
                                                width={200} height={200}
                                                className='h-[70px] w-[70px]'
                                                src={URL.createObjectURL(el)}
                                            />
                                            <div
                                                onClick={() => {
                                                    setreview_images(review_images?.filter((el, ind) => {
                                                        return ind != index;
                                                    }))
                                                }}
                                                className='cursor-pointer absolute text-[22px] absolute top-[-17px] right-[-2px]'>
                                                &times;
                                            </div>
                                        </div>
                                    )
                                })
                            }
                            <div onClick={() => {
                                if (review_images?.length < 3) {
                                    document.getElementById("file_input_review").click();
                                }
                                else {
                                    toast.error('Only 3 images can be uploaded!');
                                }
                            }} className='cursor-pointer text-[40px] text-gray-400 rounded border border-2 border-dashed border-gray-400 h-[70px] w-[70px] flex items-center justify-center'>
                                <b>+</b>
                            </div>
                        </div>
                    </>
                }

                <div className="bottom-5 w-full bg-white">
                    <button
                        className="bg-black py-[9px] w-full flex justify-center items-center mt-2"
                        onClick={() => {
                            if (reason?.value) {
                                if (return_flag) {
                                    return_order();
                                }
                                else {
                                    cancel_order();
                                }
                            }
                            else {
                                toast.error("Please select reason!");
                            }
                        }}
                    >
                        <p className={`font-avenir text-[16px] text-white`}>
                            {return_flag ? 'RETURN' : 'CANCEL'}
                        </p>
                    </button>
                </div>
            </div>
        </DialogBox >
    )
}

export default Reason_Modal