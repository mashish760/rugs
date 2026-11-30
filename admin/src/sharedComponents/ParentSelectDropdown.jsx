import React from "react";
import { MenuItem, Select } from "@mui/material";
import { styled } from "@mui/material/styles";
import CustomSelectDropdown from "./CustomSelect";

const CustomSelect = styled(Select)({
  "& .MuiOutlinedInput-notchedOutline": {
    border: "none",
  },
  "&:hover .MuiOutlinedInput-notchedOutline": {
    border: "none",
  },
  "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
    border: "none",
  },
  "& .MuiSelect-select": {
    width: "100%",
    padding: "10px",
  },
});

const ParentSelectDropdown = ({ selectedValue, handleChange, data = [] }) => {
  const items = Array.isArray(data) ? data : [];
  return (
    <CustomSelect
      value={selectedValue}
      onChange={(e) => handleChange(e.target.value)}
      displayEmpty
      variant="outlined"
      sx={{
        width: "100%",
        height: "45px",
        backgroundColor: "#fff",
        borderRadius: "8px",
      }}
    >
      
      
      <MenuItem value="">Select Category</MenuItem>
      {items.length>0?items.map((item) => (
        <MenuItem value={item?.value} key={item?.value}>
          {item.label}
        </MenuItem>
      )):<MenuItem value=""></MenuItem>}
    </CustomSelect>
  );
};

const ParentComponent = ({ data, selectedValue, handleChange }) => {
  return (
    <CustomSelectDropdown
      selectedValue={selectedValue}
      handleChange={handleChange}
      data={data}
    />
  );
};

export default ParentSelectDropdown;