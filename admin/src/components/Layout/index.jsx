import * as React from "react";
import { useTheme, useMediaQuery } from "@mui/material";
import Box from "@mui/material/Box";
import CssBaseline from "@mui/material/CssBaseline";
import Header from "../Header";
import Sidebar from "../Sidebar";

const headerHeight = "66px";


const Layout = ({ children }) => {
  const theme = useTheme();
  const isBelowMedium = useMediaQuery(theme.breakpoints.down("md"));
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [isClosing, setIsClosing] = React.useState(false);
  const [drawerShrink, setDrawerShrink] = React.useState(false);
  const [drawerWidth, setDrawerWidth] = React.useState(230);

  const handleDrawerClose = () => {
    setIsClosing(true);
    setMobileOpen(false);
  };

  const handleDrawerTransitionEnd = () => {
    setIsClosing(false);
    setDrawerShrink(false);
    setDrawerWidth(260);
  };

  const handleDrawerToggle = (val) => {
    if (isBelowMedium) {
      if (!isClosing) {
        setMobileOpen(!mobileOpen);
      }
    } else {
      setDrawerWidth(val === true ? 60 : 230);
      setDrawerShrink(!drawerShrink);
    }
  };

  return (
    <Box sx={{ display: "flex" }} className="bg-[#000]  h-screen">
      <CssBaseline />
      <Header
        drawerWidth={drawerWidth}
        handleDrawerToggle={(val) => handleDrawerToggle(val)}
        headerHeight={headerHeight}
        // headerIndex={headerIndex}
        drawerShrink={drawerShrink}
      />
      <Sidebar
        headerHeight={headerHeight}
        drawerWidth={drawerWidth}
        mobileOpen={mobileOpen}
        handleDrawerTransitionEnd={handleDrawerTransitionEnd}
        handleDrawerClose={handleDrawerClose}
        drawerShrink={drawerShrink}
      />
      <Box
        component="main"
        sx={{
          width: { sm: `calc(100% - ${drawerWidth}px)`, xs: "100%" },
          mt: headerHeight,
          pb: "60px",
        }}
        className="flex flex-col bg-[#F1F1F1] overflow-y-auto scrollbar-none" style={{ borderTopRightRadius: "12px" }}

      >
        {children}
        {/* <footer
          className={`py-2 flex items-center justify-center bg-white w-full fixed bottom-0 ${
            isBelowMedium || drawerShrink ? "pr-0" : "pr-52"
          }`}
        >
          <p className="text-[12px]  text-center">© TrueByMart v1.0</p>
        </footer> */}
      </Box>
    </Box>
  );
};

export default Layout;
