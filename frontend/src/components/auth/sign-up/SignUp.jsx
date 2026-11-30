"use client";

import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import Image from "next/image";
import Link from "next/link";
import FancyLink from "../../common/FancyLink";
import { useAxios, usePostAxios } from "../../../apis/index";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { deviceID } from "../../../../src/redux_prog/slices/userSlice";

const UserSchema = Yup.object().shape({
  // fullName: Yup.string().required("Full Name is required"),
  first_name: Yup.string().required("First Name is required"),
  last_name: Yup.string().required("Last Name is required"),
  email: Yup.string().email("Invalid email").required("Email is required"),
  mobile_number: Yup.string()
    .matches(/^[0-9]{10}$/, "Mobile number must be 10 digits")
    .required("Mobile number is required"),
  password: Yup.string().min(6).required("Password is required"),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref("password"), null], "Passwords must match")
    .required("Confirm Password is required"),
});

const BusinessSchema = Yup.object().shape({
  companyName: Yup.string().required("Company Name is required"),
  state: Yup.string().required("State is required"),
  mobile_number: Yup.string()
    .matches(/^[0-9]{10}$/, "Mobile number must be 10 digits")
    .required("Mobile number is required"),
  pinCode: Yup.string()
    .matches(/^[0-9]{6}$/, "Pin Code must be 6 digits")
    .required("Pin Code is required"),
  password: Yup.string().required("Password is required"),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref("password"), null], "Passwords must match")
    .required("Confirm Password is required"),
});

const SignUp = ({ isBusiness = false }) => {

  const router = useRouter();

  const initialValues = isBusiness
    ? {
      companyName: "",
      mobile_number: "",
      businessDetails: "",
      password: "",
      confirmPassword: "",
      pinCode: "",
      state: "",
      email: "",
      mobileOtp: "",
      emailOtp: ""
    }
    : {
      // fullName: "",
      first_name: "",
      last_name: "",
      email: "",
      mobile_number: "",
      password: "",
      confirmPassword: "",
      mobileOtp: "",
      emailOtp: ""
    };




  const validationSchema = isBusiness ? BusinessSchema : UserSchema;

  const { postData, data, loading, error } = usePostAxios();

  const state_data = useAxios({ url: "admin/state-list/102" });

  const state_options = state_data?.data?.data?.state?.map((el) => {
    return {
      label: el?.name,
      value: el?.name
    }
  });

  const [timeLeft, setTimeLeft] = useState(0);
  const [e_otp_sent, sete_otp_sent] = useState(false);
  const [m_otp_sent, setm_otp_sent] = useState(false);


  return (
    <div className="min-h-screen py-8 bg-white flex items-center justify-center">
      <div className="flex flex-col lg:flex-row items-start gap-8 max-w-6xl w-full px-6">
        <div className="flex-1 mt-0 hidden lg:block">
          <Image
            src={`/assets/images/illustration/sign-up.png`}
            alt="Illustration"
            width={500}
            height={500}
          />
        </div>

        <div className="flex-1 bg-gray-50 rounded shadow-md w-full max-w-md p-6">
          <h2 className="text-2xl font-bold mb-1">Welcome to TrueBuy Mart</h2>
          <p className="text-sm text-gray-500 mb-6">
            {isBusiness ? "Create Business Account" : "Create New Account"}
          </p>

          <Formik
            initialValues={initialValues}
            validationSchema={validationSchema}
            onSubmit={(values) => {
              postData({
                url: "api/v1/register",
                body: {
                  ...values,
                  source: "Web",
                  role: isBusiness ? "b2b" : "b2c",
                  platformId: deviceID
                }
              }).then((res) => {
                if (res.data.status) {
                  toast.success("User created sucessfully!");
                  router.push("/sign-in")
                }
              }).catch((err) => {
                console.warn(err);
              })
            }}
          >
            {({ values }) => {

              const send_otp = (type, func) => {
                // if ((type == "email")) {
                postData({
                  url: "api/v1/send-otp",
                  body: {
                    emailOrPhone: (type == "email") ? values?.email : values?.mobile_number,
                    type,
                    platformId: deviceID
                  }
                }).then((res) => {
                  if (res.data?.status) {
                    toast.success('OTP Sent Successfully!');
                    if ((type == "email")) {
                      sete_otp_sent(true);
                    }
                    else {
                      setm_otp_sent(true);
                    }

                    if (func) {
                      func();
                    }
                  }
                }).catch((err) => {
                  console.warn(err);
                });
                // }
                // else {
                //   toast.success('OTP Sent Successfully!');
                //   if ((type == "email")) {
                //     sete_otp_sent(true);
                //   }
                //   else {
                //     setm_otp_sent(true);
                //   }

                //   if (func) {
                //     func();
                //   }
                // }
              };

              return (
                <Form className="space-y-4">
                  {isBusiness && (
                    <>
                      <InputField name="companyName" placeholder="Company Name" />
                    </>
                  )}
                  {/* <InputField name="fullName" placeholder="Full Name" /> */}
                  {
                    !isBusiness &&
                    <>
                      <InputField name="first_name" placeholder="First Name" />
                      <InputField name="last_name" placeholder="Last Name" />
                    </>
                  }

                  {/*{isBusiness && (
                  <InputField name="designation" placeholder="Designation" />
                )} */}
                  {
                    <InputField
                      name="email"
                      placeholder={
                        isBusiness ? "Work Email Address" : "Email Address"
                      }
                      suffix={
                        <div
                          onClick={() => send_otp('email')}
                          className={"border border-1 border-black border-black bg-white text-black cursor-pointer rounded px-2 py-1 mt-[-3px] font-bold text-xs uppercase"}>
                          {e_otp_sent ? 'Resend OTP' : 'Send OTP'}
                        </div>}
                    />
                  }
                  {
                    e_otp_sent &&
                    <InputField
                      name="emailOtp"
                      placeholder={
                        "Email OTP"
                      }
                    />
                  }
                  <InputField name="mobile_number" placeholder="Contact Number" suffix={
                    <div
                      onClick={() => send_otp('phone')}
                      // onClick={()=>setm_otp_sent(true)}
                      className={"border border-1 border-black border-black bg-white text-black cursor-pointer rounded px-2 py-1 mt-[-3px] font-bold text-xs uppercase"}>
                      {m_otp_sent ? "Resend OTP" : 'Send OTP'}
                    </div>
                  } />
                  {
                    m_otp_sent &&
                    <InputField
                      name="mobileOtp"
                      placeholder={
                        "Mobile OTP"
                      }
                    />
                  }
                  {isBusiness && (
                    <>
                      {/* <InputField name="gstNumber" placeholder="GST Number" /> */}
                      <InputField
                        name="businessDetails"
                        placeholder="Business Details"

                      />
                      <InputField
                        name="pinCode"
                        placeholder="Pin Code"

                      />
                      {
                        (state_options?.length > 0) &&
                        <SelectField
                          name="state"
                          placeholder="States"
                          options={[{ label: "Select State", value: '' }, ...state_options]}
                        />
                      }
                    </>
                  )}
                  <InputField
                    name="password"
                    placeholder="Password"
                    type="password"
                  />
                  <InputField
                    name="confirmPassword"
                    placeholder="Confirm Password"
                    type="password"
                  />

                  <button
                    type="submit"
                    className="cursor-pointer w-full bg-[var(--base-color)] text-white py-2 rounded text-sm font-semibold hover:bg-red-600"
                  >
                    Sign Up
                  </button>
                </Form>
              )
            }}
          </Formik>
          {/* <p className="text-center text-sm mt-4">
            Don’t have an account?
            <FancyLink
              color="[var(--base-color)]"
              href={isBusiness ? "/sign-up" : "/business-sign-up"}
            >
              {isBusiness ? " Sign up as customer" : " Sign Up as Business Owner"}

            </FancyLink>
          </p> */}
          <div className="flex items-center my-4">
            <div className="flex-grow h-px bg-gray-300"></div>
            <span className="px-3 text-sm text-gray-500">OR</span>
            <div className="flex-grow h-px bg-gray-300"></div>
          </div>

          <p className="text-center text-sm space-y-1 gap-1">
            Already have an account?
            <FancyLink customStyle="ml-1" color="[var(--base-color)]" href="/sign-in">
              Sign In
            </FancyLink>
          </p>
        </div>
      </div>
    </div>
  );
};

