import Breadcrumb from "../../src/components/breadcrumb";
import Footer from "../../src/components/footer";
import Header from "../../src/components/header";
import Profile from "../../src/components/profile";

export const metadata = {
    title: "Profile - TrueBuy Mart",
    description: "Manage your account details, view order history, and update preferences easily on your TrueBuy Mart profile.",
};

const ProfileWrapper = () => {
    const breadcrumbItems = [{ label: "Enquiry", href: "/enquiries" }];

    return (
        <>
            <Breadcrumb items={breadcrumbItems} />
            <Profile enquiries={true} />
        </>
    );
};

export default ProfileWrapper;
