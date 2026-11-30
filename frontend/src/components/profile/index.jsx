"use client";
import { useEffect, useState } from "react";
import {
  FaBell,
  FaClipboardList,
  FaCoins,
  FaMapMarkerAlt,
  FaSignOutAlt,
  FaUndo,
  FaUniversity,
  FaUser,
  FaWallet,
} from "react-icons/fa";
// import { useConfirm } from "../../hooks/useConfirm";
import MyDashboard from "./MyDashboard";
import MyOrders from "./MyOrders";
import WalletComp from "./WalletComp";
import SavedAddresses from "./SavedAddresses";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { deviceID, settotal_cart, settotal_favs, setuser_detail } from "../../redux_prog/slices/userSlice";
import { showConfirmToast } from "../../utilities";
import MyEnquiries from "./MyEnquiries";
import { useAxios } from "../../apis";
import { FaDeleteLeft, FaMoneyBillTransfer } from "react-icons/fa6";
import Not_Found from "../../utilities/Not_Found";
import { MdDelete } from "react-icons/md";

export default function Profile({ enquiries }) {
  const user_data = useSelector((state) => state?.user_details?.user_detail?.user);
  const redux_data = useSelector((state) => state?.user_details?.user_detail);
  const get_axios = useAxios({ return_obj: true });
  const b2b_user = redux_data?.user?.role == "b2b";
  const tabs = b2b_user ? [{ id: "dashboard", icon: <FaUser />, label: "Dashboard" },
  { id: "my-enquiries", icon: <FaClipboardList />, label: "My Enquiries" },
  ] : [
    { id: "dashboard", icon: <FaUser />, label: "Dashboard" },
    { id: "my-wallet", icon: <FaWallet />, label: "My Wallet/Loyalty Points" },
    { id: "my-orders", icon: <FaClipboardList />, label: "My Orders" },
    { id: "saved-address", icon: <FaMapMarkerAlt />, label: "Saved Address" },
    // { id: "refund-history", icon: <FaMoneyBillTransfer />, label: "Refund History" },
  ];
  const [activeTab, setActiveTab] = useState(enquiries ? "my-enquiries" : "dashboard");

  const router = useRouter();
  const dispatch = useDispatch();

  useEffect(() => {
    if (redux_data?.token) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    else {
      router.push("/sign-in");
    }
  }, [activeTab, redux_data]);

  const handleLogout = async () => {
    // const ok = await confirm("Do you really want to logout?", {
    //   confirmText: "Yes, Logout",
    //   cancelText: "No, Cancel",
    // });
    // if (ok) {
    //   // console.log("logout!!!!...");
    showConfirmToast('Do you want to logout?', () => {
      dispatch(setuser_detail({
        user: {
          id: deviceID
        }
      }));
      dispatch(settotal_cart(0));
      dispatch(settotal_favs(0));
      router.push("/sign-in");
    });
    // }
  };

  const handleDelete = async () => {
    showConfirmToast('Do you want to delete your account?', () => {
      router.push("/delete-account");
    });
    // }
  };

  const get_user_details = () => {
    get_axios.refetch("api/v1/my-profile").then((res) => {
      dispatch(setuser_detail({
        ...redux_data,
        user: {
          ...user_data,
          ...res.data
        }
      }));
    }).catch((err) => {
      console.warn(err);
    });
  };

  useEffect(get_user_details, []);

  function getInitials(name) {
    return name
      ?.split(' ')
      ?.filter(Boolean) // removes extra spaces
      ?.map(word => word[0].toUpperCase())
      ?.join('');
  }


  return redux_data?.token ? (
    <div className="min-h-screen bg-[#f8f8f8] p-2 md:p-6 flex flex-col md:flex-row gap-4 font-sans">
      {/* Sidebar */}
      <aside className="bg-white w-full md:w-64 rounded-lg shadow overflow-hidden">
        {/* Profile Card */}
        <div className="w-full relative bg-white">
          <div className="bg-[var(--base-color)] h-24 w-full"></div>
          <div className="absolute top-14 left-1/2 transform -translate-x-1/2">
            <div className="w-20 h-20 rounded-full bg-white flex items-center justify-center text-2xl font-medium text-[#333] shadow-md">
              {getInitials((user_data?.role == 'b2c') ? user_data?.first_name + " " + user_data?.last_name : user_data?.company_name)}
            </div>
          </div>
          <div className="pt-10 text-center">
            <h3 className="text-lg font-semibold text-black">{(user_data?.role == 'b2c') ? (user_data?.first_name || 'User') + " " + (user_data?.last_name || '') : (user_data?.company_name || '')}</h3>
            <p className="text-sm text-gray-600">{user_data?.email}</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="py-4 text-sm text-gray-700 flex flex-col">
          {tabs.map(({ id, icon, label }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-3 px-6 py-3 text-left transition cursor-pointer hover:bg-gray-200 ${activeTab === id
                ? "text-[var(--base-color)] bg-[#fdecea] border-l-4 border-[var(--base-color-active)]"
                : "hover:bg-gray-100"
                }`}
            >
              {icon} {label}
            </button>
          ))}
          <button
            onClick={handleDelete}
            className={`flex items-center gap-3 px-6 py-3 text-left transition cursor-pointer hover:bg-gray-200 $
                "hover:bg-gray-100"
                }`}
          >
            <MdDelete /> Delete Account
          </button>
        </nav>
        {/* Logout Button */}
        <div className="px-6 py-4">
          <button
            onClick={handleLogout}
            className="w-full cursor-pointer bg-[var(--base-color)] hover:bg-[var(--base-color-hover)] text-white py-2 rounded flex items-center justify-center gap-2"
          >
            <FaSignOutAlt /> Log Out
          </button>
        </div>
      </aside>

      {/* Main Dashboard Content */}
      <main className="flex-1 bg-white rounded-lg shadow p-6 space-y-6">
        {activeTab === "dashboard" && <MyDashboard />}
        {activeTab === "my-orders" && <MyOrders />}
        {activeTab === "saved-address" && <SavedAddresses />}
        {activeTab === "my-wallet" && <WalletComp />}
        {activeTab == "my-enquiries" && <MyEnquiries />}
        {activeTab == "refund-history" && <Not_Found heading={'No Refund History'} />}
        {/* Other Tabs */}
        {/* {activeTab !== "dashboard" &&
          activeTab !== "my-orders" &&
          activeTab !== "saved-address" &&
          activeTab !== "my-wallet" && (
            <div className="text-gray-500 text-sm">
              Content for "{tabs.find((tab) => tab.id === activeTab)?.label}"
              will appear here.
            </div>
          )} */}
      </main>
    </div>
  ) : <div className="h-screen w-full"></div>;
}
