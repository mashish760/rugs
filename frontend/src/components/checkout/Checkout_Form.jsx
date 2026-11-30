"use client";
import { useEffect, useState } from "react";
import { FaCreditCard, FaTruck } from "react-icons/fa";
import { MdLocationPin } from "react-icons/md";
import AddressGroup from "./AddressGroup";
import OptionGroup from "./OptionGroup";
import { useRouter, useSearchParams } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { get_pincode_details_api, useAxios, usePostAxios } from "../../apis";
// import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "react-toastify";
// import { useDispatch, useSelector } from "react-redux";
import { useRazorpay } from "react-razorpay";
import CryptoJS from "crypto-js";
import { decryptRazorpayKey, format_amount, formatINR } from "../../utilities";
import { deviceID, setuser_detail } from "../../redux_prog/slices/userSlice";
import CountryDropdown from "../profile/CountryDropdown";
import InputBox from "../../utilities/InputBox";
import loader_gif from "../../../public/assets/images/loading_gif.gif";
import Image from "next/image";
import cod_icon from "../../../public/assets/images/cod.png";
import wallet_icon from "../../../public/assets/images/wallet.png";
import razorpay_icon from "../../../public/assets/images/Razorpay-Logo.jpg";

const Checkout_Form = ({ couponCode, cart_data, get_fetch_calculation, calculation_obj, setclick_func, selected_payment, setselected_payment, }) => {

    const post_axios = usePostAxios();
    const get_axios = useAxios({ return_obj: true });

    const [selectedShipping, setSelectedShipping] = useState(0);
    const [selectedBilling, setSelectedBilling] = useState(0);
    const [deliveryOption, setDeliveryOption] = useState("standard");
    const [paymentMethod, setPaymentMethod] = useState("razorpay");
    const redux_State = useSelector((state) => state?.user_details?.user_detail);
    const redux_State_id = redux_State?.user?.id;
    const redux_State_token = useSelector((state) => state?.user_details?.user_detail?.token);
    const [isEmailMeChecked, setIsEmailMeChecked] = useState(true);
    const [date_clicked, setdate_clicked] = useState(false);
    const [loading, setloading] = useState(false);
    const [user_addresses, setuser_addresses] = useState([]);
    const [selected_address, setselected_address] = useState({});
    const [selected_bill_address, setselected_bill_address] = useState({});
    const router = useRouter();
    const searchParams = useSearchParams();
    const address_id = searchParams.get('address_id');
    // const razor_pay_key = `rzp_test_gaKKZcWxHKSt6E`;
    // const razor_pay_key = process.env.RAZORPAY_KEY;
    const l_p_data = localStorage.getItem('checkout_product');

    const [create_billing_address, setcreate_billing_address] = useState(false);
    const [wallet_data, setwallet_data] = useState(0);
    const [errors, seterrors] = useState({});
    const [razor_pay_key, setrazor_pay_key] = useState(process.env.RAZORPAY_KEY);
    // const [razor_pay_key, setrazor_pay_key] = useState('rzp_live_RkLbPuGhR36vVb');
    // const [failed_api, setfailed_api] = useState(0);
    const setfailed_api = (val) => {
        localStorage.setItem('failed_api', val);
    };

    const get_wallet = () => {
        if (redux_State?.token) {
            get_axios.refetch('api/v1/wallet-balance').then((res) => {
                if (res.status) {
                    setwallet_data(parseFloat(res.data?.balance));
                }
            }).catch((err) => {
                console.warn(err);
            })
        }
    };

    let razorpayInstance;

    const { error, isLoading, Razorpay } = useRazorpay();

    const handlePayment_Razorpay = () => {
        console.log("razor_pay_key",razor_pay_key);
        
        // alert(calculation_obj?.orderPrice);
        if ((typeof window != "undefined") && window.Razorpay) {
            const options = {
                key: razor_pay_key,
                amount: ((selected_payment == "razorpay") ? calculation_obj?.orderPrice : (calculation_obj?.orderPrice - wallet_data)) * 100,
                // currency: 'INR',
                name: "TrueBuy Mart",
                description: "Test Transaction",
                // image: { logo },
                // order_id: 'order_9A33XWu170gUtm',
                handler: async function (response) {
                    if (response.razorpay_payment_id) {
                        place_order(response.razorpay_payment_id);
                    }
                    else {
                        place_order();
                    }
                },
                prefill: {
                    name: "TrueBuy Mart",
                    email: redux_State?.user?.email || "Dbramante@example.com",
                    contact: redux_State?.user?.mobile_number || "0",
                },
                notes: {
                    address: "TrueBuy Mart Corporate Office",
                },
                theme: {
                    color: "#61dafb",
                },
                // ondismiss: function () {
                //   console.warn("Payment popup closed by user");
                //   // Handle any rollback if needed
                // }
                // method: {
                //   card: selected_payment == "card",
                //   upi: selected_payment == "upi", // Enable UPI
                //   netbanking: false,
                //   wallet: false
                // }
            };

            razorpayInstance = new Razorpay(options);
            razorpayInstance.open();
            razorpayInstance.on('payment.failed', function (response) {
                const failed_api = localStorage.getItem('failed_api');

                if (failed_api > 0) {
                    setfailed_api(0)
                }
                else {
                    setfailed_api(failed_api + 1)
                    place_order();
                }
            });
        }
    };

    const get_address = () => {
        if (redux_State?.token) {
            get_axios.refetch('api/v1/user-address?user_id=' + redux_State_id).then((res) => {
                setuser_addresses(res?.data?.user_address);
                if (selected_address?.id) {
                }
                else {
                    setselected_address(res?.data?.user_address?.filter((el) => {
                        return el.default == 1;
                    })[0]);
                }
            }).catch((Err) => {
                console.warn(Err);
            });
        }
    };

    const get_razorpay_key = () => {
        if (redux_State?.token) {
            post_axios.postData({ url: "api/v1/setting/razorpay-key", body: {} }).then((res) => {
                // const dec_key = decryptRazorpayKey(res.data.key, process.env.CRYPTO_PRIVATE_KEY.replace(/\\n/g, "\n"));
                // console.log();
                
                setrazor_pay_key(dec_key);
            }).catch((err) => {
                console.warn(err);
            });
        }
    };

    useEffect(() => {
        get_address();
        get_wallet();
        get_razorpay_key();
    }, []);

    const dispatch = useDispatch();
    const [address_flag, setaddress_flag] = useState(false);
    const [countries, setcountries] = useState([{ name: "Other" }]);
    const [cities, setcities] = useState([{ name: "Other" }]);
    const [states, setstates] = useState([{ name: "Other" }]);
    const [other_country_flag, setother_country_flag] = useState(false);
    const [other_state_flag, setother_state_flag] = useState(false);
    const [other_city_flag, setother_city_flag] = useState(false);
    const [add_address_flag, setadd_address_flag] = useState(false);
    const [address_form_loading, setaddress_form_loading] = useState(false);
    const [billing_shipping_same, setbilling_shipping_same] = useState(true);
    const [billing_address_comp, setbilling_address_comp] = useState(false);
    const [shipping_label, setshipping_label] = useState('');
    const [pin_code_data, setpin_code_data] = useState({});
    const [shipping_address, setshipping_address] = useState({
        country: "",
        first_name: "",
        last_name: "",
        address: "",
        aportment: "",
        pincode: "",
        city: "",
        phone_number: redux_State?.user?.mobile_number,
        state: "",
        email: redux_State?.user?.email
    });

    const { email, country, first_name, last_name, company, address, aportment, pincode, city, phone_number, state } = shipping_address;

    const state_api = useAxios({ url: "admin/state-list/" + ((countries?.length > 0) ? countries?.filter((el) => { return el.name == ((pin_code_data?.length > 0) && (pin_code_data[0]?.PostOffice?.length > 0) ? pin_code_data[0]?.PostOffice[0]?.Country : '') })[0]?.id : '') });
    const city_api = useAxios({ url: "admin/city-list/" + ((states?.length > 0) ? states?.filter((el) => { return el.name == ((pin_code_data?.length > 0) && (pin_code_data[0]?.PostOffice?.length > 0) ? pin_code_data[0]?.PostOffice[0]?.State : '') })[0]?.id : "") });
    const country_api = useAxios({ url: "admin/country-list" });

    useEffect(() => {
        if (state_api?.data?.data?.state?.length > 0) {
            const state_res = state_api?.data;
            setstates([
                ...state_res.data.state,
                {
                    name: 'Other'
                }
            ]);
        }
    }, [state_api?.data]);

    useEffect(() => {
        if (city_api?.data?.data?.state?.length > 0) {
            setcities([
                ...city_api?.data.data.state,
                {
                    name: 'Other'
                }
            ]);
        }
    }, [city_api?.data]);

    useEffect(() => {
        get_pincode_details_api(pincode).then((res) => {
            // pincode_api?.refetch();
            if (res.data?.length > 0) {
                setpin_code_data(res.data);
                upd_shipping_address({
                    ...shipping_address,
                    city: res.data[0]?.PostOffice[0]?.District,
                    country: res.data[0]?.PostOffice[0]?.Country,
                    state: res.data[0]?.PostOffice[0]?.State,
                });
            }
        }).catch((err) => {
            console.warn(err);
        });
    }, [pincode]);

    useEffect(() => {
        if (pin_code_data?.length > 0) {
            state_api?.refetch();
            city_api?.refetch();
        }
    }, [pin_code_data]);

    useEffect(() => {
        if (country_api?.data?.data?.country?.length > 0) {
            setcountries([...country_api.data.data.country,
            {
                name: 'Other'
            }]);
        }
    }, [country_api?.data]);

    const upd_shipping_address = (val_obj) => {
        setshipping_address({
            ...shipping_address,
            ...val_obj
        });
        seterrors({});
    };

    const place_order = (utr) => {
        setloading(true);

        const wallet_deduction_obj = (selected_payment == "wallet") ? { wallet_deduction: (calculation_obj?.orderPrice > wallet_data) ? wallet_data : calculation_obj?.orderPrice } : {}

        if ((l_p_data && (JSON.parse(l_p_data)?.id > 0))) {
            single_order_place(utr)
        }
        else {
            post_axios.postData({
                body: {
                    "source": "web",
                    "payment_status": (selected_payment?.toLowerCase() == "cod") ? "COD" : (((selected_payment == "wallet") && (calculation_obj?.orderPrice > wallet_data)) && utr) ? "Paid" : (((selected_payment == "wallet") && (calculation_obj?.orderPrice > wallet_data)) && !utr) ? "fail" : (((selected_payment == "wallet") && (calculation_obj?.orderPrice <= wallet_data))) ? "Paid" : utr ? "Paid" : "fail",
                    "billing_address": selected_bill_address?.id || selected_address?.id,
                    "shiping_address": selected_address?.id,
                    // "payment_status": 'success',
                    "order_type": (((selected_payment == "wallet") && (calculation_obj?.orderPrice > wallet_data)) && utr) ? "success" : (((selected_payment == "wallet") && (calculation_obj?.orderPrice > wallet_data)) && !utr) ? "fail" : (((selected_payment == "wallet") && (calculation_obj?.orderPrice <= wallet_data))) ? "success" : utr ? "success" : (selected_payment?.toLowerCase() == "cod") ? "success" : "fail",
                    "payment_mode": ((selected_payment == "wallet") && (calculation_obj?.orderPrice > wallet_data)) ? 'Wallet + Razorpay' : selected_payment,
                    "utr_number": utr || undefined,
                    couponCode: couponCode || undefined,
                    ...wallet_deduction_obj
                },
                url: "api/v1/order/create"
            }).then((res) => {

                if (res.data.status) {
                    if (((selected_payment == 'wallet') && (calculation_obj?.orderPrice > wallet_data)) || (selected_payment == "razorpay")) {
                        if (utr) {
                            toast("Successfully placed order!", {
                                type: "success"
                            });
                            router.replace("/order-confirmation?id=" + res.data?.data?.id);
                        }
                    }
                    else {
                        toast("Successfully placed order!", {
                            type: "success"
                        });
                        router.replace("/order-confirmation?id=" + res.data?.data?.id);
                    }
                }
                else {
                    toast(res.data?.msg || "Some error occured!", {
                        type: "error"
                    });
                }
                setloading(false);
            }).catch((err) => {
                console.warn(err);
                toast(err.response?.data?.msg || "Some error occured!", {
                    type: "error"
                });
                // router.replace("/order-details");
                setloading(false);
            });
        }

    };

    const single_order_place = (utr) => {
        const l_p_data = localStorage.getItem('checkout_product');
        const l_data = JSON.parse(l_p_data);
        const wallet_deduction_obj = (selected_payment == "wallet") ? { wallet_deduction: (calculation_obj?.orderPrice > wallet_data) ? wallet_data : calculation_obj?.orderPrice } : {}


        const api_payload = {
            product_id: l_data?.id,
            varient_id: l_data?.variants[0]?.id || undefined,
            total_qtn: 1,
            "source": "web",
            "payment_status": (selected_payment?.toLowerCase() == "cod") ? "COD" : (((selected_payment == "wallet") && (calculation_obj?.orderPrice > wallet_data)) && utr) ? "Paid" : (((selected_payment == "wallet") && (calculation_obj?.orderPrice > wallet_data)) && !utr) ? "fail" : (((selected_payment == "wallet") && (calculation_obj?.orderPrice <= wallet_data))) ? "Paid" : utr ? "Paid" : "fail",
            "billing_address": selected_bill_address?.id || selected_address?.id,
            "shiping_address": selected_address?.id,
            // "payment_status": 'success',
            "order_type": (((selected_payment == "wallet") && (calculation_obj?.orderPrice > wallet_data)) && utr) ? "success" : (((selected_payment == "wallet") && (calculation_obj?.orderPrice > wallet_data)) && !utr) ? "fail" : (((selected_payment == "wallet") && (calculation_obj?.orderPrice <= wallet_data))) ? "success" : utr ? "success" : (selected_payment?.toLowerCase() == "cod") ? "success" : "fail",
            "payment_mode": ((selected_payment == "wallet") && (calculation_obj?.orderPrice > wallet_data)) ? 'Wallet + Razorpay' : selected_payment,
            "utr_number": utr || undefined,
            couponCode: couponCode || undefined,
            ...wallet_deduction_obj
        };

        post_axios.postData({ body: api_payload, url: "api/v1/order/single-product-order" }).then((res) => {
            if (res.data.status) {
                localStorage.removeItem("checkout_product")
                if (((selected_payment == 'wallet') && (calculation_obj?.orderPrice > wallet_data)) || (selected_payment == "razorpay")) {
                    if (utr) {
                        toast("Successfully placed order!", {
                            type: "success"
                        });
                        router.replace("/order-confirmation?id=" + res.data?.data?.id);
                    }
                }
                else {
                    toast("Successfully placed order!", {
                        type: "success"
                    });
                    router.replace("/order-confirmation?id=" + res.data?.data?.id);
                }
            }
            else {
                toast(res.data?.msg || "Some error occured!", {
                    type: "error"
                });
            }
            setloading(false);
        }).catch((err) => {
            console.warn(err);
            toast(err.response?.data?.msg || "Some error occured!", {
                type: "error"
            });
            // router.replace("/order-details");
            setloading(false);
        });
    };

    const [otp_verfied, setotp_verfied] = useState(false);
    const [otp, setotp] = useState('');
    const [email_phone, setemail_phone] = useState('');
    const [otp_sent, setotp_sent] = useState(false);
    const [timeLeft, setTimeLeft] = useState(0); // 10 minutes = 600 seconds

    useEffect(() => {
        const wallet_deduction = (selected_payment == "wallet") ? (calculation_obj?.subTotal > wallet_data) ? wallet_data : calculation_obj?.orderPrice : '';
        get_fetch_calculation(selected_payment, selected_address?.id, wallet_deduction, wallet_data, couponCode);
    }, [selected_payment, selected_address, wallet_data, cart_data, couponCode]);

    const check_shipping_availibility = (el) => {
        const l_p_data = localStorage.getItem('checkout_product');
        const l_data = JSON.parse(l_p_data);
        post_axios.postData({
            url: "api/v1/check-shipping-availability",
            body: {
                productId: l_data?.id || undefined,
                variantId: l_data?.variants[0]?.id || undefined,
                singleProduct: l_data?.id ? true : false,
                userAddressId: el.id, cod: (selected_payment?.toLowerCase() == 'cod') ? 1 : 0,
                // couponCode: couponCode || undefined
            }
        })
            .then((res) => {
                // setshipping_label(res.data?.data?.data?.estimated_delivery_days ? "in " + res.data?.data?.data?.estimated_delivery_days + " days" : 'Shipping not available!');
                setshipping_label(res.data?.data?.data?.estimated_delivery_days ? res.data?.data?.data?.courier_name : 'Shipping not available!');
            }).catch((Err) => {
                console.warn(Err);
            })
    };

    useEffect(() => {
        if (selected_address?.id > 0) {
            check_shipping_availibility(selected_address);
        }
    }, [selected_address, selected_payment]);

    useEffect(() => {
        setclick_func(() => () => {
            if (shipping_label !== 'Shipping not available!') {
                toast.error(`We can't deliver your order here!`);
            }
            else {
                if (selected_address?.first_name) {
                    if (selected_payment?.toLowerCase() == "cod") {
                        place_order();
                    }
                    else if (selected_payment == 'wallet') {
                        if ((calculation_obj?.orderPrice > wallet_data)) {
                            // handlePayment_Razorpay();
                        }
                        else {
                            place_order();
                        }
                    }
                    else {
                        // handlePayment_Razorpay();
                    }
                }
                else {
                    toast.error("Please add a shipping address");
                }
            }
        })
    }, [calculation_obj, wallet_data, selected_payment, selected_address, selected_bill_address, shipping_label]);

    useEffect(() => {
        if (timeLeft <= 0) return;
        const timer = setInterval(() => {
            setTimeLeft((prevTime) => prevTime - 1);
        }, 1000);

        return () => clearInterval(timer); // cleanup on unmount
    }, [timeLeft]);

    const formatTime = (seconds) => {
        const minutes = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    };

    const send_otp = () => {
        if (timeLeft == 0) {
            if (!otp_verfied) {
                post_axios.postData({
                    url: "api/v1/send-otp",
                    body: {
                        emailOrPhone: email_phone,
                        type: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email_phone) ? "email" : "phone",
                        platformId: deviceID
                    }
                }).then((res) => {
                    if (res.data?.status) {
                        toast.success('OTP Sent Successfully!');
                        setotp_sent(true);
                        setTimeLeft(150)
                    }
                }).catch((err) => {
                    console.warn(err);
                })
            }
        }
    };

    const verify_otp = () => {
        const type = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email_phone) ? "email" : "phone";
        post_axios.postData({
            url: "api/v1/login",
            body: {
                emailOrPhone: email_phone,
                type,
                otp,
                platformId: deviceID,
                role: "b2c",
                source: "Web"
            }
        }).then((res) => {
            if (res.data?.status) {
                toast.success('OTP Verified Successfully!');
                setotp_verfied(true);
                dispatch(setuser_detail({
                    ...res.data.data,
                    user: {
                        role: "b2c",
                        ...res.data?.data?.user
                    },
                    token: "Bearer " + res.data.data.token
                }));
                // if (type == 'email') {
                //     upd_shipping_address({
                //         email: email_phone
                //     });
                // }
                // else {
                //     upd_shipping_address({
                //         phone_number: email_phone
                //     });
                // }
                // window.location.reload();
            }
            else {
                toast.error(res.data.msg)
            }
        }).catch((err) => {
            console.warn(err);
            toast.error(err.response?.data?.msg)

        })
    };

    return redux_State_token ? (
        <div className="lg:col-span-2 space-y-6">
            {/* Shipping Address */}
            <AddressGroup
                icon={<MdLocationPin />}
                title="Shipping Address"
                selected={selected_address}
                onChange={setselected_address}
            />

            {/* Billing Address */}
            <AddressGroup
                icon={<MdLocationPin />}
                title="Billing Address"
                selected_shipping_address={selected_address}
                selected={selected_bill_address}
                onChange={setselected_bill_address}
                no_add_btn={true}
            />

            {/* Delivery Options */}
            {
                selected_address ?
                    <OptionGroup
                        icon={<FaTruck />}
                        title="Delivery Options"
                        options={[
                            {
                                value: "standard",
                                label: calculation_obj?.appliedShippingCharge?.charge_name ? calculation_obj?.appliedShippingCharge?.charge_name+": "+formatINR(calculation_obj?.appliedShippingCharge?.price):'',
                                note: shipping_label ? '7 to 8 days' : "",
                            }
                        ]}
                        selected={deliveryOption}
                        onChange={setDeliveryOption}
                    />
                    :
                    <></>
            }
            {/* Payment Options */}
            <OptionGroup
                icon={<FaCreditCard />}
                title="Payment Options"
                grid
                options={[
                    {
                        value: "cod", label: 'COD',
                        icon: <Image
                            alt="cod"
                            width={1000}
                            height={1000}
                            src={cod_icon}
                            className="h-[35px] w-[35px] mr-0 "
                        />
                    },
                    {
                        value: "razorpay", label: 'Razorpay', icon:
                            <Image
                                alt="cod"
                                width={1000}
                                height={1000}
                                src={razorpay_icon}
                                className="h-[35px] w-[120px] mr-0 "
                            />
                    },
                    {
                        value: "wallet",
                        note: ((selected_payment == "wallet") && (calculation_obj?.orderPrice > wallet_data)) ? "Insufficient Balance (Balance amount will be paid via RAZORPAY)" : "",
                        label: "Wallet (" + format_amount(wallet_data) + "INR)",
                        icon: <Image
                            alt="cod"
                            width={1000}
                            height={1000}
                            src={wallet_icon}
                            className="h-[35px] w-[35px] mr-0 "
                        />
                    },
                    // { value: "card", label: "Credit Card" },
                ]}
                selected={selected_payment}
                onChange={setselected_payment}
            />
        </div>
    )
        :
        <div className="lg:col-span-2 max-h-[190px] bg-[#fff] p-4 shadow rounded-lg">
            <div className="flex flex-col gap-2">
                <div className="flex flex-row justify-between items-center">
                    <h6 className="font-avenir text-[16px] uppercase text-tertiary font-bold">
                        Contact {!otp_verfied && <span className="text-xs">
                            (Please verify before continuing)
                        </span>}
                    </h6>
                </div>
                <div
                    className="relative"
                >
                    <input
                        value={email_phone}
                        onChange={(e) => {
                            setemail_phone(e.target.value);
                            setotp_sent(false);
                            setotp('');
                            setotp_verfied(false);
                            setTimeLeft(0);
                        }}
                        type="text"
                        id="email"
                        name="email"
                        placeholder="Email/Phone"
                        className="flex-grow bg-[transparent] border border-1 border-[#ccc] mt-1 block w-full px-4 h-[50px] border rounded-sm focus:outline-none focus:ring-0.5 focus:ring-[#D9D9D9] font-avenir text-[16px] text-tertiary"
                    />
                    <button
                        style={{ opacity: (timeLeft == 0) ? 1 : 0.6 }}
                        // onClick={otp_sent ? resend_otp : send_otp}
                        onClick={send_otp}
                        className={
                            (otp_verfied ?
                                "border border-1 border-black border-[green] bg-[green] text-white " :
                                "border border-1 border-black border-black bg-white text-black ") +
                            " cursor-pointer rounded px-2 py-1 absolute top-[30%] right-[10px] font-bold text-xs uppercase"}>
                        {otp_verfied ? "Verified" : otp_sent ? ((timeLeft == 0) ? `Resend` : `Resend (in ${formatTime(timeLeft)})`) : 'Send OTP'}
                    </button>
                </div>
                {
                    otp_sent && !otp_verfied &&
                    <div
                        className={"relative opacity-" + (otp_sent ? '100' : '50')}
                    >
                        <input
                            value={otp}
                            onChange={(e) => {
                                setotp(e.target.value);
                            }}
                            disabled={!otp_sent}
                            type="text"
                            id="otp"
                            name="otp"
                            placeholder="OTP"
                            className="flex-grow bg-[transparent] border border-1 border-[#ccc] mt-1 block w-full px-4 h-[50px] border rounded-sm focus:outline-none focus:ring-0.5 focus:ring-[#D9D9D9] font-avenir text-[16px] text-tertiary"
                        />
                        <button
                            onClick={verify_otp}
                            disabled={!otp_sent}
                            className={
                                (otp_verfied ?
                                    "border-1 border-[green] bg-[green] text-white " :
                                    "border border-1 border-black bg-white text-black ") +
                                " cursor-pointer uppercase rounded px-2 py-1 absolute top-[30%] right-[10px] font-bold text-xs"
                            }>
                            {otp_verfied ? 'Verfied' : 'Verify'}
                        </button>
                    </div>
                }
            </div>
            {/* <div className="w-full">
                <div className="flex flex-col gap-4">
                    <h6 className="font-avenir text-[16px] text-tertiary font-bold mb-2">
                        {'Add address'}
                    </h6>
                    <div className="w-full">
                        <InputBox
                            value={pincode}
                            onChange={(e) => {
                                upd_shipping_address({
                                    pincode: e.target.value
                                });
                            }}
                            type="number"
                            id="postalCode"
                            name="postalCode"
                            placeholder="Postal Code"
                            error={errors?.pincode}
                            className="flex-grow mt-1 block w-full px-4 h-[50px] border rounded-sm focus:outline-none focus:ring-0.5 focus:ring-[#D9D9D9] font-avenir text-[16px] text-tertiary"
                        />
                    </div>
                    {
                        other_country_flag ?
                            <InputBox
                                value={country}
                                onChange={(e) => {
                                    upd_shipping_address({
                                        country: e.target.value
                                    });
                                }}
                                suffix={<span
                                    style={{
                                        cursor: "pointer"
                                    }}
                                    onClick={() => {
                                        setother_country_flag(false)
                                    }}>
                                    &times;
                                </span>}
                                type="text"
                                id="country"
                                name="country"
                                placeholder="Country/Region"
                                className="flex-grow mt-1 block w-full px-4 h-[50px] border rounded-sm focus:outline-none focus:ring-0.5 focus:ring-[#D9D9D9] font-avenir text-[16px] text-tertiary"
                                error={errors?.country}
                            />
                            :
                            <CountryDropdown label={'Country/Region'} options={countries} value={country}
                                onChange={(e) => {
                                    if (e.target.value == 'Other') {
                                        setother_country_flag(true)
                                    }
                                    else {
                                        upd_shipping_address({
                                            country: e.target.value,
                                            state: e.target.value != country ? '' : state,
                                            city: e.target.value != country ? '' : city
                                        });
                                        //   get_states(countries?.filter((el) => { return el.name == e.target.value })[0]?.id);
                                    }
                                }} />
                    }

                    <div className="w-full flex flex-row justify-between items-center gap-2">
                        <div className="w-1/2">
                            <InputBox
                                value={first_name}
                                onChange={(e) => {
                                    upd_shipping_address({
                                        first_name: e.target.value
                                    })
                                }}
                                type="text"
                                id="first_Name"
                                name="first_Name"
                                placeholder="First Name"
                                className="flex-grow mt-1 block w-full px-4 h-[50px] border rounded-sm focus:outline-none focus:ring-0.5 focus:ring-[#D9D9D9] font-avenir text-[16px] text-tertiary"
                                error={errors?.first_name}
                            />
                        </div>
                        <div className="w-1/2">
                            <InputBox
                                value={last_name}
                                onChange={(e) => {
                                    upd_shipping_address({
                                        last_name: e.target.value
                                    })
                                }}
                                type="text"
                                id="last_Name"
                                name="last_Name"
                                placeholder="Last Name"
                                className="flex-grow mt-1 block w-full px-4 h-[50px] border rounded-sm focus:outline-none focus:ring-0.5 focus:ring-[#D9D9D9] font-avenir text-[16px] text-tertiary"
                                error={errors?.last_name}
                            />
                        </div>
                    </div>
                    <InputBox
                        value={aportment}
                        onChange={(e) => {
                            upd_shipping_address({
                                aportment: e.target.value
                            })
                        }}
                        type="text"
                        id="aportment"
                        name="aportment"
                        placeholder="Apartment, suite, etc (optional)"
                        className="flex-grow mt-1 block w-full px-4 h-[50px] border rounded-sm focus:outline-none focus:ring-0.5 focus:ring-[#D9D9D9] font-avenir text-[16px] text-tertiary"
                        error={errors?.aportment}
                    />
                    <InputBox
                        value={address}
                        onChange={(e) => {
                            upd_shipping_address({
                                address: e.target.value
                            })
                        }}
                        type="text"
                        id="address"
                        name="address"
                        placeholder="Address"
                        className="flex-grow mt-1 block w-full px-4 h-[50px] border rounded-sm focus:outline-none focus:ring-0.5 focus:ring-[#D9D9D9] font-avenir text-[16px] text-tertiary"
                        error={errors?.address}
                    />
                    <InputBox
                        value={email}
                        onChange={(e) => {
                            upd_shipping_address({
                                email: e.target.value
                            })
                        }}
                        type="text"
                        id="email"
                        name="Email"
                        placeholder="Email"
                        className="flex-grow mt-1 block w-full px-4 h-[50px] border rounded-sm focus:outline-none focus:ring-0.5 focus:ring-[#D9D9D9] font-avenir text-[16px] text-tertiary"
                        error={errors?.email}
                    />

                    <div className="w-full flex flex-row justify-between items-center gap-2">

                        <div className="w-full">
                            <InputBox
                                value={phone_number}
                                onChange={(e) => {
                                    upd_shipping_address({
                                        phone_number: e.target.value
                                    })
                                }}
                                type="number"
                                id="phone_number"
                                name="phone_number"
                                placeholder="Phone"
                                className="flex-grow mt-1 block w-full px-4 h-[50px] border rounded-sm focus:outline-none focus:ring-0.5 focus:ring-[#D9D9D9] font-avenir text-[16px] text-tertiary"
                                error={errors?.phone_number}
                            />
                        </div>
                    </div>
                    <div className="w-full flex flex-row justify-between items-center gap-2">
                        <div className="w-1/2">
                            {
                                other_state_flag ?
                                    <InputBox
                                        value={state}
                                        onChange={(e) => {
                                            upd_shipping_address({
                                                state: e.target.value
                                            });
                                        }}
                                        suffix={<span
                                            style={{
                                                cursor: "pointer"
                                            }}
                                            onClick={() => {
                                                setother_state_flag(false)
                                            }}>
                                            &times;
                                        </span>}
                                        type="text"
                                        id="state"
                                        name="state"
                                        placeholder="State"
                                        className="flex-grow mt-1 block w-full px-4 h-[50px] border rounded-sm focus:outline-none focus:ring-0.5 focus:ring-[#D9D9D9] font-avenir text-[16px] text-tertiary"
                                        error={errors?.state}
                                    />
                                    :
                                    <CountryDropdown label={'State'} options={states} value={state} onChange={(e) => {
                                        if (e.target.value == "Other") {
                                            setother_state_flag(true);
                                        }
                                        else {
                                            upd_shipping_address({
                                                city: e.target.value == state ? city : "",
                                                state: e.target.value,
                                            });
                                            // get_cities(states?.filter((el) => { return el.name == e.target.value })[0]?.id);
                                        }
                                    }} />
                            }
                        </div>
                        <div className="w-1/2">
                            {
                                other_city_flag ?
                                    <InputBox
                                        value={city}
                                        onChange={(e) => {
                                            upd_shipping_address({
                                                city: e.target.value
                                            });
                                        }}
                                        suffix={<span
                                            style={{
                                                cursor: "pointer"
                                            }}
                                            onClick={() => {
                                                setother_city_flag(false)
                                            }}>
                                            &times;
                                        </span>}
                                        type="text"
                                        id="city"
                                        name="city"
                                        placeholder="City"
                                        className="flex-grow mt-1 block w-full px-4 h-[50px] border rounded-sm focus:outline-none focus:ring-0.5 focus:ring-[#D9D9D9] font-avenir text-[16px] text-tertiary"
                                        error={errors?.city}
                                    />
                                    :
                                    <CountryDropdown label={'City'} options={cities} value={city} onChange={(e) => {
                                        if (e.target.value == "Other") {
                                            setother_city_flag(true);
                                        }
                                        else {
                                            upd_shipping_address({
                                                city: e.target.value
                                            });
                                        }
                                    }} />
                            }

                        </div>
                    </div>
                    <div className="w-full flex items-center justify-end gap-2">
                        <button
                            onClick={() => {
                                setuser_addresses(user_addresses?.map((li, index) => {
                                    return {
                                        ...li,
                                        edit_flag: false
                                    }
                                }));
                                setadd_address_flag(false);
                                //   setmodal_box(false);
                            }}
                            style={{
                                padding: "10px",
                                backgroundColor: "#fff",
                                color: "var(--base-color)",
                                border: "1px solid var(--base-color)",
                                cursor: "pointer"
                            }}>
                            Close
                        </button>
                        <button
                            style={{
                                padding: "10px",
                                backgroundColor: "var(--base-color)",
                                color: "#fff",
                                cursor: "pointer"
                            }}

                            onClick={() => {
                                toast.error("Please verify email or phone number first!");
                            }}
                        >
                            {
                                loading ?
                                    <Image
                                        src={loader_gif}
                                        style={{
                                            height: "23px",
                                            width: "23px"
                                        }}
                                        alt='loader'
                                    />
                                    :
                                    shipping_address?.id ? "Update" : "Add"}
                        </button>
                    </div>
                </div>
            </div> */}
        </div>
};

export default Checkout_Form