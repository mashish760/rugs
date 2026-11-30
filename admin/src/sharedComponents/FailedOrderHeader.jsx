import React, { useState, useRef, useEffect } from 'react';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import 'react-date-range/dist/styles.css';
import 'react-date-range/dist/theme/default.css';
import { DateRangePicker } from 'react-date-range';
import { format } from 'date-fns';

export default function OrderListHeader() {
  const [showCalendar, setShowCalendar] = useState(false);
  const [dateRange, setDateRange] = useState({
    startDate: new Date(),
    endDate: new Date(),
    key: 'selection',
  });
  const calendarRef = useRef(null);

  const toggleCalendar = () => setShowCalendar((prev) => !prev);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (calendarRef.current && !calendarRef.current.contains(event.target)) {
        setShowCalendar(false);
      }
    };

    if (showCalendar) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showCalendar]);

  const handleDateChange = (ranges) => {
    setDateRange(ranges.selection);
    setShowCalendar(false); // Close calendar after selection
  };

  // Format date range for display
  const formatDateRange = (start, end) => {
    const formattedStart = format(start, 'dd MMM yyyy');
    const formattedEnd = format(end, 'dd MMM yyyy');
    return formattedStart === formattedEnd ? formattedStart : `${formattedStart} - ${formattedEnd}`;
  };

  return (
    <div>
      <div className="w-full bg-white px-2 py-2 flex flex-col mt-4 mb-4 rounded-xl shadow relative">

        {/* Calendar Popup */}
        {showCalendar && (
          <div className="absolute top-0 left-4 z-50 bg-white shadow-lg p-2 border rounded" ref={calendarRef}>
            <DateRangePicker
              ranges={[dateRange]}
              onChange={handleDateChange}
              moveRangeOnFirstSelection={false}
            />
          </div>
        )}

        {/* Header with Date Display */}
        <div className="flex w-full overflow-x-auto rounded-lg overflow-y-hidden scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">

          {/* Date Selector */}
          <div className="w-[35%] hover:bg-gray-100 hover:rounded-lg cursor-pointer gap-2 items-center flex border-r px-4 py-2 relative min-w-[150px]">
            <button onClick={toggleCalendar} className="flex gap-2 items-center">
              <CalendarMonthIcon />
              <h1 className="text-[#303030] text-[15px] font-[500]">
                {formatDateRange(dateRange.startDate, dateRange.endDate)}
              </h1>
            </button>
          </div>

          {/* Static Metrics */}
          <div className="w-[35%] hover:bg-gray-100 hover:rounded-lg cursor-pointer px-4 py-2 min-w-[150px]">
            <span className="border-b border-grey400 text-[#303030] text-[15px] font-[500] border-dashed">Total Orders</span>
            <h1 className="text-[#303030] text-[15px] font-medium">4</h1>
          </div>
      
          
        </div>
      </div>
    </div>
  );
}
