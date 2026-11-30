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

  return (
    <div className="w-full p-4" >
      <Autocomplete
        freeSolo
        options={options}
        inputValue={inputValue}
        onInputChange={handleInputChange}
        renderInput={(params) => (
          <TextField
            {...params}
            placeholder="Search"
            variant="filled"
            InputProps={{
              ...params.InputProps,
              startAdornment: (
                <InputAdornment position="end">
                  <SearchIcon sx={{ fontSize:"19px", color: "#ABABAB" }} />
                </InputAdornment>
              ),
              
              disableUnderline: true, // Removes the bottom underline
            }}
            sx={{
              display: "flex",
              alignItems: "center",
              "& .MuiInputBase-input::placeholder": {
                color: "#ABABAB", // Placeholder text in red
                opacity: 1,  fontSize: "14px",

              },
              "& .MuiFilledInput-root": {
                paddingTop: 0,
                height: "38px",
               
                borderRadius: "12px",
                backgroundColor: "white",
              },
              "& .MuiFilledInput-underline:before, & .MuiFilledInput-underline:after":
                {
                  borderColor: "white",
                },
            }}
            
          />
          
         
        )}
      
            
             
            
             
          
        
        renderOption={(props, option) => (
          <Box
            key={Math.random()}
            component="li"
            {...props}
            sx={{
              display: "flex",
              alignItems: "center",
              padding: "8px 16px",
              fontSize: "14px",
              cursor: "pointer",
              "&:hover": {
                backgroundColor: "#f5f5f5",
              },
            }}
            onClick={() => {
              setInputValue(option);
              setOptions([]);
            }}
          >
           
            {option}
          </Box>
        )}
      />
    </div>
  );
};

export default GlobalSearch;






