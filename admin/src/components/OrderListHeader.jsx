import React, { useState, useRef, useEffect } from 'react';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import 'react-date-range/dist/styles.css';
import 'react-date-range/dist/theme/default.css';
import { DateRangePicker } from 'react-date-range';
import { format } from 'date-fns';
import { useLocation } from 'react-router-dom';
export default function OrderListHeader({flagFun = {}, orderHeader,setFlagFun }) {
  const [showCalendar, setShowCalendar] = useState(false);
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const user = queryParams.get('user');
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
    setFromDate(format(ranges.selection.startDate, 'yyyy-MM-dd'));
    setToDate(format(ranges.selection.endDate, 'yyyy-MM-dd'));
    setShowCalendar(false);
  };
  // Format date range for display
  const formatDateRange = (start, end) => {
    const formattedStart = format(start, 'dd MMM yyyy');
    const formattedEnd = format(end, 'dd MMM yyyy');
    return formattedStart === formattedEnd ? formattedStart : `${formattedStart} - ${formattedEnd}`;
  };
  useEffect(() => {
    if (fromDate && toDate) {
     let  dataFilter={ ...setFlagFun, fromDate, toDate, customerId: user }
      flagFun(dataFilter);
      
    }
  }, [fromDate, toDate]);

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
          <div className="w-[25%] hover:bg-gray-100 hover:rounded-lg cursor-pointer gap-2 items-center flex border-r px-4 py-2 relative min-w-[150px]">
            <button onClick={toggleCalendar} className="flex gap-2 items-center">
              <CalendarMonthIcon />
              <h1 className="text-[#303030] text-[15px] font-[500]">
                {formatDateRange(dateRange.startDate, dateRange.endDate)}
              </h1>
            </button>
          </div>

          {/* Static Metrics */}
          <div className="w-[15%] hover:bg-gray-100 hover:rounded-lg cursor-pointer border-r px-4 py-2 min-w-[150px]">
            <span className="border-b border-grey400 text-[#303030] text-[15px] font-[500] border-dashed">Total Orders</span>
            <h1 className="text-[#303030] text-[15px] font-medium">{orderHeader?.totalRecords}</h1>
          </div>
          <div className="w-[15%] hover:bg-gray-100 hover:rounded-lg cursor-pointer border-r px-4 py-2 min-w-[200px]">
            <span className="border-b border-grey400 text-[#303030] text-[15px] font-[500] border-dashed">Completed Orders</span>
            <h1 className="text-[#303030] text-[15px] font-medium">{orderHeader?.completedOrderCount}</h1>
          </div>
          <div className="w-[20%] hover:bg-gray-100 hover:rounded-lg cursor-pointer border-r px-4 py-2 min-w-[200px]">
            <span className="border-b border-grey400 border-dashed text-[#303030] text-[15px] font-[500]">Cancelled Orders</span>
            <h1 className="text-[#303030] text-[15px] font-medium">{orderHeader?.cancelOrderCount}</h1>
          </div>
          <div className="w-[15%] hover:bg-gray-100 hover:rounded-lg cursor-pointer border-r px-4 py-2 min-w-[150px]">
            <span className="border-b border-grey400 border-dashed text-[#303030] text-[15px] font-[500]">Return</span>
            <h1 className="text-[#303030] text-[15px] font-medium">{orderHeader?.returnOrderCount}</h1>
          </div>
          <div className="w-[15%] hover:bg-gray-100 hover:rounded-lg cursor-pointer px-4 py-2 min-w-[150px]">
            <span className="border-b border-grey400 border-dashed text-[#303030] text-[15px] font-medium">Pending</span>
            <h1 className="text-[#303030] text-[15px] font-medium">{orderHeader?.pendingOrderCount}</h1>
          </div>
        </div>
      </div>
    </div>
  );
}
