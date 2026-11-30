import React from "react";
import LoginDesign from "../../components/LoginComp/LoginPageDesign";
import LoginForm from "../../components/LoginComp/LoginForm";

const Login = () => {
  return (
    <div className="flex h-screen">
      <div className="md:w-1/2 w-full">
        <LoginForm />
      </div>
      <div className="w-1/2  md:block hidden">
        <LoginDesign />
      </div>
    </div>
  );
};

export default Login;
