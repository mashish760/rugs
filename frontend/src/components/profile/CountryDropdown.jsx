"use client";
import React, { useEffect, useState } from "react";
import { MenuItem, Select, FormControl, InputLabel } from "@mui/material";
// import { get_countries_api } from "@/src/apis/apis";

const CountryDropdown = ({ value, onChange,label,options }) => {
 
  const handleChange = (event) => {
    if (onChange) {
      onChange(event);
    }
  };

  return (
    <div className="w-full mx-auto">
      <FormControl fullWidth variant="outlined" sx={{ borderRadius: 0 }}>
        <InputLabel
          id="country-select-label"
          sx={{
            color: "#3B3B3B",
            fontSize: "14px",
            "&.Mui-focused": { color: "#3B3B3B" },
          }}
        >
          {label}
        </InputLabel>
        <Select
          labelId="country-select-label"
          id="country-select"
          value={value}
          onChange={handleChange}
          label="Country/Region"
          // style={{zIndex:3005}}
          className="text-tertiary"
          sx={{
            // zIndex:3006,
            borderRadius: "0.25rem", // Tailwind rounded-sm equivalent
            fontSize: "14px",
            "& .MuiOutlinedInput-notchedOutline": {
              borderColor: "#D9D9D9", // Default grey border
            },
            "&:hover .MuiOutlinedInput-notchedOutline": {
              borderColor: "#D9D9D9", // Hover grey border
            },
            "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
              borderColor: "#D9D9D9", // No blue border on focus
            },
          }}
        >
          {
            options?.map((el, index) => {
              return <MenuItem style={{zIndex:3007}} key={index} value={el.name}>{el?.name}</MenuItem>
            })
          }
          {/* <MenuItem value="India">India</MenuItem>
          <MenuItem value="USA">USA</MenuItem>
          <MenuItem value="Canada">Canada</MenuItem>
          <MenuItem value="Australia">Australia</MenuItem> */}
        </Select>
      </FormControl>
    </div>
  );
};

export default CountryDropdown;
