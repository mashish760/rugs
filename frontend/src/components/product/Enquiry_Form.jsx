import { FaMinusCircle, FaPlusCircle } from 'react-icons/fa';
import DialogBox from '../../../src/utilities/DialogBox';
import React, { useEffect, useState } from 'react'
import Image from 'next/image';
import { useAxios, usePostAxios } from '../../apis';
import { deviceID } from '../../redux_prog/slices/userSlice';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { MdAdd, MdRemove } from 'react-icons/md';
import { useRouter } from 'next/navigation';

const Enquiry_Form = ({ enquiry_modal, onClose, product_id, product_name, product_image }) => {
    const [enquiry_arr, setenquiry_arr] = useState([{
        product_id,
        quantity: 1,
        description: '',
        product_name,
        product_image
    }]);
    const router = useRouter();

    const [errors, seterrors] = useState([]);
    const [query, setquery] = useState('');
    const [products, setproducts] = useState([]);
    const get_axios = useAxios({ return_obj: true });
    const post_axios = usePostAxios();
    const redux_state = useSelector(state => state?.user_details?.user_detail);
    const [selected_index, setselected_index] = useState(0);

    async function get_products() {
        const response = await get_axios.refetch(`api/v1/product?limit=100&search=${query}` + "&platform_id=" + (redux_state?.user?.id || deviceID));
        setproducts(response?.data?.products || []);
    };

    async function add_enquiry() {
        try {
            await post_axios.postData({
                body: {
                    enquiryDetailData: enquiry_arr
                },
                url: `api/v1/enquiry/add`
            });
            toast.success('Enquiry submitted successfully!');
            onClose(false);
            router.push("/enquiries");

        } catch (error) {
            console.warn(error);
        }
    };

    useEffect(() => {
        // if (query) get_products();
        // else setproducts([]);
        get_products();
    }, [query]);

    const upd_enq_arr = (ind, val_obj) => {
        setenquiry_arr(prev =>
            prev.map((el, i) => (i == ind ? { ...el, ...val_obj } : el))
        );
    };

    const validateRow = (row) => {
        return row.product_id && row.quantity && row.description;
    };

    const handleAddRow = () => {
        if (enquiry_arr?.length < 10) {
            const allFilled = enquiry_arr.every(validateRow);
            if (!allFilled) {
                const newErrors = enquiry_arr.map(row =>
                    !validateRow(row)
                        ? {
                            product_id: !row.product_id ? 'Select a product' : '',
                            quantity: !row.quantity ? 'Enter quantity' : '',
                            description: !row.description ? 'Enter description' : '',
                        }
                        : { product_id: '', quantity: '', description: '' }
                );
                seterrors(newErrors);
                return;
            }

            seterrors([]); // clear previous errors
            setenquiry_arr([
                ...enquiry_arr,
                {
                    product_id: '',
                    quantity: 1,
                    description: '',
                    product_name: ''
                }
            ]);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        const allFilled = enquiry_arr.every(validateRow);
        if (!allFilled) {
            const newErrors = enquiry_arr.map(row =>
                !validateRow(row)
                    ? {
                        product_id: !row.product_id ? 'Select a product' : '',
                        quantity: !row.quantity ? 'Enter quantity' : '',
                        description: !row.description ? 'Enter description' : '',
                    }
                    : { product_id: '', quantity: '', description: '' }
            );
            seterrors(newErrors);
            toast.error('Please fill all fields before submitting.');
            return;
        }

        console.log("Submitting Enquiry:", enquiry_arr);
        add_enquiry();
    };

    return (
        <DialogBox
            zIndex={3003}
            open={enquiry_modal}
            fullScreen
            handleClose={() => onClose(false)}
            label={'ENQUIRY FORM'}
        >
            <form onSubmit={handleSubmit} className='w-full'>
                {
                    enquiry_arr?.map((el, ind) => (
                        <div key={ind} className="px-2 flex flex-col gap-2 w-full mb-4">
                            <div className="flex justify-center items-start gap-2 w-full">
                                {/* Product Search */}
                                <div className="min-w-[30%] relative">
                                    {
                                        el?.product_name ?
                                            <div className='flex gap-4'>
                                                <Image
                                                    src={el?.product_image}
                                                    height={1000}
                                                    width={1000}
                                                    className='w-[100px] h-[100px] object-contain shadow'
                                                    alt='kskdhdgdd'
                                                />
                                                <div>
                                                    <div className='text-[14px]'>
                                                        {el?.product_name}
                                                    </div>
                                                    <div className="w-[150px] flex items-center justify-center gap-4 bg-gray-50 px-3 py-2 mt-2 rounded">
                                                        <div
                                                            onClick={() => {
                                                                if (el?.quantity > 1) {
                                                                    upd_enq_arr(ind, { quantity: el?.quantity - 1 })
                                                                }
                                                            }}
                                                            // onClick={onDecrease}
                                                            className="text-[var(--base-color)] text-lg font-bold cursor-pointer hover:shadow"
                                                        >
                                                            <MdRemove />
                                                        </div>
                                                        <span className="text-sm">{el?.quantity}</span>
                                                        <div
                                                            onClick={() => upd_enq_arr(ind, { quantity: parseInt(el?.quantity || 0) + 1 })}
                                                            // onClick={onIncrease}
                                                            className="text-[var(--base-color)] text-lg font-bold cursor-pointer hover:shadow"
                                                        >
                                                            <MdAdd />
                                                        </div>
                                                    </div>
                                                </div>

                                            </div>
                                            :
                                            <input
                                                value={el?.product_name ? el?.product_name : (ind == selected_index) ? query : ''}
                                                onFocus={() => {
                                                    setquery('');
                                                    upd_enq_arr(ind, { product_id: '', product_name: '' });
                                                    setselected_index(ind);
                                                }}
                                                onChange={(e) => setquery(e.target.value)}
                                                placeholder="Search Products.."
                                                style={{
                                                    outline: "none",
                                                    border: errors[ind]?.product_id ? '2px solid red' : '1px solid #ccc'
                                                }}
                                                className="w-full h-[43px] px-3 py-2 rounded mt-1"
                                            />
                                    }

                                    {errors[ind]?.product_id && (
                                        <p className="text-red-500 text-sm">{errors[ind]?.product_id}</p>
                                    )}
                                    {
                                        (
                                            // (query) && 
                                            (!(el?.product_name)) &&
                                            (selected_index == ind) && (products?.length > 0)) ? (
                                            <div className='w-full absolute z-[1001] top-[43px] left-0 max-h-[300px] overflow-y-auto shadow border border-[#ddd] bg-white'>
                                                {
                                                    products.map((prod, i) => (
                                                        <div key={i}
                                                            onClick={() => {
                                                                upd_enq_arr(ind, {
                                                                    product_id: prod?.id,
                                                                    product_name: prod?.title,
                                                                    product_image: prod?.thumbnail_url || prod?.image || prod?.media[0]?.file
                                                                });
                                                                setquery('');
                                                                setselected_index(0);
                                                            }}
                                                            className="cursor-pointer border-b border-[#ddd] p-3 w-full flex gap-3 text-[14px] hover:bg-gray-100"
                                                        >
                                                            <Image
                                                                src={prod?.thumbnail_url}
                                                                alt='product'
                                                                width={50}
                                                                height={50}
                                                                className='h-[50px] w-[50px] object-cover'
                                                            />
                                                            <div>
                                                                {prod?.title}<br />
                                                                <span className="text-[#a56327]">
                                                                    {prod?.base_price}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    ))
                                                }
                                            </div>
                                        ) : null
                                    }
                                </div>

                                {/* Description */}
                                <div className="w-[100%]">
                                    <textarea
                                        value={el?.description}
                                        onChange={(e) => upd_enq_arr(ind, { description: e.target.value })}
                                        placeholder="Description"
                                        style={{
                                            border: errors[ind]?.description ? '2px solid red' : '1px solid #ccc'
                                        }}
                                        className="h-[83px] w-full px-3 py-2 rounded mt-1"
                                    />
                                    {errors[ind]?.description && (
                                        <p className="text-red-500 text-sm">{errors[ind]?.description}</p>
                                    )}
                                </div>

                                {/* Remove Button */}
                                {enquiry_arr.length > 1 && (
                                    <div className='w-[40px] pt-2 flex justify-center'>
                                        <FaMinusCircle
                                            onClick={() => {
                                                setenquiry_arr(enquiry_arr.filter((_, i) => i !== ind));
                                                seterrors(errors.filter((_, i) => i !== ind));
                                            }}
                                            className='text-[24px] cursor-pointer'
                                        />
                                    </div>
                                )}

                                {/* Add Button */}
                                {(ind === enquiry_arr.length - 1) && (
                                    <div className='w-[40px] pt-2 flex justify-center'>
                                        <FaPlusCircle
                                            onClick={handleAddRow}
                                            className='text-[24px] cursor-pointer'
                                        />
                                    </div>
                                )}
                            </div>
                        </div>
                    ))
                }

                <div className='w-full flex justify-end p-2'>
                    <button
                        type="submit"
                        className="bg-[var(--base-color)] hover:bg-[var(--base-color-hover)] text-white px-4 py-2 text-md rounded-sm cursor-pointer"
                    >
                        Submit Enquiry
                    </button>
                </div>
            </form>
        </DialogBox>
    )
};

export default Enquiry_Form;
