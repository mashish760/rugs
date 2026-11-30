import Forget_Password from '../../src/components/auth/forget-password/Forget_Password';
import AuthHeader from '../../src/components/auth/AuthHeader';
import React from 'react';

export const metadata = {
    title: "Forgot Password - TrueBuy Mart",
    description: "Access your TrueBuy Mart account to track orders, manage your profile, and enjoy personalized shopping experience.",
};

const Forgot_Password = () => {
    return (
        <>
            {/* <AuthHeader /> */}
            <Forget_Password/>
        </>
    );
};

export default Forgot_Password;