"use client";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { FaTimes, FaTrash } from "react-icons/fa";
import { MdAdd, MdRemove } from "react-icons/md";
import { useAxios, usePostAxios } from "../../apis";
import { useDispatch, useSelector } from "react-redux";
import { deviceID, setqty_changed, settotal_cart, settotal_favs } from "../../redux_prog/slices/userSlice";

import { useEffect, useState } from "react";
import { format_amount, formatINR } from "../../utilities";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import Not_Found from "../../utilities/Not_Found";
import { setshow_cart } from "../../redux_prog/slices/cartSlice";
import { setloading } from "../../redux_prog/slices/loaderSlice";
import { useLocalStorage } from "../../hooks/useLocalStorage"

const CartDrawer = ({ onClose, cartItems = [] }) => {
  const { show_cart } = useSelector((state) => state?.cart_data);

  // const [qty_changed, setqty_changed] = useLocalStorage("qty_changed", "");
  const isOpen = show_cart;
  const router = useRouter();

  const total = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const freeShippingThreshold = 3000;
  const { total_favs, total_cart, qty_changed } = useSelector((state) => state?.user_details);

  const get_axios = useAxios({ return_obj: true });
  const post_axios = usePostAxios();
  const redux_State = useSelector((state) => state?.user_details?.user_detail);
  const dispatch = useDispatch();
  const [cart_data, setcart_data] = useState({});

  const get_cart = () => {
    
    dispatch(setloading(true));
    const u_id_query = JSON.stringify(redux_State?.user?.id)?.includes('device') ? "?platform_id=" + redux_State?.user?.id : '?user_id=' + redux_State?.user?.id;
    console.log("???????????????????????????",u_id_query)
    get_axios.refetch('api/v1/cart/view' + u_id_query).then((res) => {
      dispatch(setloading(false));
      if ((res.data?.cart?.length > 0)) {
        setcart_data(res.data);
        dispatch(settotal_cart(res.data?.cart?.length));
      }
      else {
        dispatch(settotal_cart(0));
        setcart_data([]);

        // router.replace("/");
      }
    }).catch((err) => {
      dispatch(setloading(false));
      console.warn(err);
    });
  };

  const logged_user = !((JSON.stringify(redux_State?.user?.id || '')?.includes("device-")));

  const upd_cart = (qty, item) => {
    const u_id_obj = (JSON.stringify(redux_State?.user?.id))?.includes('device') ? {} : { "user_id": redux_State?.user?.id };
    post_axios.postData({
      url: "api/v1/cart/add",
      body: {
        ...u_id_obj,
        "platform_id": redux_State?.user?.id,
        product_id: item?.product_id,
        varient_id: item?.variant?.id,
        quantity: qty
      }
    }).then((res) => {
      // setquantity(qty);
      // if (get_cart) {
      // dispatch(settotal_cart(0));
      // setqty_changed(qty_changed == 'true' ? 'false' : 'true');
      dispatch(setqty_changed(qty_changed ? false : true))
      // sessionStorage.setItem('qty_changed',(sessionStorage.getItem('qty_changed')=='true')?'false':'true')
      get_cart();
      // }
    }).catch((Err) => {
      // console.warn(Err);
      toast.error(Err.response?.data?.msg || "Error")

    })
  };

  const fav_func = (data) => {
    if (logged_user) {
      post_axios.postData({
        url: "api/v1/add-wishlist",
        body: {
          "platform_id": redux_State?.user?.id,
          "product_id": data?.product_id,
          // "varient_id": data?.variant?.id
          // "combination_value": data?.combination_value
        }
      }).then((res) => {
        // toast.success("Product added to wishlist!");
        dispatch(settotal_favs(total_favs + 1));
        dispatch(settotal_cart(total_cart - 1));
        upd_cart(0, data);
      }).catch((err) => {
        console.warn(err);
        toast.error(err.response?.data?.msg || "Error")
      });
    }
    else {
      toast.error('Please login first to add wishlist!');
    }
  };

  useEffect(() => {
    if (isOpen) {
      get_cart();
    }
  }, [isOpen, total_cart]);




  return (
    <AnimatePresence>
      {isOpen && (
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
              Shopping Cart
            </h2>
            <button
              onClick={onClose}
              className="text-gray-500 cursor-pointer hover:text-red-500 transition-colors duration-200 rounded-full p-2 focus:outline-none focus:ring-2 focus:ring-red-200"
              aria-label="Close cart"
            >
              <FaTimes size={18} />
            </button>
          </div>

          {/* Free Shipping Progress */}


          {/* Cart Items */}
          <div className="p-4 space-y-4 max-h-[68vh] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent transition-all">
            {(
              (cart_data?.cart?.length > 0) ?
                cart_data?.cart.map((item, idx) => (
                  <div
                    key={idx}
                    className="w-full flex gap-3 items-center justify-between border border-amber-100 rounded-lg p-2 bg-white/90 shadow-sm hover:shadow-md transition-shadow duration-200"
                  >
                    {/* <Link href={`/products/${item.id}`}> */}
                    <Image
                      src={item.thumbnail_url}
                      alt="Product"
                      className="w-16 h-16 object-contain rounded"
                      width={64}
                      height={64}
                    // alt={item.title}
                    // width={60}
                    // height={60}
                    // className="cursor-pointer object-contain rounded-md w-[70px] h-auto border border-amber-100 bg-gray-50"
                    />
                    {/* </Link> */}
                    <div className="flex-1 text-left w-[60%]">
                      <Link href={`/products/${item.slug}`}>
                        <div className="text-red-500 text-xs font-bold">
                          {item?.out_of_stock ? 'OUT OF STOCK' : ''}
                        </div>
                        <h4 className="text-sm font-medium truncate">
                          {item.title?.slice(0, 30)}
                        </h4>
                        <p className="text-sm font-semibold text-gray-700">
                          {formatINR(item?.total_amount)}
                        </p>
                      </Link>

                      <div className="flex items-center gap-2 mt-1">
                        <button
                          onClick={() => {
                            if (item?.quantity > 0) {
                              upd_cart(item?.quantity - 1, item)
                            }
                          }}
                          className="text-red-500 cursor-pointer bg-red-50 rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-100 transition-colors duration-150">
                          <MdRemove />
                        </button>
                        <span className="text-sm">{item.quantity}</span>
                        <button
                          onClick={() => {
                            upd_cart(item?.quantity + 1, item)
                          }}
                          className="text-red-500 cursor-pointer bg-red-50 rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-100 transition-colors duration-150">
                          <MdAdd />
                        </button>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        upd_cart(0, item);
                      }}
                      className="text-gray-400 cursor-pointer hover:text-red-500 transition-colors duration-150 rounded-full p-2">
                      <FaTrash />
                    </button>
                  </div>
                ))
                :
                <Not_Found heading={'Your cart is empty!'} />
            )}
          </div>

          {/* Footer */}
          <div className="absolute bottom-0 left-0 right-0 border-t border border-amber-100 bg-white/95 p-4 space-y-2 shadow-lg transition-all">
            <p className="text-sm text-gray-600">
              Shipping and taxes are calculated at checkout.
            </p>
            <div className="flex justify-between text-base font-semibold">
              <span>Total :</span>
              <span className="text-[#f44336]">
                Rs. {cart_data?.total_cart_amount ? format_amount(cart_data?.total_cart_amount) : '0.00'}
              </span>
            </div>
            <div
              onClick={() => {
                if (cart_data?.cart?.length > 0) {
                  if (cart_data?.cart?.filter((el) => {
                    return el?.out_of_stock == true;
                  })?.length > 0) {
                    toast.error('Some of the products are out of stock!');
                  }
                  else {
                    localStorage.removeItem('checkout_product');
                    // router.push("/checkout");
                    window.location.href = process.env.HOME_URL + "/checkout";
                  }
                }
              }}
              style={{ opacity: (cart_data?.cart?.length > 0) ? 1 : 0.6 }}
              className="flex justify-center w-full cursor-pointer bg-[#f44336] hover:bg-[#d32f2f] text-white py-2 rounded font-medium transition-colors duration-200 shadow"
            >
              Checkout
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CartDrawer;
