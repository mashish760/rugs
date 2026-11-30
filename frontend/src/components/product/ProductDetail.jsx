"use client";

import { array_match, formatINR, randomTwoDigit } from "../../utilities";
import { useAxios, usePostAxios } from "../../apis";
import Image from "next/image";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  FaEye,
  FaFacebookF,
  FaLinkedinIn,
  FaTwitter,
  FaWhatsapp,
} from "react-icons/fa";
import {
  MdAdd,
  MdChevronLeft,
  MdChevronRight,
  MdFavorite,
  MdMail,
  MdPhone,
  MdRemove,
} from "react-icons/md";
import { FaSquareXTwitter } from "react-icons/fa6";
import ReactImageMagnify from "react-image-magnify";
import { useDispatch, useSelector } from "react-redux";
import {
  deviceID,
  settotal_cart,
  settotal_favs,
} from "../../redux_prog/slices/userSlice";
import { toast } from "react-toastify";
import DialogBox from "../../utilities/DialogBox";
import camera_icon from "../../../public/assets/images/camera.png";
import ReactStarsRating from "react-awesome-stars-rating";
import { setshow_cart } from "../../redux_prog/slices/cartSlice";
import { setloading } from "../../redux_prog/slices/loaderSlice";
import Enquiry_Form from "./Enquiry_Form";
import { renderStars } from "./ProductCard";
import { CiHeart, CiShoppingCart } from "react-icons/ci";
import phylips_logo from "../../../public/assets/images/brands/favpng.png";
import Link from "next/link";
import Breadcrumb from "../breadcrumb";
import { useLocalStorage } from "../../hooks/useLocalStorage";
import { FaHeart } from "react-icons/fa";

