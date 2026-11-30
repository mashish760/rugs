import React from "react";
import Datetime from "react-datetime";
import "react-datetime/css/react-datetime.css";

const CustomDateTimePicker = ({ value, handleDateChange }) => {
  const currentDate = new Date();

  return (
    <Datetime
      value={value}
      onChange={(val) => handleDateChange(val)}
      isValidDate={(current) => current.isSameOrAfter(currentDate)}
      dateFormat="YYYY-MM-DD"
      timeFormat="HH:mm"
      className="custom-datetime-container"
      inputProps={{
        readOnly: true, // Prevent typing
        // style: { cursor: "pointer" },
        style: {
          width: "100%",
          padding: "10px",
          fontSize: "16px",
        },
      }}
    />
  );
};

export default CustomDateTimePicker;
