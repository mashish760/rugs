import React from "react";
import { Box, Typography } from "@mui/material";
import NoDataImage from "../assets/Images/nodata.jpg"; // Replace with the actual path to your image

const CustomNoRowsOverlay = () => {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        height: "100%",
        textAlign: "center",
        padding: 2,
      }}
    >
      <img
        src={NoDataImage}
        alt="No data"
        style={{ width: "150px", marginBottom: "16px" }}
      />
      <Typography variant="h6" color="textSecondary">
        No Data Found
      </Typography>
    </Box>
  );
};

export default CustomNoRowsOverlay;
