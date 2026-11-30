"use client";
import Image from "next/image";
import {
  FaEdit,
  FaRupeeSign,
  FaShoppingBag,
  FaWallet
} from "react-icons/fa";
import { useSelector } from "react-redux";
import Update_User from "./Update_User";

const MyDashboard = () => {

  const user_data = useSelector((state) => state?.user_details?.user_detail?.user);
  const b2b_user = user_data?.role == "b2b";

  return (
    <>
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold border-l-4 border-[var(--base-color-active)] pl-2">
          My Dashboard
        </h2>
      </div>

      <div>
        <p className="text-sm text-gray-700">
          Hello, <span className="font-semibold">
            {(user_data?.role == 'b2c') ?
              (user_data?.first_name || 'User') + " " + (user_data?.last_name || '') :
              (user_data?.company_name || 'User')}
          </span>
        </p>
        {/* <p className="text-xs text-gray-500 mt-1 max-w-2xl">
          Horem ipsum dolor sit amet, consectetur adipiscing elit. Nunc
          vulputate libero et velit interdum, ac aliquet odi mattis. Class
          aptent taciti sociosqu ad litora torquent per conubia nostra, per
          inceptos himenaeos.
        </p> */}
      </div>

      {/* Cards */}


      {/* Profile Info */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <div className="space-y-4">
          <div className="bg-[#f9f9f9] rounded p-4">
            <div className="w-full flex justify-between">
              <h3 className="font-semibold text-sm mb-2">Profile Information</h3>
              <Update_User />
            </div>
            {/* {JSON.stringify(user_data)} */}
            <p className="text-sm text-gray-700">Name : {(user_data?.role == 'b2c') ? (user_data?.first_name || 'User') + " " + (user_data?.last_name || '') : (user_data?.company_name || 'User')}</p>
            <p className="text-sm text-gray-700">
              Phone Number : +91 - {user_data?.mobile_number}
            </p>
            <p className="text-sm text-gray-700">
              Email : {user_data?.email}
            </p>
            {
              b2b_user ?
                <>
                  <p className="text-sm text-gray-700">
                    Business Details : {user_data?.business_details}
                  </p>
                  <p className="text-sm text-gray-700">
                    State : {user_data?.state + " (" + user_data?.pin_code + ")"}
                  </p>
                </>
                :
                <></>
            }
          </div>
          {/* <div className="bg-[#f9f9f9] rounded p-4">
            <h3 className="font-semibold text-sm mb-2">Login Details</h3>
            <p className="text-sm text-gray-700">
              Email : {user_data?.email + " "}
              <span className="text-[var(--base-color)] cursor-pointer">Edit</span>
            </p>
            <p className="text-sm text-gray-700">
              Password : ••••••••{" "}
              <span className="text-[var(--base-color)] cursor-pointer">Edit</span>
            </p>
          </div> */}
        </div>

        <div className="hidden lg:block">
          <Image
            src="/assets/images/profile-lady.png"
            alt="Dashboard Illustration"
            width={300}
            height={300}
            className="object-contain"
          />
        </div>
      </div>
    </>
  );
};

export default MyDashboard;
