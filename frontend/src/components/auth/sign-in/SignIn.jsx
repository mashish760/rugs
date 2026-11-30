"use client";

import Image from "next/image";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import Link from "next/link";
import FancyLink from "../../common/FancyLink";
import { email_regex } from "../../../utilities";
import {
  deviceID,
  settotal_cart,
  settotal_favs,
  setuser_detail,
} from "../../../redux_prog/slices/userSlice";
import { useAxios, usePostAxios } from "../../../apis";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { useDispatch } from "react-redux";
import { useState } from "react";
import { FaEye, FaEyeSlash } from "react-icons/fa";

const LoginSchema = Yup.object().shape({
  email: Yup.string().email("Invalid email").required("Email is required"),
  password: Yup.string().min(6, "Too short").required("Password is required"),
});

export default function SignIn() {
  const { postData, data, loading, error } = usePostAxios();
  const router = useRouter();
  const dispatch = useDispatch();
  const [role, setrole] = useState("b2c");
  const [showPassword, setShowPassword] = useState(false);
  const get_Axios = useAxios({ return_obj: true });

  return (
    <div className="min-h-screen flex items-center justify-center bg-white">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl w-full p-6 sm:flex sm:justify-center">
        <div className="hidden md:flex justify-center items-center">
          <Image
            src="/assets/images/illustration/sign-in.jpg"
            alt="Login Illustration"
            width={400}
            height={400}
            className="object-contain"
          />
        </div>

        <div className="bg-[#f9f9f9] rounded p-8 w-full max-w-md shadow">
          <h2 className="text-xl font-semibold text-gray-800 mb-1">
            Welcome to TrueBuy Mart
          </h2>
          <p className="text-sm text-gray-500 mb-6">Log In Your Account</p>

          {/* Role selection */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2 cursor-pointer">
              <label htmlFor="retail">Retail User</label>
              <input
                id="retail"
                type="radio"
                className="mt-[2px] cursor-pointer"
                onChange={() => setrole("b2c")}
                checked={role === "b2c"}
              />
            </div>
            <div className="flex items-center gap-2 cursor-pointer">
              <label htmlFor="b2b">B2B User</label>
              <input
                id="b2b"
                type="radio"
                className="mt-[2px] cursor-pointer"
                onChange={() => setrole("b2b")}
                checked={role === "b2b"}
              />
            </div>
          </div>

          <Formik
            initialValues={{ email: "", password: "", remember: false }}
            validationSchema={LoginSchema}
            onSubmit={(values) => {
              const data = {
                emailOrPhone: values?.email,
                platformId: deviceID,
                type: email_regex?.test(values?.email) ? "email" : "phone",
                password: values?.password,
                role,
              };
              console.log(data)
              postData({
                url: "api/v1/login-with-password",
                body: data,
              })
                .then((res) => {
                  if (res.data?.status) {
                    toast.success("User logged in successfully!");
                    dispatch(
                      setuser_detail({
                        ...res.data.data,
                        user: {
                          role,
                          ...res.data?.data?.user
                        },
                        token: "Bearer " + res.data.data.token,
                      })
                    );

                    // Fetch cart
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
                })
                .catch(error)
                throw error;
            }}
          >
            {({ handleChange, handleBlur, values }) => (
              <Form className="space-y-4">
                {/* Email Field */}
                <div>
                  <Field
                    type="email"
                    name="email"
                    placeholder="Email Address"
                    className="w-full border border-gray-300 hover:border-gray-400 focus:border-gray-500 focus:outline-none px-3 py-2 rounded mt-1"
                  />
                  <ErrorMessage
                    name="email"
                    component="div"
                    className="text-[var(--base-color)] text-sm mt-1"
                  />
                </div>

                {/* Password Field with Eye Toggle */}
                <div className="relative">
                  <Field
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="Password"
                    className="w-full border border-gray-300 hover:border-gray-400 focus:border-gray-500 focus:outline-none px-3 py-2 rounded mt-1 pr-10"
                  />
                  <span
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-[50%] translate-y-[-40%] text-gray-500 cursor-pointer"
                  >
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </span>
                  <ErrorMessage
                    name="password"
                    component="div"
                    className="text-[var(--base-color)] text-sm mt-1"
                  />
                </div>

                <div className="flex justify-between items-center text-sm">
                  <label className="flex items-center gap-2">
                    <Field
                      type="checkbox"
                      name="remember"
                      className="accent-[var(--base-color)]"
                    />
                    Remember Me
                  </label>
                  <FancyLink color="[var(--base-color)]" href="/forgot-password">
                    Forgot Password
                  </FancyLink>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="cursor-pointer w-full bg-[var(--base-color)] text-white py-2 rounded hover:bg-[var(--base-color-hover)] transition disabled:opacity-60"
                >
                  {loading ? "Logging in..." : "Log In"}
                </button>

                <div className="flex items-center gap-2 text-gray-500 text-sm">
                  <div className="flex-1 border-t" />
                  OR
                  <div className="flex-1 border-t" />
                </div>

                <p className="text-center text-sm">
                  <FancyLink color="[var(--base-color)]" href="/otp-sign-in">
                    Login/Signin with OTP
                  </FancyLink>
                </p>

                <div className="w-full flex flex-wrap justify-between">
                  <p className="text-center text-sm">
                    <FancyLink color="[var(--base-color)]" href="/sign-up">
                      Register as a retail user
                    </FancyLink>
                  </p>
                  <p className="text-center text-sm">
                    <FancyLink
                      color="[var(--base-color)]"
                      href="/business-sign-up"
                    >
                      Register as a B2B customer
                    </FancyLink>
                  </p>
                </div>
              </Form>
            )}
          </Formik>
        </div>
      </div>
    </div>
  );
}
