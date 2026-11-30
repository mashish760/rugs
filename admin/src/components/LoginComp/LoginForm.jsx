import React, { useState,useEffect } from "react";
import {Navigate,useNavigate} from "react-router-dom";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import LogoWhite from "../../assets/Images/logo-black.png";
import MotionComp from "../../sharedComponents/MotionComp";
import LoadingButton from "../../sharedComponents/LoadingButton";
import MarkunreadIcon from "@mui/icons-material/Markunread";
import KeyIcon from "@mui/icons-material/Key";
import { useMediaQuery, useTheme } from "@mui/material";
import { useAuth } from "../../provider/AuthProvider";
import { Toaster, toast } from "react-hot-toast";
import { loginApi } from "../../constant/url";
const LoginForm = () => {
  const { saveToken } = useAuth();
  const navigate = useNavigate();
  const theme = useTheme();
  const isBelowMedium = useMediaQuery(theme.breakpoints.down("md"));

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const togglePasswordVisibility = () => {
    setPasswordVisible(!passwordVisible);
  };

  const validateForm = () => {
    if (!email || !password) {
      toast.error("Email and Password are required!", { position: "top-right" });
      return false;
    }

    const emailPattern = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/;
    if (!emailPattern.test(email)) {
      toast.error("Please enter a valid email address.", { position: "top-right" });
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setLoading(true);
    try {
      const response = await fetch(loginApi, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key":"e3c13629562f577aa37635ffc824dd421641a988dbb562bd27a1d1ca7a6ec962fb79cd4262e2460905c7789340c9c1303c07f51a4a9b7a995816a61926ba0c34"
        },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      if (!data.status) {
        toast.error(data.msg, { position: "top-right" });
        return false
        //throw new Error(data.msg || "Invalid email or password");
      }
      saveToken(data?.data);
      toast.success("Login successful!", { position: "top-right" });
      navigate("/dashboard");
    } catch (error) {
      console.error("Login error:", error);
      toast.error("Invalid email or password", { position: "top-right" });
    } finally {
      setLoading(false);
    }
  };
  const isAuthenticated=JSON.parse(localStorage.getItem("isAuthenticated")) || false
  useEffect(() => {
    localStorage.setItem("isAuthenticated", JSON.stringify(isAuthenticated));
  }, [isAuthenticated]);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }
  return (
    <div className="w-full my-4 mx-4">
      <Toaster /> {/* Toast Notification System */}
      <MotionComp type="div" className="mb-10 flex justify-start" direction={"left"}>
        <img src={LogoWhite} alt="LogoWhite" className="object-contain h-[40px] w-full" />
      </MotionComp>

      <MotionComp type="div" direction={"left"} className="flex flex-col items-center w-4/5 mx-auto h-full">
        <div className="mt-5 w-full" style={{ width: isBelowMedium ? 320 : 450 }}>
          <h6 className="text-[#171923] text-[24px] font-bold mt-5">Get Started</h6>
          <p className="text-gray-500 text-[14px] mt-2 mb-6">
            Access powerful insights to drive smarter decisions
          </p>

          <form className="w-full" onSubmit={handleSubmit}>
            <div className="mb-6 w-full">
              <label htmlFor="email" className="block mb-2 text-greyPri">
                Email
              </label>
              <div className="relative w-full">
                <button type="button" disabled className="absolute inset-y-0 left-3 flex items-center text-gray-500">
                  <MarkunreadIcon sx={{ fontSize: "18px" }} />
                </button>
                <input
                  type="email"
                  id="email"
                  maxLength={50}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email Address"
                  className="w-full text-grey600 bg-[#E7EBEE33] px-10 py-[10px] border-grey300 border-[1px] rounded-[12px] placeholder-gray-500 focus:outline-none focus:ring-0 focus:ring-lightBlue"
                />
              </div>
            </div>

            <div className="mb-6 relative w-full">
              <label htmlFor="password" className="block mb-2 text-greyPri">
                Password
              </label>
              <div className="relative w-full">
                <button type="button" disabled className="absolute inset-y-0 left-3 flex items-center text-gray-500">
                  <KeyIcon sx={{ fontSize: "18px" }} />
                </button>
                <input
                  type={passwordVisible ? "text" : "password"}
                  id="password"
                  maxLength={100}
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full text-grey600 bg-[#E7EBEE33] px-10 py-[10px] border-grey300 border-[1px] rounded-[12px] placeholder-gray-500 focus:outline-none focus:ring-0 focus:ring-lightBlue"
                />
                <button
                  type="button"
                  onClick={togglePasswordVisibility}
                  className="absolute inset-y-0 right-3 flex items-center text-gray-500"
                >
                  {passwordVisible ? <VisibilityOff sx={{ fontSize: "18px" }} /> : <Visibility sx={{ fontSize: "18px" }} />}
                </button>
              </div>
            </div>

            <div className="flex flex-row justify-between items-center mt-3 mb-5">
              <div className="flex flex-row items-center">
                <input
                  type="checkbox"
                  id="rememberMe"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 border-gray-300 rounded focus:ring-2 focus:ring-gray-500"
                />
                <label htmlFor="rememberMe" className="ml-2 text-sm text-gray-700">
                  Remember me
                </label>
              </div>
              <p className="text-blackPri border-b-blackPri border-b-[1px]">Forgot Password?</p>
            </div>

            <button
              disabled={!email || !password}
              type="submit"
              className="w-full h-[47px] text-white bg-black rounded-[12px] hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-gray-500 flex justify-center items-center"
            >
              {loading ? <LoadingButton /> : "Sign in"}
            </button>
          </form>
        </div>
      </MotionComp>
    </div>
  );
};

export default LoginForm;
