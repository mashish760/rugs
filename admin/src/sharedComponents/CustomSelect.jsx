import React from "react";
import { MenuItem, Select } from "@mui/material";
import { styled } from "@mui/material/styles";

const CustomSelect = styled(Select)({
  "& .MuiOutlinedInput-notchedOutline": {
    border: "none", // Remove border
  },
  "&:hover .MuiOutlinedInput-notchedOutline": {
    border: "none", // Remove border on hover
  },
  "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
    border: "none", // Remove border on focus
  },
  "&.MuiSelect-select": {
    width: "100%",
  },
});

const CustomSelectDropdown = (props) => {
  const { selectedValue, handleChange, data = [] } = props;

  return (
    <CustomSelect
      value={selectedValue}
      onChange={(e) => handleChange(e?.target?.value)}
      displayEmpty
      inputProps={{ "aria-label": "Select option" }}
      disableUnderline
      className="text-textSec text-[16px]"
      sx={{ width: "100%", height: "45px" }}
    >
      {data?.map((i) => {
        return (
          <MenuItem value={i?.value} key={i?.value}>
            {i?.label}
          </MenuItem>
        );
      })}
    </CustomSelect>
  );
};

export default CustomSelectDropdown;
