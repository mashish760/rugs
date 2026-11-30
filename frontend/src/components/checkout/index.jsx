"use client";
import { useEffect, useState } from "react";
import { FaCreditCard, FaTruck } from "react-icons/fa";
import { MdLocationPin } from "react-icons/md";
import AddressGroup from "./AddressGroup";
import OptionGroup from "./OptionGroup";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { useAxios, usePostAxios } from "../../apis";
import { settotal_cart } from "../../redux_prog/slices/userSlice";
import Checkout_Form from "./Checkout_Form";
import { format_amount } from "../../utilities";
import { toast } from "react-toastify";
import { setshow_cart } from "../../redux_prog/slices/cartSlice";

const addresses = Array(4).fill({
  label: "New Home",
  address: "Horem ipsum dolor sit amet, consectetur adipisci",
  pin: "000000",
  phone: "+91-1234567890",
});

const Checkout = () => {
  const post_axios = usePostAxios();
  const get_axios = useAxios({ return_obj: true });
  const [usePoints, setUsePoints] = useState(false);
  const [useWallet, setUseWallet] = useState(false);
  const redux_State = useSelector((state) => state?.user_details?.user_detail);
  const [cart_data, setcart_data] = useState({});
  const [calculation_obj, setcalculation_obj] = useState({});
  const router = useRouter();
  const dispatch = useDispatch();
  const { total_favs, total_cart } = useSelector((state) => state?.user_details);
  const l_p_data = localStorage.getItem('checkout_product');
  const [click_func, setclick_func] = useState(() => { });
  const [couponCode, setcouponCode] = useState('');
  const [c_input, setc_input] = useState('')
  const [selected_payment, setselected_payment] = useState('razorpay');

  const get_fetch_calculation = (sel_payment, shippingAddressId, walletDeduction, wallet_data, couponCode) => {
    const w_obj = walletDeduction ? { walletDeduction } : {};
    const pm_obj = (sel_payment?.toLowerCase() == "cod") ? { payment_mode: "COD" } : {};
    const ps_obj = (sel_payment?.toLowerCase() != 'cod') ? { payment_status: "Paid" } : {};
    const said_obj = shippingAddressId ? { shippingAddressId } : {};
    const l_p_data = localStorage.getItem('checkout_product');
    const l_data = JSON.parse(l_p_data);
    if (redux_State?.token) {
      post_axios.postData({
        body: {
          // ...w_obj,
          ...pm_obj,
          ...ps_obj,
          ...said_obj,
          productId: l_data?.id || undefined,
          variantId: l_data?.variants[0]?.id || undefined,
          singleProduct: l_data?.id ? true : undefined,
          couponCode: couponCode || undefined
        }, url: "api/v1/order/fetch-calculation"
      }).then((res) => {
        setcalculation_obj({
          ...res.data.data,
          orderPrice: res.data?.data?.orderPrice ? res.data?.data?.orderPrice : (l_p_data && (JSON.parse(l_p_data)?.id > 0)) ? parseFloat(JSON.parse(l_p_data)?.price) : res.data?.data?.orderPrice
        });
      }).catch((Err) => {
        setcouponCode('');
        console.warn(Err);
      })
    }
    else {
      setcalculation_obj({
        // ...res.data.data,
        orderPrice: (l_p_data && (JSON.parse(l_p_data)?.id > 0)) ? parseFloat(JSON.parse(l_p_data)?.price) : 0
      });
    }
  };

  const get_cart = () => {
    dispatch(setshow_cart(false));
    if (l_p_data && (JSON.parse(l_p_data)?.id > 0)) {
      const l_data = JSON.parse(l_p_data);
      get_axios.refetch("api/v1/product/" + l_data?.id + "?platform_id=" + redux_State?.user?.id + (l_data?.variants[0]?.id ? "&varient_id=" + l_data?.variants[0]?.id : '')).then((res) => {
        if (res?.data?.quantity > 0) {
          setcart_data({
            cart: [{
              ...l_data,
              out_of_stock: false,
              product_id: l_data?.id,
              quantity: 1,
              total_amount: l_data?.price,
              unit_amount: l_data?.price,
            }], total_cart_amount: l_data?.price
          });
        }
        else {
          router.back();
        }
      }).catch((err) => {
        console.warn(err);
      })



    }
    else {
      const u_id_query = JSON.stringify(redux_State?.user?.id)?.includes('device') ? "?platform_id=" + redux_State?.user?.id : '?user_id=' + redux_State?.user?.id;
      get_axios.refetch('api/v1/cart/view' + u_id_query).then((res) => {
        if ((res.data?.cart?.length > 0)) {
          if (res.data?.cart?.filter((el) => {
            return el?.out_of_stock == true;
          })?.length > 0) {
            router.back();
          }
          else {
            setcart_data(res.data);
            dispatch(settotal_cart(res.data?.cart?.length));
          }
        }
        else {
          router.replace("/");
        }
      }).catch((err) => {
        console.warn(err);
      });
    }
  };

  useEffect(() => {
    get_cart();
    get_fetch_calculation();
  }, [total_cart, l_p_data, redux_State?.token]);

  return (
    <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-4 lg:p-14 bg-gray-50 min-h-screen">
      {/* Left Section */}
      <Checkout_Form
        couponCode={couponCode}
        selected_payment={selected_payment}
        setselected_payment={setselected_payment}
        setclick_func={setclick_func}
        cart_data={cart_data}
        calculation_obj={calculation_obj}
        get_fetch_calculation={get_fetch_calculation}
      />

      <div className="bg-white rounded-lg shadow p-4 space-y-4 w-full max-w-sm">

        <h2 className="text-lg font-bold border-l-4 border-[var(--base-color)] pl-2">
          Checkout
        </h2>

        {
          (cart_data?.cart?.length > 0) &&
          cart_data?.cart?.map((el, index) => {
            return (
              <Link key={index} href={"/products/" + el.slug} className="cursor-pointer">
                <div className="flex items-start gap-4 mb-2">
                  <Image
                    // src="/assets/images/products/2.png"
                    src={el?.thumbnail_url}
                    alt="Product"
                    className="w-16 h-16 object-contain rounded"
                    width={64}
                    height={64}
                  />
                  <div className="flex-1 my-auto">
                    <p className="text-sm font-medium truncate text-wrap">{el?.title?.slice(0, 38) + ".."}</p>
                    <p className="text-sm font-semibold text-gray-800">
                      {format_amount(el?.total_amount)} x {el?.quantity}
                    </p>
                  </div>
                </div>
              </Link>
            )
          }
          )
        }


        <hr className="border-t border-gray-200" />

        {/* Price Breakdown */}
        <div className="text-sm text-gray-700 space-y-2">
          <div className="flex justify-between">
            <span>Sub Total</span>
            <span>
              Rs. {redux_State?.token ? format_amount(calculation_obj?.subTotal) : format_amount(cart_data?.total_cart_amount)}
            </span>
          </div>
          {
            (calculation_obj?.couponDiscount?.amount > 0) ?
              <div className="flex justify-between">
                <span>Coupon</span>
                <span>- Rs. {format_amount(calculation_obj?.couponDiscount?.amount)}</span>
              </div>
              :
              ''
          }
          <div className="flex justify-between">
            <span>Tax</span>
            <span>Rs. {format_amount(calculation_obj?.totalTax)}</span>
          </div>

          <div className="flex justify-between">
            <span>Shipping</span>
            <span>
              Rs. {format_amount(calculation_obj?.shippingCharges)}
            </span>
          </div>
          {/* Points */}
          {/* <div className="flex justify-between items-start">
            <div>
              <p>Points</p>
              <div className="flex items-center gap-2">
                <p className="text-[10px] text-gray-500">
                  Would you like to pay using points?
                </p>
                <span>
                  <input
                    type="checkbox"
                    checked={usePoints}
                    className="bg-[var(--base-color)] accent-[var(--base-color)] cursor-pointer"
                    onChange={() => setUsePoints(!usePoints)}
                  />
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span>-Rs.100</span>
            </div>
          </div> */}

          {/* Wallet */}
          {/* <div className="flex justify-between items-start">
            <div>
              <p>Wallet Balance</p>
              <div className="flex items-center gap-2">
                <p className="text-[10px] text-gray-500">
                  Would you like to pay using wallet?
                </p>
                <span>
                  <input
                    type="checkbox"
                    checked={useWallet}
                    onChange={() => setUseWallet(!useWallet)}
                    className="bg-[var(--base-color)] accent-[var(--base-color)] cursor-pointer"
                  />
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span>-Rs.90</span>
            </div>
          </div> */}
        </div>

        {/* Coupon Input */}
        <div className="flex border border-gray-300 rounded overflow-hidden w-full">
          <input
            type="text"
            placeholder="Enter Coupon"
            className="flex-1 px-3 py-2 text-sm outline-none"
            value={c_input}
            onChange={(e) => {
              setc_input(e.target.value);
              setcouponCode('');
            }}
          />
          <button onClick={() => {
            if (redux_State?.token) {
              if (c_input && !couponCode) {
                setcouponCode(c_input)
              }
              else {
                setc_input('');
                setcouponCode('');
                toast.error('Please enter the coupon code!');
              }
            }
            else {
              toast.error('Please login!')
            }
          }} className="bg-[var(--base-color)] cursor-pointer text-white px-4 text-sm font-medium hover:bg-[var(--base-color-hover)]">
            {couponCode ? 'Remove' : 'Apply'}
          </button>
        </div>

        <hr className="border-t border-gray-200" />

        {/* Total */}
        <div className="flex justify-between text-base font-semibold">
          <span>Total</span>
          <span>Rs. {
            redux_State?.token ?
              format_amount(calculation_obj?.orderPrice) :
              format_amount(cart_data?.total_cart_amount)
          }</span>
        </div>

        {/* Place Order */}
        <button
          onClick={() => {
            if (redux_State?.token ? calculation_obj?.orderPrice : false) {
              click_func()
            }
            else {
              router.push("/sign-in");
            }
          }}
          className="w-full bg-[var(--base-color)] cursor-pointer text-white py-2 rounded hover:bg-[var(--base-color-hover)] font-semibold"
        >
          Place Order
        </button>
      </div>
    </section>
  );
};

export default Checkout;
