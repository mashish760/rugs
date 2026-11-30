import SignIn from "../../src/components/auth/sign-in/SignIn";
import AuthHeader from "../../src/components/auth/AuthHeader";

export const metadata = {
  title: "Sign In - TrueBuy Mart",
  description: "Access your TrueBuy Mart account to track orders, manage your profile, and enjoy personalized shopping experience.",
};

const SignInWrapper = () => {
  return (
    <>
      {/* <AuthHeader /> */}
      <SignIn  />
    </>
  );
};

export default SignInWrapper;
