import { IoIosCloseCircleOutline } from 'react-icons/io';
import { useAxios, usePostAxios } from '../../apis';
import { setshow_cart } from '../../redux_prog/slices/cartSlice';
import { array_match, formatINR, randomTwoDigit } from '../../utilities';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { MdAdd, MdFavorite, MdRemove } from 'react-icons/md';
import { FaFacebookF, FaLinkedinIn, FaTimes, FaTwitter, FaWhatsapp } from 'react-icons/fa';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import { deviceID, settotal_cart, settotal_favs } from '../../redux_prog/slices/userSlice';
import { toast } from 'react-toastify';

const P_Sidebar = ({ is_open, onClose, product }) => {

    const pathname = usePathname();
    const segments = pathname.split('/');
    const product_id = product?.id
    const router = useRouter();
    const redux_State = useSelector((state) => state?.user_details?.user_detail);
    const redux_State_id = useSelector((state) => state?.user_details?.user_detail?.user?.id);
    const searchParams = useSearchParams();
    const search_variant_id = searchParams.get("variant_id");
    const s_wishlist = sessionStorage.getItem("wishlist");
    const s_cart_val = sessionStorage.getItem("cart_val");
    const s_cart_combination = sessionStorage.getItem('cart_combination');
    const [product_details, setproduct_details] = useState([]);
    const dispatch = useDispatch();

    // const { data, loading, error } = useAxios({ url: "api/v1/product/" + product_id + "?platform_id=" + redux_State_id + "&varient_id=" + search_variant_id });
    const post_axios = usePostAxios();
    const get_axios = useAxios({ return_obj: true });

    const get_product_details = () => {
        get_axios.refetch("api/v1/product/" + product_id + "?platform_id=" + redux_State_id + "&varient_id=" + search_variant_id)
            .then((res) => {
                setproduct_details(res.data);
            })
            .catch((Err) => {
                console.warn(Err);
            })
    };

    useEffect(get_product_details, [product?.id]);

    const [images, setimages] = useState([]);

    useEffect(() => {
        setimages(product_details?.media?.map((el) => {
            return el?.file
        }));
    }, [product_details]);

    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const [isOpen, setIsOpen] = useState(false);
    const [showAddToCart, setShowAddToCart] = useState(false);
    const [selectedTab, setSelectedTab] = useState("");
    const [size_array, setsize_array] = useState([]);
    const [combination_arr, setcombination_arr] = useState([]);
    const [is_fav, setis_fav] = useState(false);
    const [quantity, setquantity] = useState(0);
    const { total_favs, total_cart } = useSelector((state) => state?.user_details);
    const logged_user = !((JSON.stringify(redux_State?.user?.id || '')?.includes("device-")));
    const [review_modal, setreview_modal] = useState(false);
    const [similar_prods, setsimilar_prods] = useState([]);
    const [enquiry_modal, setenquiry_modal] = useState(false);
    const [selected_combination, setselected_combination] = useState([]);
    const b2b_user = redux_State?.user?.role == "b2b";

    const fullDescription = product_details?.description || "<div>With its modern, light yet durable and multi-functional design, the Svendborg backpack delivers spacious interiors containing multiple compartments, including a padded protective section for your Laptop/MacBook. Features 2 large separate zipped compartments featuring considered storage areas with an additional zipped pocket on the front. This is complemented by 2 side pockets, comfort padded adjustable shoulder straps and a grab handle. Everything is considered, so you can just get up and go.</div>";
    const truncatedDescription = fullDescription.slice(0, 200) + "   ";
    const [activeTab, setActiveTab] = useState("Description");
    const [e_quantity, sete_quantity] = useState('');
    const [e_description, sete_description] = useState('');
    const [e_clicked, sete_clicked] = useState(false);
    const [alert_qty, setalert_qty] = useState(0);

    const mainImage = (images?.length > 0) ? images[currentImageIndex] : product_details?.thumbnail_url ? product_details?.thumbnail_url : '';

    const fav_func = () => {
        if (logged_user) {
            post_axios.postData({
                url: "api/v1/add-wishlist",
                body: {
                    "platform_id": redux_State?.user?.id,
                    "product_id": product_details?.id
                }
            }).then((res) => {
                // toast.success("Product added to wishlist!");
                dispatch(settotal_favs(total_favs + 1));
                setis_fav(true);
                sessionStorage.setItem('wishlist', 'true');
            }).catch((err) => {
                console.warn(err);

            })
        }
        else {
            toast.error("Please login first!");
        }
    }

    const set_fav = () => {
        if (is_fav) {
            post_axios.postData({
                url: "api/v1/remove-wishlist",
                body: {
                    "platform_id": redux_State?.user?.id,
                    "product_id": product_details?.id
                }
            }).then((res) => {
                setis_fav(false);
                sessionStorage.setItem('wishlist', 'false');
                dispatch(settotal_favs(total_favs - 1));

            }).catch((err) => {
                console.warn(err);
            })
        }
        else {
            fav_func();
        }
    };

    const size_ids = size_array?.map((el) => { return el.id });

    const get_cart_quantity = () => {
        if (selected_combination?.length > 0) {
            const varient = product_details?.variants?.filter((el) => {
                return (array_match(JSON.parse(el?.combination1), selected_combination));
            })[0];
            const varient_id = varient?.id || '';
            setalert_qty(varient?.stock_quantity)

            post_axios.postData({
                url: "api/v1/check-cart-qtn",
                body: {
                    "platform_id": redux_State_id,
                    "user_id": redux_State_id,
                    "product_id": product_id,
                    "varient_id": varient_id
                }
            })
                .then((res) => {
                    // setproduct_details(res.data);
                    setquantity(res.data?.data?.total_qtn);
                })
                .catch((Err) => {
                    console.warn(Err);
                });
        }
    };

    useEffect(get_cart_quantity, [selected_combination]);

    const add_cart = (checkout) => {
        // if(combination_arr?.length>0){
        const varient_id = product_details?.variants?.filter((el) => {
            return (array_match(JSON.parse(el?.combination1), selected_combination));
        })[0]?.id || '';
        const cart_func = () => {
            const u_id_obj = (JSON.stringify(redux_State?.user?.id))?.includes('device') ? {} : { "user_id": redux_State?.user?.id };
            if (checkout) {
                localStorage.setItem('checkout_product', JSON.stringify({
                    ...product_details,
                    quantity: quantity || 1,
                    variants: [{ id: varient_id }]
                }))
                router.push("/checkout");
            }
            else {
                post_axios.postData({
                    url: "api/v1/cart/add",
                    body: {
                        ...u_id_obj,
                        "platform_id": redux_State?.user?.id,
                        // "user_id": redux_State?.user?.id,
                        product_id: product_details?.id,
                        varient_id,
                        quantity: quantity || 1
                    }
                }).then((res) => {
                    if (res.data.status) {
                        setquantity(1);
                        if (is_fav) {
                            post_axios.postData({
                                url: "api/v1/remove-wishlist",
                                body: {
                                    "platform_id": redux_State?.user?.id,
                                    "product_id": product_details?.id
                                }
                            }).then((res) => {
                                dispatch(settotal_favs(total_favs - 1));
                                if (checkout) {
                                    router.replace("/checkout");
                                }
                                else {
                                    dispatch(setshow_cart(true));

                                    setShowAddToCart(!showAddToCart);
                                    setIsOpen(false);
                                    get_product_details();
                                }
                            }).catch((err) => {
                                console.warn(err);
                            })
                        }
                        else {
                            if (checkout) {
                                // router.replace("/checkout");
                                // if (redux_State?.user?.id == deviceID) {
                                //   router.push("/checkout");
                                // }
                                // else {
                                router.push("/checkout");
                                // }
                            }
                            else {
                                get_product_details();
                                dispatch(setshow_cart(true));
                                setShowAddToCart(!showAddToCart);
                                setIsOpen(false);
                            }
                        }
                    }
                    else {
                        toast.error(res.data.msg);
                    }
                }).catch((Err) => {
                    console.warn(Err);
                    toast.error(Err?.response?.data?.msg);
                });
            }
        };
        if (product_details?.is_variant) {
            if (varient_id) {
                cart_func();
            }
            else {
                if (combination_arr?.length > 0) {
                    toast.error("This variant is not available!")
                }
                else {
                    toast.error("Please select a variant!")
                }
            }
        }
        else {
            cart_func();
        }
    };

    const get_cart_val = (varient_id) => {
        setquantity(0);
        post_axios.postData({
            url: "api/v1/check-cart-qtn",
            body: {
                platform_id: deviceID,
                user_id: redux_State?.user?.id,
                product_id: product_details?.id,
                varient_id
            }
        }).then((res) => {
            setquantity(res.data.data.total_qtn);
        }).catch((Err) => {
            console.warn(Err);
        })
    };

    useEffect(() => {
        if (combination_arr?.length > 0) {
            const variant_exists = product_details?.variants?.filter((el) => {
                return el.combination?.sort((x, y) => x - y).toString() == combination_arr?.sort((x, y) => x - y).toString()
            });
            if (variant_exists?.length > 0) {
                if (variant_exists[0]?.stock_quantity == 0) {
                    toast.error('This variant is out of stock!');
                }
                else {
                    const p_images = variant_exists[0]?.images;
                    setimages((p_images?.length > 0) ? p_images : product_details?.media?.map((el) => {
                        return el?.file
                    }));
                    const varient_id = variant_exists[0]?.id || '';
                    get_cart_val(varient_id);
                }
            }
            else {
                // toast.error('This variant is not available!');
            }
        }
        if (product_details?.wishlist) {
            setis_fav(true)
        }
        else {
            setis_fav(false);
        }
    }, [combination_arr, product_details]);

    useEffect(() => {
        if ((s_wishlist == 'true') && (product_details?.select_varient?.length > 0)) {
            setcombination_arr(product_details?.select_varient);
        };
        if ((s_wishlist == 'true') && (product_details?.wishlist == true)) {
            setis_fav(true);
        }
        if (search_variant_id) {
            const comb = product_details?.variants?.filter((el) => {
                return el.id == search_variant_id;
            })[0]?.combination || [];
            setcombination_arr(comb);
            // get_cart_val(search_variant_id);
        }
        if ((product_details?.variants?.length > 0) && !(search_variant_id > 0)) {
            setcombination_arr(product_details?.variants[0]?.combination);
        }
    }, [product_details?.select_varient, s_wishlist, product_details?.wishlist, search_variant_id]);

    const upd_cart = (qty) => {
        const varient_id = product_details?.variants?.filter((el) => {
            return (array_match(JSON.parse(el?.combination1), selected_combination));
        })[0]?.id || '';
        const u_id_obj = (JSON.stringify(redux_State?.user?.id))?.includes('device') ? {} : { "user_id": redux_State?.user?.id };

        post_axios.postData({
            url: "api/v1/cart/add",
            body: {
                ...u_id_obj,
                "platform_id": redux_State?.user?.id,
                // "user_id": redux_State?.user?.id,
                product_id: product_details?.id,
                varient_id: varient_id,
                quantity: qty
            }
        }).then((res) => {
            if (res.data.status) {
                setquantity(qty);
                sessionStorage.setItem('cart_val', qty);
                if (qty == 0) {
                    dispatch(settotal_cart(total_cart - 1));
                }
            }
            else {
                toast.error(res.data?.msg);
            }
        }).catch((Err) => {
            console.warn(Err);
            toast.error(Err?.response?.data?.msg);
        });
    };

    const handlePrev = () => {
        setCurrentImageIndex((prevIndex) =>
            (prevIndex === 0) ? (images.length - 1) : (prevIndex - 1)
        );
    };

    const handleNext = () => {
        setCurrentImageIndex((prevIndex) =>
            (prevIndex == (images.length - 1)) ? 0 : (prevIndex + 1)
        );
    };
    // const redux_state = useSelector(state => state?.user_details?.user_detail);

    const get_products = () => {
        if ((product_details?.categories?.length > 0) && product_details?.categories[0]?.id) {
            get_axios.refetch("api/v1/product?category_id=" + product_details?.categories[0]?.id + "&platform_id=" + redux_State_id).then((res) => {
                setsimilar_prods(res.data.products);
            }).catch((err) => {
                console.warn(err);
            })
        }
    };

    const create_enquiry = () => {
        post_axios?.postData({
            url: "api/v1/enquiry/add",
            body: {
                user_id: redux_State_id,
                quantity: e_quantity,
                desciption: e_description
            }
        }).then((res) => {
            toast.success(res.data.msg);
            setenquiry_modal(false);
            router.push("/enquiries");
        }).catch((Err) => {
            console.warn(Err);
        })
    };

    useEffect(get_products, [product_details]);


    return <AnimatePresence>
        {(is_open && product_details?.title) ? (
            <motion.div
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ type: "tween", duration: 0.1 }}
                className="fixed top-0 right-0 w-full sm:w-[360px] h-full bg-white z-100 shadow-2xl backdrop-blur-sm transition-all duration-200 ease-in-out"
            >
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-amber-100 bg-white/80 backdrop-blur sticky top-0 z-10">
                    <h2 className="text-lg font-semibold tracking-wide">
                        Quick View
                    </h2>
                    <button
                        onClick={onClose}
                        className="text-gray-500 cursor-pointer hover:text-red-500 transition-colors duration-200 rounded-full p-2 focus:outline-none focus:ring-2 focus:ring-red-200"
                        aria-label="Close cart"
                    >
                        <FaTimes size={18} />
                    </button>
                </div>
                <div className='p-3 h-[88vh] relative mb-[40px] overflow-auto'>
                    <div className="w-full space-y-2 text-sm flex flex-col">
                        {/* Status */}
                        {/* <p className="text-xs text-red-500 font-medium flex items-center gap-2">
                            <span>⚡ {randomTwoDigit} Customers Ordered</span>
                            <span>•</span>
                            <span>{randomTwoDigit} Active View In This Item</span>
                        </p> */}

                        <div className='flex gap-4 mb-3'>
                            <Image
                                alt="image"
                                height={500}
                                width={500}
                                className='w-[100px] h-auto'
                                src={mainImage}
                            />
                            <div>
                                {/* Title */}
                                <h1 className="text-2xl font-bold text-gray-900">
                                    {product_details?.title}
                                </h1>

                                {/* Price and Discount */}
                                <div className="flex items-center gap-2 justify-between">
                                    <div className="flex space-x-2 justify-center items-center">
                                        <p className="text-xl font-semibold text-gray-800">{formatINR(product_details?.price)}</p>
                                        <p className="text-sm text-gray-400 line-through">{formatINR(product_details?.compare_price)}</p>
                                    </div>
                                </div>

                                {/* <div>
                                    <span className="bg-red-100 text-[var(--base-color-active)] text-xs font-medium px-2 py-0.5 rounded">
                                        20% off
                                    </span>
                                </div> */}
                            </div>
                        </div>

                        {/* Urgency Stock Info */}
                        {
                            ((alert_qty < 10) && (alert_qty > 0)) ?
                                <p className="text-xs text-[var(--base-color)] font-medium">
                                    Please Hurry! Only {alert_qty} left in Stock!
                                </p>
                                :
                                ''
                        }
                        {/* <div className="w-full bg-gray-200 h-2 rounded">
                            <div className="bg-[var(--base-color)] h-2 w-1/3 rounded"></div>
                        </div> */}
                        {/* Short Description */}
                        <div dangerouslySetInnerHTML={{ __html: product_details?.description }} className="text-xs text-gray-600 leading-relaxed">
                        </div>
                        {
                            (product_details?.attributes?.length > 0) &&
                            <div className="flex flex-col w-full">
                                {
                                    product_details?.attributes?.map((el, ind) => {
                                        return (<div key={ind} className="w-full flex flex-col">
                                            <div className="w-[100%] text-[20px] text-[#232323]">
                                                {el?.name}
                                            </div>
                                            <div className="w-full flex gap-2 my-2">
                                                {
                                                    el?.values?.map((elem, indi) => {
                                                        console.warn(selected_combination);

                                                        const same_row = (selected_combination?.length > 0) ? selected_combination.every(item => (el?.values?.map((li_el) => {
                                                            return li_el.id
                                                        })).includes(item)) : false;
                                                        const disabled = same_row ? false : ((product_details?.variants?.filter((li) => {
                                                            const containsAll = (selected_combination?.length > 0) ? selected_combination.every(item => (JSON.parse(li.combination1)).includes(item)) && (JSON.parse(li.combination1)).includes(elem.id) : true;
                                                            return containsAll;
                                                        })?.length == 0) || (product_details?.variants?.filter((li) => {
                                                            const containsAll = (selected_combination?.length > 0) ? selected_combination.every(item => (JSON.parse(li.combination1)).includes(item)) && (JSON.parse(li.combination1)).includes(elem.id) : true;
                                                            return containsAll;
                                                        })[0].stock_quantity == 0));

                                                        const selected = selected_combination.includes(elem.id);

                                                        return (
                                                            <div onClick={() => {
                                                                if (selected) {
                                                                    console.warn("Selected=>");

                                                                    setselected_combination(selected_combination?.filter((li_el) => {
                                                                        return li_el != elem.id
                                                                    }));
                                                                }
                                                                else {
                                                                    if (!disabled) {
                                                                        if (same_row) {
                                                                            console.warn("Same row=>");
                                                                            const same_row_id = selected_combination?.filter((si_li) => {
                                                                                return ((el?.values?.map((li_el) => {
                                                                                    return li_el.id
                                                                                }))?.includes(si_li))
                                                                            })[0];
                                                                            setselected_combination([...selected_combination?.filter((li_el) => {
                                                                                return li_el != same_row_id
                                                                            }), elem?.id]);
                                                                        }
                                                                        else {
                                                                            setselected_combination([...selected_combination, elem.id]);
                                                                        }
                                                                    }
                                                                }
                                                            }}
                                                                style={{ opacity: disabled ? 0.5 : 1, backgroundColor: selected ? '#ec4429' : '', color: selected ? '#fff' : '' }}
                                                                key={indi}
                                                                className="cursor-pointer text-[#ec4429] hover:text-[#fff] border border-[#ec4429] hover:bg-[#ec4429] rounded-md p-1 px-3">
                                                                {elem?.name}
                                                            </div>)
                                                    })
                                                }
                                            </div>
                                        </div>)
                                    })
                                }

                            </div>
                        }

                        {
                            (product_details?.media?.length > 0) &&
                            <div className='flex gap-2 my-2 flex-wrap'>
                                {
                                    product_details?.media?.map((el, ind) => {
                                        return (
                                            <Image
                                                key={ind}
                                                alt="image"
                                                height={500}
                                                width={500}
                                                className='w-[80px] h-auto'
                                                src={el?.file}
                                            />
                                        )
                                    })
                                }
                            </div>
                        }

                        {/* CTA Buttons */}
                        <div className="flex gap-4 absolute bottom-0 w-full">
                            {
                                (quantity > 0) ?
                                    <div className="flex items-center gap-3">
                                        <button onClick={() => {
                                            if (quantity > 0) {
                                                upd_cart(quantity - 1)
                                            }
                                        }} className="px-3 py-1 text-sm rounded cursor-pointer">
                                            <MdRemove />
                                        </button>
                                        <span className="text-sm">{quantity}</span>
                                        <button onClick={() => {
                                            upd_cart(quantity + 1)
                                        }} className="px-3 py-1 text-sm rounded cursor-pointer">
                                            <MdAdd />
                                        </button>

                                    </div>
                                    :
                                    <button onClick={() => {
                                        if (b2b_user) {
                                            setenquiry_modal(true);
                                        }
                                        else {
                                            add_cart();
                                        }
                                    }} className="bg-[var(--base-color)] cursor-pointer text-white px-6 py-2 rounded hover:bg-[var(--base-color-hover)] transition text-sm font-medium">
                                        {b2b_user ? 'ENQUIRE NOW' : 'ADD TO CART'}
                                    </button>
                            }
                            {
                                !b2b_user &&
                                <>
                                    <button
                                        onClick={() => add_cart(true)}
                                        className="border border-[var(--base-color)] cursor-pointer text-[var(--base-color)] px-6 py-2 rounded hover:bg-red-50 transition text-sm font-medium"
                                    >
                                        BUY NOW
                                    </button>
                                    <button onClick={set_fav} style={{ color: is_fav ? "var(--base-color)" : "" }} className="ml-4 text-gray-400 hover:text-[var(--base-color)] text-xl cursor-pointer">
                                        <MdFavorite />

                                    </button>
                                </>
                            }

                        </div>



                    </div>
                </div>

            </motion.div>
        )
            :
            <></>
        }
    </AnimatePresence>
}

export default P_Sidebar