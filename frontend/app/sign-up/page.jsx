import SignUp from "../../src/components/auth/sign-up/SignUp";
import AuthHeader from "../../src/components/auth/AuthHeader";

export const metadata = {
  title: "Sign Up - TrueBuy Mart",
  description: "Create your TrueBuy Mart account to start shopping top brands, save favorites, and enjoy exclusive deals.",
};

const SignUpWrapper = () => {
  return (
    <>
      {/* <AuthHeader />  */}
      <SignUp />
    </>
  );
};

export default SignUpWrapper;
