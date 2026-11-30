import * as React from "react";
import Box from "@mui/material/Box";
import Drawer from "@mui/material/Drawer";
import SideMenu from "./MenuComp";

const Sidebar = (props) => {
  const {
    drawerWidth,
    mobileOpen,
    handleDrawerTransitionEnd,
    handleDrawerClose,
    drawerShrink,
    headerHeight,
  } = props;

  return (
    <Box
      component="nav"
      sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}
      aria-label="mailbox folders"
    >
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onTransitionEnd={handleDrawerTransitionEnd}
        onClose={handleDrawerClose}
        ModalProps={{
          keepMounted: true,
        }}
        sx={{
          display: { xs: "block", sm: "none" },
          "& .MuiDrawer-paper": {
            boxSizing: "border-box",
            width: drawerWidth,
            background: "#EBEBEB",
           
          },
          "& .MuiDrawer-paper::-webkit-scrollbar": {
            display: "none",
          },
        }}
      >
        <SideMenu drawerShrink={false} headerHeight={headerHeight} />
      </Drawer>
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: "block", sm: "block" },
          "& .MuiDrawer-paper::-webkit-scrollbar": {
            display: "none",
          },
          "& .MuiDrawer-paper": {
            boxSizing: "border-box",
            width: drawerWidth,
            background: "#EBEBEB",
            top:"66px",
            borderTopLeftRadius:"12px",
            transition: "width 0.3s ease",
          },
        }}
        open
      >
        <SideMenu drawerShrink={drawerShrink} headerHeight={headerHeight} />
      </Drawer>
    </Box>
  );
};

export default Sidebar;
