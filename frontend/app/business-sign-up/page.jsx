import SignUp from "../../src/components/auth/sign-up/SignUp";
import AuthHeader from "../../src/components/auth/AuthHeader";


export const metadata = {
  title: "Business Sign Up - TrueBuy Mart",
  description: "Join TrueBuy Mart as a trusted seller. Sign up your business to reach more customers and grow your brand online with ease.",
};


const BusinessSignUpWrapper = () => {
  return (
    <>
      {/* <AuthHeader /> */}
      <SignUp isBusiness={true} />
    </>
  );
};

export default BusinessSignUpWrapper;
