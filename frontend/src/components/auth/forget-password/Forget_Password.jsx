"use client";

import Image from "next/image";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import Link from "next/link";
import FancyLink from "../../common/FancyLink";
import { email_regex } from "../../../utilities";
import { deviceID, setuser_detail } from "../../../redux_prog/slices/userSlice";
import { usePostAxios } from "../../../apis";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { useDispatch } from "react-redux";
import { useState } from "react";
import InputField from "../../../utilities/Input_field";
import { FaEye, FaEyeSlash } from "react-icons/fa";

const LoginSchema = Yup.object().shape({
  email: Yup.string().email("Invalid email").required("Email is required"),
  password: Yup.string().min(6, "Too short").required("Password is required"),
});

const RenderInput = ({ name, placeholder, type = "text", otp, setotp, errors, user_data, upd_user_data, otp_verified, setotp_verified }) => {

  const [otp_sent, setotp_sent] = useState(false);
  const post_Axios = usePostAxios();
  // const [otp, setotp] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const send_otp = (type, func) => {
    post_Axios.postData({
      url: "api/v1/send-otp",
      body: {
        emailOrPhone: user_data[name],
        type: (name == "email") ? "email" : "phone",
        platformId: deviceID
      }
    }).then((res) => {
      if (res.data?.status) {
        toast.success('OTP Sent Successfully!');
        setotp_sent(true);
      }
    }).catch((err) => {
      console.warn(err);
    });
  };

  return (
    <>
      <div className='relative mb-3'>
        <InputField
          placeholder={placeholder}
          type={ showPassword?'text':type}
          value={user_data[name]}
          onChange={(e) => {
            upd_user_data({ [name]: e.target.value });
            if ((name == 'email') || (name == 'mobile_number')) {
              setotp_sent(false);
              setotp_verified(false);
              setotp('')
            }
          }}
          style={{
            borderBottom: errors[name] ? "1px solid red" : "1px solid #ccc"
          }}
        />
        <span
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-3 top-[50%] translate-y-[-40%] text-gray-500 cursor-pointer"
        >
          {showPassword ? <FaEyeSlash /> : <FaEye />}
        </span>
        {
          ((name == 'email') || (name == "mobile_number")) ?
            <div
              onClick={() => { if (!otp_verified) { send_otp(); } }}
              className={(otp_verified ? "bg-[green] text-white " : "bg-white ") + "absolute top-[11px] right-2 border border-1 border-[#ccc] cursor-pointer rounded px-2 py-1 mt-[-3px] font-bold text-xs uppercase"}>
              {otp_verified ? 'Verified' : 'Send OTP'}
            </div>
            :
            ''
        }

        {errors[name] && <p className="text-red-500 text-sm mt-1">{errors[name]}</p>}
      </div>
      {
        (otp_sent && !otp_verified) ?
          <div className='relative mt-1 mb-3'>
            <InputField
              placeholder={'Enter OTP'}
              value={otp}
              onChange={(e) => {
                setotp(e.target.value);
              }}
              style={{
                // borderBottom: errors[name] ? "1px solid red" : "1px solid #ccc"
              }}
            />

            {/* <div
              onClick={() => { verify_otp(); }}
              className={"absolute top-[11px] right-2 border border-1 border-[#ccc] bg-white cursor-pointer rounded px-2 py-1 mt-[-3px] font-bold text-xs uppercase"}>
              {'Verify OTP'}
            </div> */}
          </div>
          :
          ''
      }
    </>
  )
};

export default function Forget_Password() {
  const { postData, data, loading, error } = usePostAxios();
  const router = useRouter();
  const dispatch = useDispatch();
  const [otp_verified, setotp_verified] = useState(false);
  const [otp, setotp] = useState('');
  const [errors, seterrors] = useState({});
  const post_Axios = usePostAxios();
  const [user_data, setuser_data] = useState({ email: '', new_password: '', confirm_new_password: '' });

  const upd_user_data = (val_obj) => {
    setuser_data({
      ...user_data,
      ...val_obj
    })
  };

  const reset_pass = () => {
    post_Axios.postData({
      url: "api/v1/reset-password",
      body: {
        otp: otp,
        ...user_data
      }
    }).then((res) => {
      if (res.data?.status) {
        toast.success('Password reset Successfully!');
        router.push("/sign-in");
      }
    }).catch((err) => {
      console.warn(err);
    });
  };

  return (
    <div className=" flex items-center justify-center bg-white">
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
            Forgot Password
          </h2>
          <p className="text-sm text-gray-500 mb-6">Enter details to reset the password</p>
          <RenderInput name="email" otp={otp} setotp={setotp} otp_verified={otp_verified} setotp_verified={setotp_verified} placeholder={"Email"} type='text' errors={errors} user_data={user_data} upd_user_data={upd_user_data} />
          <RenderInput name="new_password" placeholder={"New Password"} type='password' errors={errors} user_data={user_data} upd_user_data={upd_user_data} />
          <RenderInput name="confirm_new_password" placeholder={"Confirm Password"} type='password' errors={errors} user_data={user_data} upd_user_data={upd_user_data} />
          <button
            type="submit"
            onClick={reset_pass}
            className="cursor-pointer w-full bg-[var(--base-color)] text-white py-2 rounded hover:bg-[var(--base-color-hover)] transition disabled:opacity-60"
          >
            {"Submit"}
          </button>
        </div>
      </div>
    </div>
  );
}
