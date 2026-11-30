import React, { useState } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';

export default function OrderListHeader() {

 

  return (
    <div>
      <div className="w-full bg-white  px-4 py-4     flex flex-col mt-5 rounded-xl shadow relative">
        {/* Calendar Popup (Positioned Above Table) */}
      
          
        
        {/* Enable horizontal scrolling for smaller screens */}
        <div className="flex w-full overflow-x-auto rounded-lg overflow-y-hidden scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
          <div className="w-[25%]   hover:bg-gray-100 hover:rounded-lg cursor-pointer gap-2 items-center calender-icon flex border-r px-4 py-2 relative min-w-[150px]">
            <button  className='flex gap-2'>
              <CalendarMonthIcon  />
              <h1 className='text-[#303030] text-[15px] font-[500]'>All Time</h1>

            </button>
          </div>

          <div className="w-[35%] calender-icon hover:bg-gray-100 hover:rounded-lg cursor-pointer border-r px-4 py-2 min-w-[150px]">
            <span className="border-b border-grey400 text-[#303030] text-[15px] font-[500] border-dashed">Amount Spend</span>
            <h1 className='text-[#303030] text-[15px] font-medium'>₹1,098.00</h1>
          </div>
          <div className="w-[45%] calender-icon  hover:bg-gray-100 hover:rounded-lg cursor-pointer   px-4 py-2 min-w-[200px]">
            <span className="border-b border-grey400  text-[#303030] text-[15px] font-[500] border-dashed">Orders</span>
            <h1 className='text-[#303030] text-[15px] font-medium'>1</h1>
          </div>
         
         
          {/* <div className="w-[15%] calender-icon border border-[#EBEBEB] px-4 py-2 min-w-[150px]">
            <span className="border-b border-grey400 border-dashed text-[#898b92]" >Returns</span>
            <h1 className='text-[#898b92]'>0 --</h1>
          </div> */}
         
         
        </div>
      </div>
    </div>
  );
}