import { useState } from "react";
import { FaCheck, FaCheckCircle, FaEye, FaEyeSlash, FaRegCheckCircle } from "react-icons/fa";

const InputField = ({ name, placeholder, type = "text", suffix }) => {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";



  return (
    <div className="relative">
      <Field
        name={name}
        type={isPassword ? (showPassword ? "text" : "password") : type}
        placeholder={placeholder}
        className="w-full border border-gray-300 hover:border-gray-400 focus:border-gray-500 focus:outline-none px-3 py-2 rounded pr-10"
      />

      {/* Eye Icon */}
      {isPassword && (
        <span
          className="absolute right-3 top-3 cursor-pointer text-gray-600"
          onClick={() => setShowPassword(!showPassword)}
        >
          {showPassword ? <FaEyeSlash /> : <FaEye />}
        </span>
      )}
      {suffix && (
        <span
          className="absolute right-3 top-3 cursor-pointer text-gray-600"
        >
          {suffix}
        </span>
      )}

      <ErrorMessage
        name={name}
        component="div"
        className="text-[var(--base-color)] text-xs"
      />
    </div>
  );
};


const SelectField = ({ name, placeholder, options }) => (
  <div>
    <Field
      name={name}
      type={'select'}
      as="select"
      placeholder={placeholder}
      className="w-full border border-gray-300 hover:border-gray-400 focus:border-gray-500 focus:outline-none px-3 py-2 rounded"
    >
      {
        (options?.length > 0) &&
        options?.map((el, ind) => {
          return (
            <option key={ind} value={el.value}>{el?.label}</option>
          )
        })
      }
    </Field>
    <ErrorMessage
      name={name}
      component="div"
      className="text-[var(--base-color)] text-xs"
    />
  </div>
);

export default SignUp;
