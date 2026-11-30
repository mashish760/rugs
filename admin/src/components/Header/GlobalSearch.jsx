import React, { useState } from "react";
import { Autocomplete, TextField, InputAdornment, Box } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import { debounce } from "lodash";

const GlobalSearch = () => {
  const [inputValue, setInputValue] = useState("");
  const [options, setOptions] = useState([]); // Replace with your data type

  const fetchOptions = debounce((query) => {
    if (query) {
      const apiResponse = Array(10)
        .fill("")
        .map((_, index) => `${query} Result ${index + 1}`);
      setOptions(apiResponse);
    } else {
      setOptions([]);
    }
  }, 500);

  const handleInputChange = (_event, newInputValue) => {
    setInputValue(newInputValue);
    fetchOptions(newInputValue);
  };

  // return (
  //   // <div className="w-[600px]" >
  //   //   <Autocomplete
  //   //     freeSolo
  //   //     options={options}
  //   //     inputValue={inputValue}
  //   //     onInputChange={handleInputChange}
  //   //     renderInput={(params) => (
  //   //       <TextField
  //   //         {...params}
  //   //         placeholder="Search"
  //   //         variant="filled"
  //   //         InputProps={{
  //   //           ...params.InputProps,
  //   //           startAdornment: (
  //   //             <InputAdornment position="end">
  //   //               <SearchIcon sx={{ fontSize:"19px", color: "#ABABAB" }} />
  //   //             </InputAdornment>
  //   //           ),
  //   //           endAdornment: (
  //   //             <InputAdornment position="end">
  //   //               <div className="flex items-center gap-1">
  //   //                 <span className="inline-flex items-center  text-[10px] rounded-md bg-[#373737] px-1  font-bold text-[#ABABAB] ring-1 ring-gray-500/10 ring-inset">
  //   //                   CTRL
  //   //                 </span>
  //   //                 <span className="inline-flex items-center text-[10px] rounded-md bg-[#373737]  px-2   font-bold text-[#ABABAB] ring-1 ring-gray-500/10 ring-inset">
  //   //                   K
  //   //                 </span>
  //   //               </div>
  //   //             </InputAdornment>
  //   //           ),
  //   //           disableUnderline: true, // Removes the bottom underline
  //   //         }}
  //   //         sx={{
  //   //           display: "flex",
  //   //           alignItems: "center",
  //   //           "& .MuiInputBase-input::placeholder": {
  //   //             color: "#ABABAB", // Placeholder text in red
  //   //             opacity: 1,  fontSize: "14px",

  //   //           },
  //   //           "& .MuiFilledInput-root": {
  //   //             paddingTop: 0,
  //   //             height: "38px",
  //   //             border: "1px solid #595959",
  //   //             borderRadius: "12px",
  //   //             backgroundColor: "#262626",
  //   //           },
  //   //           "& .MuiFilledInput-underline:before, & .MuiFilledInput-underline:after":
  //   //             {
  //   //               borderColor: "#F7F8F8",
  //   //             },
  //   //         }}

  //   //       />

  //   //     )}

  //   //     renderOption={(props, option) => (
  //   //       <Box
  //   //         key={Math.random()}
  //   //         component="li"
  //   //         {...props}
  //   //         sx={{
  //   //           display: "flex",
  //   //           alignItems: "center",
  //   //           padding: "8px 16px",
  //   //           fontSize: "14px",
  //   //           cursor: "pointer",
  //   //           "&:hover": {
  //   //             backgroundColor: "#f5f5f5",
  //   //           },
  //   //         }}
  //   //         onClick={() => {
  //   //           setInputValue(option);
  //   //           setOptions([]);
  //   //         }}
  //   //       >
  //   //          <span className="inline-flex items-center rounded-md bg-gray-50 px-2 py-1 text-xs font-medium text-gray-600 ring-1 ring-gray-500/10 ring-inset">
  //   //       ctrl
  //   //     </span>
  //   //     <span className="inline-flex items-center rounded-md bg-gray-50 px-2 py-1 text-xs font-medium text-gray-600 ring-1 ring-gray-500/10 ring-inset">
  //   //     k
  //   //   </span>
  //   //         {option}
  //   //       </Box>
  //   //     )}
  //   //   />
  //   // </div>
  // );
};

export default GlobalSearch;
