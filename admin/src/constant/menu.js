import PeopleIcon from "@mui/icons-material/People";
import SummarizeIcon from "@mui/icons-material/Summarize";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import LogoutIcon from "@mui/icons-material/Logout";
import HomeIcon from "@mui/icons-material/Home";
import MonetizationOnIcon from "@mui/icons-material/MonetizationOn";
import SettingsIcon from "@mui/icons-material/Settings";
import StoreIcon from "@mui/icons-material/Store";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import InventoryIcon from "@mui/icons-material/Inventory";
import BusinessIcon from "@mui/icons-material/Business";

export const MenuTypes = [
  {
    id: 1,
    menu: "Home",
    role: [1, 2, 3],
    link: "/",
    icon: (val) => (
      <HomeIcon
        className={`${val?.isSelected ? "text-black" : "text-grey"}`}
        sx={{ height: 20, width: 20 }}
      />
    ),
  },
  {
    id: 2,
    menu: "Orders",
    role: [1, 2, 3],
    icon: (val) => (
      <InventoryIcon
        className={`${val?.isSelected ? "text-black" : "text-grey"}`}
        sx={{ height: 20, width: 20 }}
      />
    ),
    submenu: [
      {
        id: 1,
        submenuLabel: "All Orders",
        link: "/orders",
        role: [1, 2, 3],
      },
      {
        id: 2,
        submenuLabel: "Failed Order Logs",
        link: "/failed-order",
        role: [1, 2, 3],
      },
      {
        id: 3,
        submenuLabel: "Refunds",
        link: "/refunds",
        role: [1, 2, 3],
      },
      {
        id: 4,
        submenuLabel: "Return",
        link: "/return",
        role: [1, 2, 3],
      },
    ],
  },
  {
    id: 3,
    menu: "Products",
    role: [1, 2, 3],
    icon: (val) => (
      <ShoppingCartIcon
        className={`${val?.isSelected ? "text-black" : "text-grey"}`}
        sx={{ height: 20, width: 20 }}
      />
    ),
    submenu: [
      {
        id: 1,
        submenuLabel: "All Products",
        link: "/products",
        role: [1, 2, 3],
      },
      {
        id: 2,
        submenuLabel: "Category",
        link: "/category",
        role: [1, 2, 3],
      },
      {
        id: 3,
        submenuLabel: "Brand",
        link: "/brand",
        role: [1, 2, 3],
      },
      // {
      //   id: 4,
      //   submenuLabel: "Tags",
      //   link: "/tags",
      //   role: [1, 2, 3],
      // },
      {
        id: 5,
        submenuLabel: "Inventory",
        link: "/inventory",
        role: [1, 2, 3],
      },
      {
        id: 6,
        submenuLabel: "Attributes",
        link: "/attributes",
        role: [1, 2, 3],
      },
      // {
      //   id: 7,
      //   submenuLabel: "Product Features",
      //   link: "/product-speciality",
      //   role: [1, 2, 3],
      // },
      // {
      //   id: 8,
      //   submenuLabel: "Color",
      //   link: "/color",
      //   role: [1, 2, 3],
      // },
      // {
      //   id: 9,
      //   submenuLabel: "Set Priority",
      //   link: "/set-priority",
      //   role: [1, 2, 3],
      // },
    ],
  },

  {
    id: 4,
    menu: "Customer",
    role: [1, 2, 3],
    link: "",
    icon: (val) => (
      <PeopleIcon
        className={`${val?.isSelected ? "text-black" : "text-grey"}`}
        sx={{ height: 20, width: 20 }}
      />
    ),
    submenu: [
      {
        id: 1,
        submenuLabel: "All Customer",
        link: "/customer",
        role: [1, 2, 3],
      },
      {
        id: 7,
        submenuLabel: "Reviews",
        link: "/reviews",
        role: [1, 2, 3],
      },
    ],
  },
  {
    id: 13,
    menu: "B2B",
    role: [1, 2, 3],
    icon: (val) => (
      <BusinessIcon
        className={`${val?.isSelected ? "text-black" : "text-grey"}`}
        sx={{ height: 20, width: 20 }}
      />
    ),
    submenu: [
      {
        id: 1,
        submenuLabel: "Customers",
        link: "/b2b-users",
        role: [1, 2, 3],
      },
      {
        id: 2,
        submenuLabel: "All Enquiry",
        link: "/b2b-list",
        role: [1, 2, 3],
      },
    ],
  },
  {
    id: 8,
    menu: "Online Store (CMS)",
    role: [1, 2, 3],
    icon: (val) => (
      <StoreIcon
        className={`${val?.isSelected ? "text-black" : "text-grey"}`}
        sx={{ height: 20, width: 20 }}
      />
    ),
    submenu: [
      {
        id: 1,
        submenuLabel: "Homepage",
        link: "/home-page",
        role: [1, 2, 3],
      },
      {
        id: 2,
        submenuLabel: "Pages",
        link: "/pages",
        role: [1, 2, 3],
      },
      {
        id: 3,
        submenuLabel: "Tabs",
        link: "/tab-master",
        role: [1, 2, 3],
      },
      {
        id: 12,
        submenuLabel: "SEO",
        link: "/seo-master",
        role: [1, 2, 3],
      },
    ],
  },
  {
    id: 9,
    menu: "Point of Sale",
    role: [1, 2, 3],
    icon: (val) => (
      <MonetizationOnIcon
        className={`${val?.isSelected ? "text-black" : "text-grey"}`}
        sx={{ height: 20, width: 20 }}
      />
    ),
    submenu: [
      {
        id: 7,
        submenuLabel: "Wallet",
        link: "/wallet",
        role: [1, 2, 3],
      },
    ],
  },
  {
    id: 11,
    menu: "Reports",
    role: [1, 2, 3],
    icon: (val) => (
      <SummarizeIcon
        className={`${val?.isSelected ? "text-black" : "text-grey"}`}
        sx={{ height: 20, width: 20 }}
      />
    ),
    submenu: [
      {
        id: 1,
        submenuLabel: "Sales Report",
        link: "/sales-report",
        role: [1, 2, 3],
      },
      {
        id: 2,
        submenuLabel: "Customer Report",
        link: "/customer-report",
        role: [1, 2, 3],
      },
      {
        id: 3,
        submenuLabel: "Order Report",
        link: "/order-report",
        role: [1, 2, 3],
      },
      // {
      //   id: 4,
      //   submenuLabel: "Product Performance Report",
      //   link: "/product-performance-report",
      //   role: [1, 2, 3],
      // },
      {
        id: 5,
        submenuLabel: "Returns Report",
        link: "/return-report",
        role: [1, 2, 3],
      },
      {
        id: 6,
        submenuLabel: "Refunds Report",
        link: "/refund-report",
        role: [1, 2, 3],
      },
      // {
      //   id: 7,
      //   submenuLabel: "Subscription Report",
      //   link: "/subscription-report",
      //   role: [1, 2, 3],
      // },
    ],
  },
  {
    id: 10,
    menu: "Settings",
    role: [1, 2, 3],
    icon: (val) => (
      <SettingsIcon
        className={`${val?.isSelected ? "text-black" : "text-grey"}`}
        sx={{ height: 20, width: 20 }}
      />
    ),
    submenu: [
      // {
      //   id: 2,
      //   submenuLabel: "Currency",
      //   link: "/currency",
      //   role: [1, 2, 3],
      // },
      {
        id: 2,
        submenuLabel: "Coupon",
        link: "/discount",
        role: [1, 2, 3],
      },
      {
        id: 3,
        submenuLabel: "Taxes",
        link: "/taxes",
        role: [1, 2, 3],
      },
      {
        id: 5,
        submenuLabel: "Shipping",
        link: "/shipping",
        role: [1, 2, 3],
      },
      {
        id: 6,
        submenuLabel: "Warehouse",
        link: "/warehouse",
        role: [1, 2, 3],
      },
      {
        id: 7,
        submenuLabel: "HSN Code",
        link: "/hsn-code",
        role: [1, 2, 3],
      },
      // {
      //   id: 8,
      //   submenuLabel: "Payment Method",
      //   link: "/payment-method",
      //   role: [1, 2, 3],
      // },
      {
        id: 9,
        submenuLabel: "Brand/Company Setting",
        link: "/brand/company-setting",
        role: [1, 2, 3],
      },
      {
        id: 11,
        submenuLabel: "Return/Refund/Delivery Setting",
        link: "/return-refund-setting",
        role: [1, 2, 3],
      },
    ],
  },
];

export const ProfileMenuType = [
  {
    id: 1,
    label: "Profile",
    icon: <AccountCircleIcon className="text-gray-500" />,
  },
  {
    id: 2,
    label: "Logout",
    icon: <LogoutIcon className="text-gray-500" />,
  },
];