export default function ProductDetail({}) {
  const pathname = usePathname();
  const segments = pathname.split("/");
  const product_id = segments[segments.length - 1];
  const router = useRouter();
  const redux_State = useSelector((state) => state?.user_details?.user_detail);
  const redux_State_id = useSelector(
    (state) => state?.user_details?.user_detail?.user?.id,
  );
  const searchParams = useSearchParams();
  const search_variant_id = searchParams.get("variant_id");

  const s_wishlist = sessionStorage.getItem("wishlist");
  const s_cart_val = sessionStorage.getItem("cart_val");
  const s_cart_combination = sessionStorage.getItem("cart_combination");
  const [product_details, setproduct_details] = useState([]);
  const [alert_qty, setalert_qty] = useState(0);

  const { data, loading, error } = useAxios({
    url:
      "api/v1/product/" +
      product_id +
      "?platform_id=" +
      redux_State_id +
      "&varient_id=" +
      search_variant_id,
  });
  const post_axios = usePostAxios();
  const get_axios = useAxios({ return_obj: true });

  const [images, setimages] = useState([]);

  useEffect(() => {
    setimages(
      product_details?.media?.map((el) => {
        return el?.file;
      }),
    );
  }, [product_details]);

  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [showAddToCart, setShowAddToCart] = useState(false);
  const [selectedTab, setSelectedTab] = useState("");
  const [size_array, setsize_array] = useState([]);
  const [combination_arr, setcombination_arr] = useState([]);
  const [is_fav, setis_fav] = useState(false);
  const [quantity, setquantity] = useState(0);
  const { total_favs, total_cart, qty_changed } = useSelector(
    (state) => state?.user_details,
  );
  const logged_user = redux_State?.token;
  // const logged_user = !((JSON.stringify(redux_State?.user?.id || '')?.includes("device-")));
  const [review_modal, setreview_modal] = useState(false);
  const [trending_prods, settrending_prods] = useState([]);
  const [enquiry_modal, setenquiry_modal] = useState(false);
  const [selected_combination, setselected_combination] = useState([]);
  const b2b_user = redux_State?.user?.role == "b2b";

  const fullDescription =
    product_details?.description ||
    "<div>With its modern, light yet durable and multi-functional design, the Svendborg backpack delivers spacious interiors containing multiple compartments, including a padded protective section for your Laptop/MacBook. Features 2 large separate zipped compartments featuring considered storage areas with an additional zipped pocket on the front. This is complemented by 2 side pockets, comfort padded adjustable shoulder straps and a grab handle. Everything is considered, so you can just get up and go.</div>";
  const truncatedDescription = fullDescription.slice(0, 200) + "   ";
  const [activeTab, setActiveTab] = useState("Description");
  const [e_quantity, sete_quantity] = useState("");
  const [e_description, sete_description] = useState("");
  const [e_clicked, sete_clicked] = useState(false);
  const dispatch = useDispatch();
  const avg_rating =
    product_details?.reviews?.reduce((sum, item) => sum + item.rating, 0) /
    product_details?.reviews?.length;
  const targetRef = useRef(null);

  const handleScroll = () => {
    targetRef.current.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };
  const mainImage =
    images?.length > 0
      ? images[currentImageIndex]
      : product_details?.thumbnail_url
        ? product_details?.thumbnail_url
        : "";

  const desc_obj = {
    Description: product_details?.description ? (
      <div
        dangerouslySetInnerHTML={{ __html: product_details?.description }}
      ></div>
    ) : (
      <div className="text-center">No Description</div>
    ),
  };
  const review_obj = {
    Review: (
      <div className="w-full pb-3">
        {product_details?.reviews?.length > 0 ? (
          <>
            <div className="w-[100%]">
              {/* <div className="text-xs mb-2" dangerouslySetInnerHTML={{ __html: product_details?.description }}></div> */}
              <div className="w-full flex items-center gap-[6px] flex-wrap mb-2">
                {renderStars(parseFloat(avg_rating)?.toFixed(1), 18)}

                <div className="font-bold mt-1">{avg_rating}</div>
                <div className="font-bold mt-1 text-sm text-gray-400 hover:underline cursor-pointer">
                  Based {product_details?.reviews?.length} Reviews
                </div>
              </div>
            </div>
            {product_details?.reviews?.map((el, ind) => {
              return (
                <div
                  key={ind}
                  className="w-full flex justify-between flex-wrap mt-4"
                >
                  <div className="w-full max-h-[70vh] overflow-y-auto">
                    <div className="w-full rounded border border-gray-300 p-4">
                      <div className="w-full flex items-center justify-between flex-wrap">
                        <div className="flex items-center gap-2 text-xs">
                          <div className="bg-gray-400 text-white text-[18px] h-[45px] w-[45px] rounded-full flex items-center justify-center">
                            S
                          </div>
                          <div>
                            {el?.customer_name}
                            <br />
                            {new Date(el?.created_at).toDateString()}
                          </div>
                          <div className="bg-gray-300 p-1 rounded font-semibold text-xs">
                            Verified Purchase
                          </div>
                        </div>
                        {renderStars(parseFloat(el?.rating)?.toFixed(1), 18)}
                      </div>
                      <div className="mt-2 text-xs">
                        <p className="mt-1">{el?.review}</p>
                      </div>
                      <div className="mt-3">
                        <div className="text-xs gap-1 flex items-center">
                          <Image
                            alt="p_thumb"
                            src={camera_icon}
                            height={200}
                            width={200}
                            className="h-[17px] w-[17px]"
                          />
                          Customer Photos ({el?.images?.length})
                        </div>
                        <div className="w-full flex items-center gap-2 mt-1">
                          {el?.images?.length > 0 ? (
                            el?.images?.map((el_img, el_ind) => {
                              return (
                                <Image
                                  alt="p_thumb"
                                  src={el_img}
                                  key={el_ind}
                                  height={200}
                                  width={200}
                                  className="h-[100px] w-[100px]"
                                />
                              );
                            })
                          ) : (
                            <></>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </>
        ) : (
          <div className="text-center">No Reviews</div>
        )}
      </div>
    ),
  };
  const tabContent = {
    ...desc_obj,
    ...review_obj,
  };

  const fav_func = () => {
    if (logged_user) {
      post_axios
        .postData({
          url: "api/v1/add-wishlist",
          body: {
            platform_id: redux_State?.user?.id,
            product_id: product_details?.id,
          },
        })
        .then((res) => {
          // toast.success("Product added to wishlist!");
          setis_fav(true);
          dispatch(settotal_favs(total_favs + 1));
          sessionStorage.setItem("wishlist", "true");
        })
        .catch((err) => {
          console.warn(err);
        });
    } else {
      toast.error("Please login first!");
    }
  };

  const set_fav = () => {
    if (is_fav) {
      post_axios
        .postData({
          url: "api/v1/remove-wishlist",
          body: {
            platform_id: redux_State?.user?.id,
            product_id: product_details?.id,
          },
        })
        .then((res) => {
          setis_fav(false);
          sessionStorage.setItem("wishlist", "false");
          dispatch(settotal_favs(total_favs - 1));
        })
        .catch((err) => {
          console.warn(err);
        });
    } else {
      fav_func();
    }
  };

  const size_ids = size_array?.map((el) => {
    return el.id;
  });
  // const [qty_changed, setqty_changed] = useLocalStorage("qty_changed", "");

  const get_cart_quantity = () => {
    // if (selected_combination?.length > 0) {
    const varient = product_details?.variants?.filter((el) => {
      return array_match(JSON.parse(el?.combination1), selected_combination);
    })[0];
    const varient_id = varient?.id || "";
    if (varient_id) {
      setalert_qty(varient?.stock_quantity);

      post_axios
        .postData({
          url: "api/v1/check-cart-qtn",
          body: {
            platform_id: redux_State_id,
            user_id: redux_State_id,
            product_id: product_details?.id,
            varient_id: varient_id,
          },
        })
        .then((res) => {
          // setproduct_details(res.data);
          setquantity(res.data?.data?.total_qtn);
        })
        .catch((Err) => {
          console.warn(Err);
        });
    }
    // }
  };

  useEffect(get_cart_quantity, [selected_combination, qty_changed]);

  const add_cart = (checkout) => {
    // if(combination_arr?.length>0){
    const cart_func = () => {
      const u_id_obj = JSON.stringify(redux_State?.user?.id)?.includes("device")
        ? {}
        : { user_id: redux_State?.user?.id };
      if (checkout) {
        localStorage.setItem(
          "checkout_product",
          JSON.stringify({
            ...product_details,
            slug: product_id,
            quantity: quantity || 1,
            variants: [{ id: varient_id }],
          }),
        );
        router.push("/checkout");
      } else {
        post_axios
          .postData({
            url: "api/v1/cart/add",
            body: {
              ...u_id_obj,
              platform_id: deviceID,
              // "user_id": redux_State?.user?.id,
              product_id: product_details?.id,
              varient_id,
              quantity: quantity || 1,
            },
          })
          .then((res) => {
            if (res.data.status) {
              setquantity(1);
              dispatch(settotal_cart(total_cart + 1));
              if (is_fav) {
                post_axios
                  .postData({
                    url: "api/v1/remove-wishlist",
                    body: {
                      platform_id: redux_State?.user?.id,
                      product_id: product_details?.id,
                    },
                  })
                  .then((res) => {
                    dispatch(settotal_favs(total_favs - 1));
                    if (checkout) {
                      router.replace("/checkout");
                    } else {
                      // dispatch(setshow_cart(true));

                      setShowAddToCart(!showAddToCart);
                      setIsOpen(false);
                      get_product_details(() => {
                        dispatch(setshow_cart(true));
                      });
                    }
                  })
                  .catch((err) => {
                    console.warn(err);
                  });
              } else {
                // if(!(quantity>1)){
                //     dispatch(setshow_cart(true));
                // }
                // setquantity(quantity|| 1)
                get_product_details(() => {
                  dispatch(setshow_cart(true));
                });
                //
                setShowAddToCart(!showAddToCart);
                setIsOpen(false);
              }
            } else {
              toast.error(res.data.msg);
            }
          })
          .catch((Err) => {
            console.warn(Err);
            toast.error(Err?.response?.data?.msg);
          });
      }
    };
    const varient_id =
      product_details?.variants?.filter((el) => {
        return array_match(JSON.parse(el?.combination1), selected_combination);
      })[0]?.id || "";

    if (product_details?.is_variant) {
      if (varient_id) {
        cart_func();
      } else {
        if (combination_arr?.length > 0) {
          toast.error("This variant is not available!");
        } else {
          toast.error("Please select a variant!");
        }
      }
    } else {
      cart_func();
    }
  };

  const get_cart_val = (varient_id) => {
    setquantity(0);
    post_axios
      .postData({
        url: "api/v1/check-cart-qtn",
        body: {
          platform_id: deviceID,
          user_id: redux_State?.user?.id,
          product_id: product_details?.id,
          varient_id,
        },
      })
      .then((res) => {
        setquantity(res.data.data.total_qtn);
      })
      .catch((Err) => {
        console.warn(Err);
      });
  };

  useEffect(() => {
    if (combination_arr?.length > 0) {
      const variant_exists = product_details?.variants?.filter((el) => {
        return (
          el.combination?.sort((x, y) => x - y).toString() ==
          combination_arr?.sort((x, y) => x - y).toString()
        );
      });
      if (variant_exists?.length > 0) {
        if (variant_exists[0]?.stock_quantity == 0) {
          toast.error("This variant is out of stock!");
        } else {
          const p_images = variant_exists[0]?.images;
          setimages(
            p_images?.length > 0
              ? p_images
              : product_details?.media?.map((el) => {
                  return el?.file;
                }),
          );
          const varient_id = variant_exists[0]?.id || "";
          get_cart_val(varient_id);
        }
      } else {
        // toast.error('This variant is not available!');
      }
    }
    if (product_details?.wishlist) {
      setis_fav(true);
    } else {
      setis_fav(false);
    }
  }, [combination_arr, product_details, qty_changed]);

  useEffect(() => {
    if (s_wishlist == "true" && product_details?.select_varient?.length > 0) {
      setcombination_arr(product_details?.select_varient);
    }
    if (s_wishlist == "true" && product_details?.wishlist == true) {
      setis_fav(true);
    }
    if (search_variant_id) {
      const comb =
        product_details?.variants?.filter((el) => {
          return el.id == search_variant_id;
        })[0]?.combination || [];
      setcombination_arr(comb);
      // get_cart_val(search_variant_id);
    }
    if (product_details?.variants?.length > 0 && !(search_variant_id > 0)) {
      setcombination_arr(product_details?.variants[0]?.combination);
    }
  }, [
    product_details?.select_varient,
    s_wishlist,
    product_details?.wishlist,
    search_variant_id,
  ]);

  const upd_cart = (qty) => {
    const varient_id =
      product_details?.variants?.filter((el) => {
        return array_match(JSON.parse(el?.combination1), selected_combination);
      })[0]?.id || "";
    const u_id_obj = JSON.stringify(redux_State?.user?.id)?.includes("device")
      ? {}
      : { user_id: redux_State?.user?.id };
    const t_cart = total_cart;
    dispatch(settotal_cart(0));

    post_axios
      .postData({
        url: "api/v1/cart/add",
        body: {
          ...u_id_obj,
          platform_id: deviceID,
          // "user_id": redux_State?.user?.id,
          product_id: product_details?.id,
          varient_id: varient_id,
          quantity: qty,
        },
      })
      .then((res) => {
        if (res.data.status) {
          setquantity(qty);
          sessionStorage.setItem("cart_val", qty);
          if (qty == 0) {
            dispatch(settotal_cart(total_cart - 1));
          } else {
            dispatch(settotal_cart(t_cart));
          }
        } else {
          toast.error(res.data?.msg);
        }
      })
      .catch((Err) => {
        console.warn(Err);
        toast.error(Err?.response?.data?.msg);
      });
  };

  const handlePrev = () => {
    setCurrentImageIndex((prevIndex) =>
      prevIndex === 0 ? images.length - 1 : prevIndex - 1,
    );
  };

  const handleNext = () => {
    setCurrentImageIndex((prevIndex) =>
      prevIndex == images.length - 1 ? 0 : prevIndex + 1,
    );
  };
  // const redux_state = useSelector(state => state?.user_details?.user_detail);

  const get_products = () => {
    if (
      product_details?.categories?.length > 0 &&
      product_details?.categories[0]?.id
    ) {
      // https://truebuymart-backend.eighteenpixels.in/api/v1/product?trending=true&platform_id=3
      // get_axios.refetch("api/v1/product?trending=true&platform_id=" + redux_State_id).then((res) => {
      get_axios
        .refetch(
          "api/v1/product?category_id=" +
            product_details?.categories[0]?.id +
            "&platform_id=" +
            redux_State_id,
        )
        .then((res) => {
          settrending_prods(res.data.products);
        })
        .catch((err) => {
          console.warn(err);
        });
    }
  };

  const create_enquiry = () => {
    post_axios
      ?.postData({
        url: "api/v1/enquiry/add",
        body: {
          user_id: redux_State_id,
          quantity: e_quantity,
          desciption: e_description,
        },
      })
      .then((res) => {
        toast.success(res.data.msg);
        setenquiry_modal(false);
        router.push("/enquiries");
      })
      .catch((Err) => {
        console.warn(Err);
      });
  };

  useEffect(get_products, [product_details]);

  const get_product_details = (func, cart_func) => {
    dispatch(setloading(true));
    get_axios
      .refetch(
        "api/v1/product/" +
          product_id +
          "?platform_id=" +
          redux_State_id +
          (search_variant_id ? "&varient_id=" + search_variant_id : ""),
      )
      .then((res) => {
        dispatch(setloading(false));
        setproduct_details(res.data);
        if (!search_variant_id) {
          setquantity(res.data?.cart_data?.total_qtn);
          setalert_qty(res.data?.quantity);
        }
        if (func) {
          func();
        }
        if (cart_func) {
          cart_func(res.data?.quantity);
        }
      })
      .catch((Err) => {
        dispatch(setloading(false));
        console.warn(Err);
      });
  };

  useEffect(get_product_details, [search_variant_id, qty_changed]);

  const breadcrumbItems = [
    { label: "Products", href: "/products" },
    { label: product_details?.id ? product_details?.categories[0]?.name : "" },
  ];

  return (
    <>
      <Breadcrumb items={breadcrumbItems} />
      <div className="w-full flex flex-col justify-between lg:flex-row py-6  px-3 lg:px-[50px] mx-auto overflow-hidden">
        {product_details?.id > 0 && (
          <>
            {/* LEFT: Product Images */}
            <div className="lg:w-[38%] w-full ">
              {/* {qty_changed} */}
              <div className="relative flex justify-start md:justify-center sm:justify-center">
                <div className="hidden lg:block ">
                  <ReactImageMagnify
                    {...{
                      smallImage: {
                        alt: "Zoomable product image",
                        isFluidWidth: false,
                        src: mainImage,
                        width: 400,
                        height: 400,
                      },
                      largeImage: {
                        src: mainImage,
                        width: 1200,
                        height: 1200,
                      },
                      enlargedImageContainerDimensions: {
                        width: "200%",
                        height: "100%",
                      },
                      smallImageclassName: "object-contain",
                      enlargedImagePosition: "right",
                      enlargedImageContainerClassName:
                        "w-full h-full bg-gray-50 object-contain",
                    }}
                  />
                </div>
                <div className="flex justify-center-safe mx-auto">
                  <Image
                    src={mainImage}
                    alt="mainImage"
                    width={300}
                    height={300}
                    className="block lg:hidden w-[300px] h-[300px] object-cover"
                  />
                </div>
                {images?.length > 1 ? (
                  <>
                    <button
                      onClick={handlePrev}
                      className="cursor-pointer absolute top-1/2 -left-4 transform -translate-y-1/2 bg-white p-2 rounded-full shadow"
                    >
                      <MdChevronLeft />
                    </button>
                    <button
                      onClick={handleNext}
                      className="cursor-pointer absolute top-1/2 -right-4 transform -translate-y-1/2 bg-white p-2 rounded-full shadow"
                    >
                      <MdChevronRight />
                    </button>
                  </>
                ) : (
                  <></>
                )}
              </div>

              <div className="flex gap-4 mt-4">
                {images?.length > 0 &&
                  images.map((img, idx) => (
                    <Image
                      key={idx}
                      src={img}
                      alt={`Thumbnail ${idx}`}
                      width={100}
                      height={100}
                      className={`cursor-pointer border h-[130px] object-contain ${
                        idx === currentImageIndex
                          ? "border-red-500"
                          : "border-transparent"
                      } rounded-lg`}
                      onClick={() => setCurrentImageIndex(idx)}
                    />
                  ))}
              </div>

              {/* {
                (Object.keys(tabContent)?.length > 0) ?
                  <div className="col-span-2 mt-8 w-full hidden md:block">
                    <div className="flex gap-8 border-b">
                      {Object.keys(tabContent).map((tab) => (
                        <button
                          key={tab}
                          className={`pb-2 font-medium text-base transition cursor-pointer ${activeTab === tab
                            ? "border-b-2 border-[var(--base-color)] text-[var(--base-color-hover)]"
                            : "text-gray-600"
                            }`}
                          onClick={() => setActiveTab(tab)}
                        >
                          {tab}
                        </button>
                      ))}
                    </div>
                    <div className="mt-6 text-sm text-gray-700 space-y-4 whitespace-pre-line">
                      {tabContent[activeTab]}
                    </div>
                  </div>
                  :
                  <></>
              } */}
            </div>

            {/* MIDDLE: Product Details */}
            <div className="lg:w-[38%] lg:pl-2 w-full space-y-2 text-sm flex flex-col mt-4 md:mt-0">
              {/* Status */}
              <p className="text-xs text-red-500 font-medium flex items-center gap-2">
                {!(product_details?.quantity > 0) ? (
                  <b>OUT OF STOCK</b>
                ) : (
                  <>
                    <span>⚡ {randomTwoDigit} Customers Ordered</span>
                    <span>•</span>
                    <div className="flex items-center gap-2 mt-[2.5px]">
                      <FaEye />{" "}
                      <span>{randomTwoDigit} Active View In This Item</span>
                    </div>
                  </>
                )}
              </p>

              {/* Title */}
              <h1 className="text-2xl font-bold text-gray-900">
                {product_details?.title}
              </h1>

              {/* Price and Discount */}

              <div className="flex items-center gap-2 justify-between">
                {b2b_user ? (
                  <></>
                ) : (
                  <div className="flex space-x-2 justify-center items-center">
                    <p className="text-xl font-semibold text-gray-800">
                      {formatINR(product_details?.price)}
                    </p>
                    <p className="text-sm text-gray-400 line-through">
                      {formatINR(product_details?.compare_price)}
                    </p>
                  </div>
                )}

                {
                  // (product_details?.reviews?.length > 0) ?

                  <div className="flex items-center gap-2 text-yellow-500 text-sm">
                    {renderStars(parseFloat(avg_rating)?.toFixed(1), 18)}
                    <span className="text-gray-600 text-xs">
                      {product_details?.reviews?.length} Reviews
                    </span>
                  </div>
                  // :
                  // <></>
                }
              </div>

              {/* <div>
              <span className="bg-red-100 text-[var(--base-color-active)] text-xs font-medium px-2 py-0.5 rounded">
                20% off
              </span>
            </div> */}

              {/* Short Description */}
              <div
                dangerouslySetInnerHTML={{
                  __html: product_details?.description?.slice(0, 150) + "...",
                }}
                className="text-xs text-gray-600 leading-relaxed"
              ></div>
              <div
                onClick={() => {
                  handleScroll();
                }}
                className="text-xs text-gray-600 hover:text-[var(--base-color)] w-[70px] font-bold leading-relaxed mt-[-8px] mb-[10px] cursor-pointer"
              >
                Read More
              </div>
              {product_details?.attributes?.length > 0 && (
                <div className="flex flex-col w-full">
                  {product_details?.attributes?.map((el, ind) => {
                    return (
                      <div key={ind} className="w-full flex flex-col">
                        <div className="w-[100%] text-[20px] text-[#232323]">
                          {el?.name}
                        </div>
                        <div className="w-full flex gap-2 my-2">
                          {el?.values?.map((elem, indi) => {
                            console.warn(selected_combination);

                            const same_row =
                              selected_combination?.length > 0
                                ? selected_combination.every((item) =>
                                    el?.values
                                      ?.map((li_el) => {
                                        return li_el.id;
                                      })
                                      .includes(item),
                                  )
                                : false;
                            const disabled = same_row
                              ? false
                              : product_details?.variants?.filter((li) => {
                                  const containsAll =
                                    selected_combination?.length > 0
                                      ? selected_combination.every((item) =>
                                          JSON.parse(li.combination1).includes(
                                            item,
                                          ),
                                        ) &&
                                        JSON.parse(li.combination1).includes(
                                          elem.id,
                                        )
                                      : true;
                                  return containsAll;
                                })?.length == 0 ||
                                product_details?.variants?.filter((li) => {
                                  const containsAll =
                                    selected_combination?.length > 0
                                      ? selected_combination.every((item) =>
                                          JSON.parse(li.combination1).includes(
                                            item,
                                          ),
                                        ) &&
                                        JSON.parse(li.combination1).includes(
                                          elem.id,
                                        )
                                      : true;
                                  return containsAll;
                                })[0].stock_quantity == 0;

                            const selected = selected_combination.includes(
                              elem.id,
                            );

                            return (
                              <div
                                onClick={() => {
                                  if (selected) {
                                    console.warn("Selected=>");

                                    setselected_combination(
                                      selected_combination?.filter((li_el) => {
                                        return li_el != elem.id;
                                      }),
                                    );
                                  } else {
                                    if (!disabled) {
                                      if (same_row) {
                                        console.warn("Same row=>");
                                        const same_row_id =
                                          selected_combination?.filter(
                                            (si_li) => {
                                              return el?.values
                                                ?.map((li_el) => {
                                                  return li_el.id;
                                                })
                                                ?.includes(si_li);
                                            },
                                          )[0];
                                        setselected_combination([
                                          ...selected_combination?.filter(
                                            (li_el) => {
                                              return li_el != same_row_id;
                                            },
                                          ),
                                          elem?.id,
                                        ]);
                                      } else {
                                        setselected_combination([
                                          ...selected_combination,
                                          elem.id,
                                        ]);
                                      }
                                    }
                                  }
                                }}
                                style={{
                                  opacity: disabled ? 0.5 : 1,
                                  backgroundColor: selected ? "#ec4429" : "",
                                  color: selected ? "#fff" : "",
                                }}
                                key={indi}
                                className="cursor-pointer text-[#ec4429] hover:text-[#fff] border border-[#ec4429] hover:bg-[#ec4429] rounded-md p-1 px-3"
                              >
                                {elem?.name}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* CTA Buttons */}

              <div
                className={
                  "flex gap-4 " +
                  (!(product_details?.quantity > 0) ? "flex-end" : "")
                }
              >
                {quantity > 0 ? (
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => {
                        if (quantity > 0) {
                          upd_cart(quantity - 1);
                        }
                      }}
                      className="px-3 py-1 text-sm rounded cursor-pointer"
                    >
                      <MdRemove />
                    </button>
                    <span className="text-sm">{quantity}</span>
                    <button
                      onClick={() => {
                        upd_cart(quantity + 1);
                      }}
                      className="px-3 py-1 text-sm rounded cursor-pointer"
                    >
                      <MdAdd />
                    </button>
                  </div>
                ) : (b2b_user ? true : product_details?.quantity > 0) ? (
                  <button
                    onClick={() => {
                      if (b2b_user) {
                        setenquiry_modal(true);
                      } else {
                        add_cart();
                      }
                    }}
                    className="w-[150px] bg-[var(--base-color)] text-center cursor-pointer text-white py-2 rounded hover:bg-[var(--base-color-hover)] transition text-sm font-medium"
                  >
                    {b2b_user ? (
                      "ENQUIRE NOW"
                    ) : (
                      <div className="flex justify-center items-center gap-2">
                        <CiShoppingCart size={22} />
                        ADD TO CART
                      </div>
                    )}
                  </button>
                ) : (
                  <></>
                )}
                {!b2b_user && (
                  <>
                    {product_details?.quantity > 0 ? (
                      <button
                        onClick={() => {
                          get_product_details(
                            () => {},
                            (qty) => {
                              // alert(qty);
                              if (qty > 0) {
                                add_cart(true);
                              }
                            },
                          );
                        }}
                        className="w-[150px] border border-[var(--base-color)] cursor-pointer text-[var(--base-color)] py-2 rounded hover:bg-red-50 transition text-sm font-medium"
                      >
                        BUY NOW
                      </button>
                    ) : (
                      <></>
                    )}
                    {is_fav ? (
                      <button
                        onClick={set_fav}
                        className="ml-4 border rounded-[100%] h-[35px] w-[35px] flex items-center justify-center bg-[var(--base-color) hover:text-[var(--base-color-active)] hover:bg-[var(--base-color)] text-xl cursor-pointer"
                      >
                        <FaHeart className="bg-[var(--base-color)" />
                      </button>
                    ) : (
                      <button
                        onClick={set_fav}
                        className="ml-4 border rounded-[100%] h-[35px] w-[35px] flex items-center justify-center hover:bg-[var(--base-color)] hover:text-[var(--base-color-active)] text-xl cursor-pointer"
                      >
                        <CiHeart />
                      </button>
                    )}
                  </>
                )}
              </div>

              {
                /* Urgency Stock Info */
              }
              {alert_qty < 10 && alert_qty > 0 ? (
                <>
                  <p className="text-xs text-[var(--base-color)] font-medium">
                    Please Hurry! Only {alert_qty} left in Stock!
                  </p>
                  <div className="w-full bg-gray-200 h-2 rounded">
                    <div className="bg-[var(--base-color)] h-2 w-1/3 rounded"></div>
                  </div>
                </>
              ) : (
                ""
              )}

              {/* Product Info */}
              <div className="mt-4">
                <h2 className="font-semibold mb-2 text-sm">
                  Product Information
                </h2>
                <ul className="bg-gray-50 p-4 rounded text-xs text-gray-700 space-y-1">
                  <div
                    dangerouslySetInnerHTML={{
                      __html: product_details?.technical_detail,
                    }}
                  ></div>
                  {/* <li>• Morem ipsum dolor</li>
                <li>• Morem ipsum dolor</li>
                <li>• Morem ipsum dolor</li>
                <li>• Morem ipsum dolor</li>
                <li>• Morem ipsum dolor</li> */}
                </ul>
              </div>

              {/* Secure Checkout Icons */}
              <div className="mt-4">
                <h3 className="font-medium mb-1 text-sm">Secure Checkout</h3>
                <div className="flex gap-4 items-center">
                  <Image
                    src="/assets/images/payments/visa.png"
                    alt="Visa"
                    width={40}
                    height={20}
                  />
                  <Image
                    src="/assets/images/payments/upi.png"
                    alt="UPI"
                    width={40}
                    height={20}
                  />
                  <Image
                    src="/assets/images/payments/gpay.png"
                    alt="GPay"
                    width={40}
                    height={20}
                  />
                </div>
              </div>

              {/* Share Icons */}
              <div className="mt-4">
                <h3 className="font-medium mb-1 text-sm">Share It</h3>
                <div className="flex gap-4 text-lg text-gray-600">
                  <a
                    href={
                      "https://linkedin.com/shareArticle?url=" +
                      window.location.href
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <FaLinkedinIn />
                  </a>
                  <a
                    href={
                      "https://facebook.com/sharer/sharer.php?u=" +
                      window.location.href
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <FaFacebookF />
                  </a>
                  <a
                    href={
                      "https://twitter.com/intent/tweet?url=" +
                      window.location.href
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <FaSquareXTwitter />
                  </a>
                  <a
                    href={"https://wa.me/?text=" + window.location.href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <FaWhatsapp />
                  </a>
                </div>
              </div>
              {Object.keys(tabContent)?.length > 0 ? (
                <div className="col-span-2 mt-8 w-full block md:hidden">
                  <div className="flex gap-8 border-b">
                    {Object.keys(tabContent).map((tab) => (
                      <button
                        key={tab}
                        className={`pb-2 font-medium text-base transition cursor-pointer ${
                          activeTab === tab
                            ? "border-b-2 border-[var(--base-color)] text-[var(--base-color-hover)]"
                            : "text-gray-600"
                        }`}
                        onClick={() => setActiveTab(tab)}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>
                  <div className="mt-6 text-sm text-gray-700 space-y-4 whitespace-pre-line">
                    {tabContent[activeTab]}
                    {/* <p>
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nunc
                  vulputate libero et velit interdum...
                </p> */}
                  </div>
                </div>
              ) : (
                <></>
              )}
            </div>

            <div className="w-full lg:w-[20%] p-2">
              <div className="w-full flex items-center justify-center flex-col bg-[#F8F8F8] p-3 gap-2 py-4">
                <Image
                  src={product_details?.brand?.logo}
                  className="w-[70%] h-auto object-contain max-h-[150px] cursor-pointer"
                  alt="phylips"
                  height={1000}
                  width={1000}
                  onClick={() => {
                    router.push("/brands/" + product_details?.brand?.slug);
                  }}
                />
                {renderStars(
                  parseFloat(product_details?.brand?.rating)?.toFixed(1),
                  18,
                )}

                {/* <button
                  onClick={() => {
                    router.push("/brands/" + product_details?.brand?.id);
                  }}
                  className="cursor-pointer text-[var(--base-color)] px-6 py-1 mt-3 rounded hover:bg-red-50 transition text-sm font-medium"
                >
                  View Products
                </button> */}
              </div>
              <div className="w-full rounded-lg flex items-center mt-[30px] justify-center flex-col bg-[#F8F8F8] p-3 gap-2 py-4">
                <div className="text-[17px] font-semibold w-full flex flex-wrap">
                  Relevant Products
                  <div className="w-full">
                    <div className="h-[1px] w-[50px] border-b border-[#ED4228]"></div>
                  </div>
                </div>
                <div className="w-full mt-2">
                  <div className="w-full flex flex-col h-[60vh] overflow-y-auto">
                    {trending_prods?.length > 0 &&
                      trending_prods?.map((el, ind) => {
                        return (
                          <Link
                            onClick={() => {
                              // setQuery('');
                            }}
                            href={"/products/" + el?.slug}
                            key={ind}
                            className="cursor-pointer border-b border-[#ddd] pb-3 mb-3 w-full flex items-center gap-3 text-[14px]"
                          >
                            <Image
                              src={el?.thumbnail_src || el?.thumbnail_url}
                              // src={'https://truebymart.s3.ap-south-1.amazonaws.com/uploads/placeholder.svg'}
                              alt="filter"
                              width={500}
                              height={500}
                              className="h-[70px] object-contain w-[50px]"
                            />
                            <div>
                              {el?.title?.slice(0, 12) + "..."}
                              <br />
                              {b2b_user ? (
                                <></>
                              ) : (
                                <span className="text-[#ED4228]">
                                  {"Rs " + el?.base_price}
                                  &nbsp; &nbsp;
                                  <span className="text-[9px] text-gray-400 line-through">
                                    {formatINR(el?.compare_price)}
                                  </span>
                                </span>
                              )}
                            </div>
                          </Link>
                        );
                      })}
                  </div>
                </div>
              </div>
            </div>

            <Enquiry_Form
              enquiry_modal={enquiry_modal}
              onClose={() => {
                setenquiry_modal(false);
              }}
              product_id={product_details?.id}
              product_name={product_details?.title}
              product_image={mainImage}
            />
          </>
        )}
      </div>
      {Object.keys(tabContent)?.length > 0 ? (
        <div
          ref={targetRef}
          className="col-span-2 mt-8 w-full hidden md:block py-6  px-3 lg:px-[50px] mx-auto "
        >
          <div className="flex gap-8 border-b">
            {Object.keys(tabContent).map((tab) => (
              <button
                key={tab}
                className={`pb-2 font-medium text-base transition cursor-pointer ${
                  activeTab === tab
                    ? "border-b-2 border-[var(--base-color)] text-[var(--base-color-hover)]"
                    : "text-gray-600"
                }`}
                onClick={() => setActiveTab(tab)}
              >
                {tab}
              </button>
            ))}
          </div>
          <div className="mt-6 text-sm text-gray-700 space-y-4 whitespace-pre-line">
            {tabContent[activeTab]}
          </div>
        </div>
      ) : (
        <></>
      )}
    </>
  );
}
