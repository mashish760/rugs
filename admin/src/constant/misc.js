import DataThresholdingOutlinedIcon from "@mui/icons-material/DataThresholdingOutlined";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import Person2OutlinedIcon from "@mui/icons-material/Person2Outlined";
import HandshakeOutlinedIcon from "@mui/icons-material/HandshakeOutlined";
import { values } from "lodash";

export const DefaultVariantsObj = {
  one: {
    hidden: { opacity: 0, y: 40 },
    visible: { opacity: 1, y: 0, transition: { duration: 1, ease: "easeOut" } },
  },
  one2: {
    hidden: { opacity: 0, y: 40 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 1.2, ease: "easeOut" },
    },
  },
  one5: {
    hidden: { opacity: 0, y: 40 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 1.5, ease: "easeOut" },
    },
  },

  two: {
    hidden: { opacity: 0, y: 40 },
    visible: { opacity: 1, y: 0, transition: { duration: 2, ease: "easeOut" } },
  },
};

export const dbCardKeys = [
  {
    key: "1",
    value: "₹1,25,000",
    label: "Total Sales",
    label2: "Sales Today",
    link: "/",
    icon: <DataThresholdingOutlinedIcon />,
  },
  {
    key: "2",
    value: "150",
    label: "Total Customers",
    label2: "Customers Today",
    link: "/",
    icon: <Person2OutlinedIcon />,
  },
  {
    key: "3",
    value: "450",
    label: "Total Products Sold",
    label2: "Product Sold Today",
    link: "/",
    icon: <Inventory2OutlinedIcon />,
  },
  {
    key: "4",
    value: "340",
    label: "Total Orders",
    label2: "Today’s Orders",
    link: "/",
    icon: <HandshakeOutlinedIcon />,
  },
];

export const DatagridSx = (theme) => {
  const dark = {
    // Remove Outer Border
    "&.MuiDataGrid-root": {
      border: "1px solid #555 !important",
     // Force remove the default outer border
    },
    "& .MuiDataGrid-cell": {
      borderBottom: "1px solid #555 !important",
      borderRight: "1px solid #444", // Darker gray column division
      color: "#ddd",
       // Light gray text
    },
    "& .MuiDataGrid-footerContainer": {
      borderTop: "1px solid #555 !important",
      
    },
    // Header Styling
    "& .MuiDataGrid-columnHeaders": {
      backgroundColor: "#333", // Dark Gray Header
      color: "#fff", // White text for contrast
      fontWeight: "bold",
      borderBottom: "1px solid #555", // Slightly lighter border
    },
    // Column Divider (vertical lines)

    "& .MuiDataGrid-cell:last-child": {
      borderRight: "none", // Remove border for last column
    },
    "& .MuiDataGrid-columnHeader": {
      borderRight: "1px solid #555", // Column headers also have division
    },
    "& .MuiDataGrid-columnHeader:last-child": {
      borderRight: "none", // No border for last column header
     
    },

    // Remove Row Borders
    "& .MuiDataGrid-row": {
      borderBottom: "none", // Remove bottom row border
    },

    // Row Striping (Odd/Even)
    "& .MuiDataGrid-row:nth-of-type(odd)": {
      backgroundColor: "#222", // Darker Gray
   
    },
    "& .MuiDataGrid-row:nth-of-type(even)": {
      backgroundColor: "#2a2a2a", // Slightly lighter dark gray
      
    },

    "& .MuiTablePagination-toolbar": {
      // backgroundColor: "#333", // Dark background for the toolbar
      color: "#fff", // White text for dark theme
      
    },

    "& .MuiTablePagination-actions": {
      color: "#fff",
    },
    // Customize Icons (Arrow Buttons)
    "& .MuiTablePagination-actions button": {
      color: "#fff", // Ensure arrow buttons are white
    },
    // Dropdown Select
    "& .MuiTablePagination-select": {
      color: "#fff", // White text in dropdown
      backgroundColor: "#444", // Darker dropdown background
    },
    "& .MuiTablePagination-selectIcon": {
      color: "#fff", // White arrow icon in dropdown
    },
  };

  const light = {
    "&.MuiDataGrid-root": {
      border: "none",
      
      
    },
    "& .MuiDataGrid-columnHeaders": {
      backgroundColor: "var(--color-base)",
      color: "#333",
      fontWeight: "bold",
      
    },
  };

  return theme === "dark" ? dark : light;
};


export const ProductStatus = ["All","Pending","Processing","Cancelled","Rejected","Delivered","Shipped", "Out For Delivery"];
export const salesReport = ["All","Pending","Processing","Cancelled","Delivered","Web","Mobile","Admin",];
export const returnStatus = ["All","Requested","Confirmed","Rejected"];
export const refundStatus = ["All","Pending","Rejected","Complete"];

export const ProductStatusTypes = [
  {
    value: "1",
    label: "Active",
  },
  {
    value: "2",
    label: "Draft",
  },
  {
    value: "3",
    label: "Archived",
  },
 

];
export const CategoryStatus = ["All","Active","Archived"];


export const CategoryStatusTypes = [
  {
    value: "1",
    label: "Active",
  },
  {
    value: "2",
    label: "Draft",
  },
  {
    value: "3",
    label: "Archived",
  },
 

];

export const Discounts = ["All","Active","Scheduled" , "Expired"];


export const DiscountsStatus = [
  {
    value: "1",
    label: "All",
  },
  {
    value: "2",
    label: "Active",
  },
  {
    value: "3",
    label: "Scheduled",
  },
  {
    value: "4",
    label: "Expired",
  },
 

];