import DialogBox from '../../src/utilities/DialogBox'
import InputBox from '../../src/utilities/InputBox';
import { useMediaQuery } from '@mui/material';
import Image from 'next/image';
import React, { useEffect, useState } from 'react'
import { useSelector } from 'react-redux';
// import { Rating } from 'react-simple-star-rating'
import ReactStarsRating from 'react-awesome-stars-rating';
// import { write_review_api } from '@/src/apis/apis';
import Select from 'react-tailwindcss-select';
import { toast } from 'react-toastify';
import { usePostAxios } from '../../src/apis';

const WriteReview = ({ modal_open, setmodal_open, order_id, order_details, func }) => {
    const isMdUp_500 = useMediaQuery("(min-width:500px)");
    const post_axios = usePostAxios();

    const redux_State = useSelector((state) => state?.user_details?.user_detail);
    const [rating, setrating] = useState(0);
    const [title, settitle] = useState('');
    const [description, setdescription] = useState('');
    const [order_images, setorder_images] = useState([]);
    const [productIds, setproductIds] = useState([]);
    const [errors, seterrors] = useState({});
    const [review_images, setreview_images] = useState([]);

    const [selected_prod, setselected_prod] = useState([]);



    useEffect(() => {
        setorder_images(order_details?.map((el) => {
            return {
                label: el.product.title,
                value: el.product.id
            }
        }));
    }, [order_details]);

    const write_review = () => {
        if (rating > 0) {
            const form_data = new FormData();
            const data = {
                review: title,
                rating,
                productId: order_images?.map((el) => {
                    return el?.value
                })[0],
                orderId: order_id,
                description,
                file: review_images
            };
            const keys = Object.keys(data);
            for (let index = 0; index < keys.length; index++) {
                const element = keys[index];
                if (element == 'productIds') {
                    form_data.append(element, JSON.stringify(data[element]));
                }
                else {
                    form_data.append(element, data[element])
                }
            }
            console.warn(data);
            
            post_axios.postData({
                url: "api/v1/review/create", body: form_data,headers:{
                    'Content-Type':'multipart/form-data'
                }
            }).then((res) => {
                if (res.data.status) {
                    if (func) {
                        func();
                    }
                    toast.success(res?.data?.msg);
                    setmodal_open(false);
                }
                else {
                    toast.error(res?.data?.msg);
                }
            }).catch((Err) => {
                console.warn(Err);
                toast.error(Err.response?.data?.msg);
            })
        }
        else {
            seterrors({ rating: "Rating is required!" });
        }
    };

    return (
        <DialogBox zIndex={3003} open={modal_open} handleClose={()=>setmodal_open(false)} setOpen={setmodal_open} label={'Write A Review'}>
            <div className=' w-full md:w-[400px] p-5  flex flex-col gap-[5px]'>
                <div className='w-full flex items-center justify-center flex-wrap mb-3 gap-[6px]'>
                    <div className='w-full uppercase text-[13px] text-gray-400'>Select Products</div>
                    <Select
                        placeholder='Select Products'
                        value={selected_prod}
                        onChange={(e) => {
                            setselected_prod(e);
                        }}
                        isMultiple={true}
                        classNames={'w-[400px]'}
                        options={order_images}
                    />
                    {/* {
                        (order_images?.length > 0) &&
                        order_images?.map((el, index) => {
                            return (
                                <Image
                                    key={index}
                                    src={el?.product?.thumbnail?.url}
                                    alt="lit"
                                    width={70} height={70}
                                    className="bg-[#fff] p-1 cursor-pointer rounded h-[50px] w-[50px] md:h-[80px] md:w-[80px]"
                                    style={{
                                        border: el?.checked ? "2px solid blue" : ""
                                    }}
                                    onClick={() => {
                                        setorder_images(order_images?.map((o_el, o_ind) => {
                                            if (o_ind == index) {
                                                return {
                                                    ...o_el,
                                                    checked: o_el?.checked ? false : true
                                                }
                                            }
                                            else {
                                                return o_el
                                            }
                                        }))
                                    }}
                                />
                            )
                        })
                    } */}
                </div>
                <InputBox
                    placeholder={'Title'}
                    value={title}
                    onChange={(e) => {
                        settitle(e.target.value);
                    }}
                />
                <InputBox
                    placeholder={'Description'}
                    value={description}
                    onChange={(e) => {
                        setdescription(e.target.value);
                    }}
                />
                <div>
                    <ReactStarsRating
                        primaryColor="#2b2b2b2"
                        className="flex"
                        onChange={(e) => {
                            setrating(e);
                            seterrors({});
                        }}
                        value={rating}
                        fillColor='black'
                    // size={30}
                    />
                    {
                        (errors?.rating) &&
                        <div className='text-[11px] text-[red] mt-1'>{errors?.rating}</div>
                    }
                </div>
                <div className='text-gray-400 text-[12px] mt-2'>
                    IMAGES
                </div>
                <input type='file'
                    onChange={(e) => {
                        if (e.target.files[0]) {
                            setreview_images([...review_images, e.target.files[0]]);
                        }
                    }}
                    className='hidden' id="file_input_review_" />
                <div className='w-full flex items-center flex-wrap gap-[8px]'>

                    {
                        (review_images?.length > 0) &&
                        review_images?.map((el, index) => {
                            return (
                                <div
                                    key={index}
                                    className='relative'>
                                    <Image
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
                            document.getElementById("file_input_review_").click();
                        }
                        else {
                            toast.error('Only 3 images can be uploaded!');
                        }
                    }} className='cursor-pointer text-[40px] text-gray-400 rounded border border-2 border-dashed border-gray-400 h-[70px] w-[70px] flex items-center justify-center'>
                        <b>+</b>
                    </div>
                </div>

                <div className="bottom-5 w-full bg-white">
                    <button
                        className="bg-[#ec4429] py-[9px] w-full flex justify-center items-center mt-2"
                        onClick={() => {
                            write_review()
                            // setmodal_open(false)
                        }}
                    >
                        <p className={`font-avenir text-[16px] text-white`}>SUBMIT REVIEW</p>
                    </button>
                </div>
            </div>
        </DialogBox>
    )
}

export default WriteReview