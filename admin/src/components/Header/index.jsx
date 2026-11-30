import * as React from "react";
import PropTypes from "prop-types";
import { Box, IconButton, Drawer, useMediaQuery } from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import logoWhitedb from "../../assets/Images/logo.png"; // Ensure this path is correct
import GlobalSearch from "./GlobalSearch";
import Notifications from "./Notification";
import { Link } from "react-router-dom";
import Sidebar from "../Sidebar/index.jsx";
import ProfileComp from "./Profile";

const Header = ({
  drawerWidth,
  handleDrawerToggle,
  headerHeight,
  drawerShrink,
}) => {
  const isTablet = useMediaQuery("(max-width: 1024px)"); // Tablets and below
  const isMobile = useMediaQuery("(max-width: 640px)"); // Mobile devices
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  return (
    <Box
      className="shadow-md w-full bg-[#1A1A1A]"
      position="fixed"
      sx={{ height: headerHeight, zIndex: 999 }}
    >
      <div className="w-full h-full flex items-center justify-between px-4">
        {/* Left: Sidebar Toggle + Logo */}
        <div className="flex items-center gap-3">
          {isMobile && ( // Show toggle button only for mobile devices
            <IconButton onClick={toggleSidebar} className="text-white">
              <MenuIcon sx={{ color: "white" }} />
            </IconButton>
          )}
          <Link to="/">
            <img
              src={logoWhitedb} // Ensure this path is correct
              className="object-contain h-[40px]"
              alt="logo"
              onError={(e) => {
                e.target.style.display = "none"; // Hide the image if it fails to load
              }}
            />
          </Link>
        </div>

        {/* Center: Responsive Search Bar */}
        <div
          className={`flex-grow flex justify-center ${
            isMobile ? "w-[250px]" : isTablet ? "w-[400px]" : "w-[600px]"
          }`}
        ></div>

        {/* Right: Notifications & Profile */}
        <div className="flex items-center gap-3">
          {/* <Notifications /> */}
          <ProfileComp />
        </div>
      </div>

      {/* Sidebar Drawer for Mobile */}
      {isMobile && ( // Show drawer only for mobile devices
        <Drawer
          anchor="left"
          open={isSidebarOpen}
          onClose={toggleSidebar}
          sx={{
            width: drawerWidth,
            flexShrink: 0,
            "& .MuiDrawer-paper": {
              width: drawerWidth,
              boxSizing: "border-box",
              backgroundColor: "white",
            },
          }}
        >
          {/* Add the logo at the top of the sidebar */}
          <div className="p-4 bg-[#1A1A1A] border-b border-[#373737]">
            <img
              src={logoWhitedb}
              className="object-contain h-[40px]"
              alt="logo"
              onError={(e) => {
                e.target.style.display = "none"; // Hide the image if it fails to load
              }}
            />
          </div>

          {/* Render the Sidebar component below the logo */}
          <Sidebar />
        </Drawer>
      )}

      {/* Overlay for Mobile */}
      {isMobile &&
        isSidebarOpen && ( // Show overlay only for mobile devices
          <div
            className="fixed inset-0 bg-black bg-opacity-50 z-30"
            onClick={toggleSidebar}
          />
        )}

      {/* Sidebar for Tablet (always visible) */}
      {isTablet &&
        !isMobile && ( // Show sidebar for tablets (not mobile)
          <Box
            sx={{
              width: drawerWidth,
              flexShrink: 0,
              position: "fixed",
              left: 0,
              top: headerHeight,
              height: `calc(100vh - ${headerHeight}px)`,
              backgroundColor: "#1A1A1A",
              zIndex: 998,
            }}
          >
            {/* Add the logo at the top of the sidebar */}
            <div className="p-4 bg-[#1A1A1A] border-b border-[#373737]">
              <img
                src={logoWhitedb}
                className="object-contain h-[40px]"
                alt="logo"
                onError={(e) => {
                  e.target.style.display = "none"; // Hide the image if it fails to load
                }}
              />
            </div>

            {/* Render the Sidebar component below the logo */}
            <Sidebar />
          </Box>
        )}
    </Box>
  );
};

Header.propTypes = {
  window: PropTypes.func,
};

export default Header;
