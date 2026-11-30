"use client";

import Image from "next/image";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import Link from "next/link";
import FancyLink from "../../common/FancyLink";
import { email_regex } from "../../../utilities";
import { deviceID, settotal_cart, settotal_favs, setuser_detail } from "../../../redux_prog/slices/userSlice";
import { useAxios, usePostAxios } from "../../../apis";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { useDispatch } from "react-redux";
import { useEffect, useState } from "react";

const LoginSchema = Yup.object().shape({
    //   email: Yup.string().email("Invalid email").required("Email is required"),
    //   password: Yup.string().min(6, "Too short").required("Password is required"),
});

export default function OTP_SignIn() {
    const { postData, data, loading, error } = usePostAxios();
    const router = useRouter();
    const dispatch = useDispatch();
    const [role, setrole] = useState('b2c');
    const get_Axios = useAxios({ return_obj: true });
    const [timeLeft, setTimeLeft] = useState(0);
    const [otp_verfied, setotp_verfied] = useState(false);
    const [otp_sent, setotp_sent] = useState(false);
    const [email_phone, setemail_phone] = useState('');
    const post_axios = usePostAxios();
    const [otp, setotp] = useState('');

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
                role,
                platformId: deviceID,
                source: "Web"
            }
        }).then((res) => {
            if (res.data?.status) {
                toast.success('OTP Verified Successfully!');
                setotp_verfied(true);
                dispatch(setuser_detail({
                    ...res.data.data,
                    user: {
                        role,
                        ...res.data?.data?.user
                    },
                    token: "Bearer " + res.data.data.token
                }));
                get_Axios
                    .refetch(
                        "api/v1/cart/view?user_id=" + res.data?.data?.user?.id,
                        "Bearer " + res.data.data.token
                    )
                    .then((res) => {
                        dispatch(settotal_cart(res.data?.cart?.length));
                    })
                    .catch(console.warn);

                // Fetch wishlist
                get_Axios
                    .refetch(
                        "api/v1/get-wishlist?platform_id=" +
                        res.data?.data?.user?.id,
                        "Bearer " + res.data.data.token
                    )
                    .then((res) => {
                        dispatch(settotal_favs(res.data.data?.length));
                    })
                    .catch(console.warn);
                router.push("/");
            }
            else {
                toast.error(res.data.msg)
            }
        }).catch((err) => {
            console.warn(err);
            toast.error(err.response?.data?.msg)

        })
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-white">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl w-full p-6 sm:flex sm:justify-center">
                {/* Left Illustration */}
                <div className="hidden md:flex justify-center items-center">
                    <Image
                        src="/assets/images/illustration/sign-in.png"
                        alt="Login Illustration"
                        width={400}
                        height={400}
                        className="object-contain"
                    />
                </div>

                {/* Right Form */}
                <div className="bg-[#f9f9f9] rounded p-8 w-full max-w-md shadow">
                    <h2 className="text-xl font-semibold text-gray-800 mb-1">
                        Welcome to TrueBuy Mart
                    </h2>
                    <p className="text-sm text-gray-500 mb-6">Log In Your Account</p>
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2 cursor-pointer">
                            <label htmlFor="retail">Retail User</label>
                            <input id="retail" type="radio" className="mt-[2px] cursor-pointer" onChange={(e) => {
                                setrole("b2c");
                            }} checked={role == "b2c"} />
                        </div>
                        <div className="flex items-center gap-2 cursor-pointer">
                            <label htmlFor="b2b">B2B User</label>
                            <input id="b2b" type="radio" className="mt-[2px] cursor-pointer" onChange={(e) => {
                                setrole("b2b");
                            }} checked={role == 'b2b'} />
                        </div>
                    </div>
                    <div className="space-y-4">
                        <div>
                            <div className="w-full relative">
                                <input
                                    value={email_phone}
                                    onChange={(e) => {
                                        setemail_phone(e.target.value);
                                    }}
                                    type="text"
                                    name="number"
                                    placeholder="Mobile Number/Email"
                                    className="w-full border border-gray-300 hover:border-gray-400 focus:border-gray-500 focus:outline-none px-3 py-2 rounded mt-1"
                                />
                                <button
                                    style={{ opacity: (timeLeft == 0) ? 1 : 0.6 }}
                                    onClick={send_otp}
                                    className={
                                        (otp_verfied ?
                                            "border border-1 border-black border-[green] bg-[green] text-white " :
                                            "border border-1 border-black border-black bg-white text-black ") +
                                        " cursor-pointer rounded px-2 py-1 absolute top-[30%] right-[10px] font-bold text-xs uppercase"}>
                                    {otp_verfied ? "Verified" : otp_sent ? ((timeLeft == 0) ? `Resend` : `Resend (in ${formatTime(timeLeft)})`) : 'Send OTP'}
                                </button>
                            </div>

                            {/* <ErrorMessage
                                        name="mobile"
                                        component="div"
                                        className="text-[var(--base-color)] text-sm mt-1"
                                    /> */}
                        </div>
                        {
                            otp_sent && !otp_verfied &&
                            <div>
                                <div
                                    className={"relative opacity-" + (otp_sent ? '100' : '50')}
                                >
                                    <input
                                        value={otp}
                                        onChange={(e) => {
                                            setotp(e.target.value);
                                        }}
                                        onKeyDown={(e) => {
                                            if ((e.code == 'Enter')) {
                                                verify_otp(e);
                                            }
                                        }}
                                        type="number"
                                        name="otp"
                                        placeholder="OTP"
                                        className="w-full border border-gray-300 hover:border-gray-400 focus:border-gray-500 focus:outline-none px-3 py-2 rounded mt-1"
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
                                {/* <ErrorMessage
                                            name="otp"
                                            component="div"
                                            className="text-[var(--base-color)] text-sm mt-1"
                                        /> */}
                            </div>
                        }
                        {/* <div className="flex justify-between items-center text-sm">
                                    <label className="flex items-center gap-2">
                                        <Field
                                            type="checkbox"
                                            name="remember"
                                            className="accent-[var(--base-color)]"
                                        />{" "}
                                        Remember Me
                                    </label>

                                </div> */}

                        {/* <button
                                    type="submit"
                                    className="cursor-pointer w-full bg-[var(--base-color)] text-white py-2 rounded hover:bg-[var(--base-color-hover)] transition"
                                >
                                    Log In
                                </button> */}
                        {/* <div className="flex items-center gap-2 text-gray-500 text-sm">
                                    <div className="flex-1 border-t" />
                                    OR
                                    <div className="flex-1 border-t" />
                                </div> */}
                        <p className="text-center text-sm">
                            <FancyLink
                                color="[var(--base-color)]"
                                href={"/sign-in"}
                            >
                                Login with password
                            </FancyLink>
                        </p>
                        <div className="w-full flex flex-wrap justify-between">
                            <p className="text-center text-sm">
                                {/* Don’t have an account? */}
                                {/* <br /> */}
                                <FancyLink
                                    color="[var(--base-color)]"
                                    href={"/sign-up"}
                                >
                                    Register as a retail user
                                </FancyLink>
                            </p>
                            <p className="text-center text-sm">
                                {/* Don’t have an account? */}
                                <FancyLink
                                    color="[var(--base-color)]"
                                    href={"/business-sign-up"}
                                >
                                    Register as a B2B customer
                                </FancyLink>
                            </p>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}
