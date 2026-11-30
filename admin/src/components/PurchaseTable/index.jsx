 
 
import React, { useCallback, useState } from "react";
import { DataGrid } from "@mui/x-data-grid";
import { useTheme } from "../../provider/ThemeProvider";
import { DatagridSx, ProductStatus } from "../../constant";
import LoadingButton from "../../sharedComponents/LoadingButton";
import { Button } from "@mui/material";
import { debounce } from "lodash";

import SearchIcon from "@mui/icons-material/Search";
import FilterListIcon from "@mui/icons-material/FilterList";
import SwapVertIcon from "@mui/icons-material/SwapVert";
import ModeEditIcon from "@mui/icons-material/ModeEdit";
import MoreVertIcon from '@mui/icons-material/MoreVert';
import ActionButton  from "../../sharedComponents/ActionButton"
import { Link } from 'react-router-dom';




// In your component where you render the customer data:
const PurchaseTable = (props) => {
  const [enabled, setEnabled] = useState(false);

  const { theme } = useTheme();
  const { totalCount } = props;
  const [search, setSearch] = useState("");
  const [selectedTab, setSelectedTab] = useState("All");

  const [loading, setLoading] = useState(false);
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(0);
  

  const columns = [
    {
      field: "SNo",
      headerName: "S No.",
      width: 80,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div>
          <p className="text-blackPri text-[14px]">{params?.value}</p>
        </div>
      ),
    },
    {
      field: "Customername",
      headerName: "Customer Name",
      width: 250,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div>
          <p className="text-blackPri text-[14px]">{params?.value}</p>
        </div>
      ),
    },
    {
        field: "Emailsubscription",
        headerName: "Email Subscription",
        width: 250,
        sortable: false,
        disableColumnMenu: true,
        renderCell: (params) => (
          <div>
            <p className="text-blackPri text-[14px]">{params?.value}</p>
          </div>
        ),
      },
      {
        field: "location",
        headerName: "Location",
        width: 250,
        sortable: false,
        disableColumnMenu: true,
        renderCell: (params) => (
          <div>
            <p className="text-blackPri text-[14px]">{params?.value}</p>
          </div>
        ),
      },
      {
        field: "Orders",
        headerName: "Orders",
        width: 200,
        sortable: false,
        disableColumnMenu: true,
        renderCell: (params) => (
          <div>
            <p className="text-blackPri text-[14px]">{params?.value}</p>
          </div>
        ),
      },
     
      {
        field: "Amountspent",
        headerName: "Amount spent",
        width: 150,
        sortable: false,
        disableColumnMenu: true,
        renderCell: (params) => (
          <div>
            <p className="text-blackPri text-[14px]">{params?.value}</p>
          </div>
        ),
      },
   
  
        {
            field: "MoreAction",
            headerName: "More Action",
            width: 120,
            sortable: false,
            disableColumnMenu: true,
            renderCell: (params) => (
              <div>
               <ActionButton/>
                
              </div>
            ),
          },
  ];
  const rows = [
  
    {
      id: 1,
      SNo:"1",
      Customername: "Rahul Singh",
      Emailsubscription: (
        <div
            
            className="bg-[#AFFEBF]  text-[14px] px-2 py-1 rounded-xl"
        >


        subscribed     </div>
    ),
      location:"Noida, UP India",
      Orders:"3 Orders",
     
      Amountspent:"₹2,096.00",
  
  },
  {
    id: 2,
    SNo:"2",
    Customername: "Vishal Kumar",
    Emailsubscription:
    (
        <div
                            
        className="bg-[#E8E8E8] text-[14px] px-2 py-1 rounded-xl"
    >


    Not subscribed     </div>
    ),
    location:"Noida, UP India",
    Orders:"3 Orders",
   
    Amountspent:"₹2,096.00",

},
{
    id: 3,
    SNo:"3",
    Customername: "Godson Fernandes",
    
           Emailsubscription: (
                        <div
                            
                            className="bg-[#AFFEBF] text-[14px] px-2 py-1 rounded-xl"
                        >
        
        
                        subscribed     </div>
                    ),
    location:"Noida, UP India",
    Orders:"3 Orders",
   
    Amountspent:"₹2,096.00",

},
  ];

  const debouncedSearch = useCallback(
    debounce((query) => {
      setPage(0);
      setSearch(query);
    }, 200),
    []
  );
  return (
    <div className="bg-primary   rounded-sm">
      <div className="flex md:flex-row flex-col-reverse justify-between items-center  mt-3 mb-3 mx-5  gap-2">
        <div className="flex flex-row gap-2 items-center overflow-x-auto scrollbar-none w-full">
          <h6 className="block mb-2 text-grey600 text-[16px] font-semibold">Showing 50 of 2,688 customers
          </h6>
        </div>
        <div className="flex flex-row gap-2 md:w-1/2 w-full items-center">
          <div className="relative w-full">
            <button
              type="button"
              disabled
              className="absolute inset-y-0 left-3 flex items-center text-gray-500"
            >
              <SearchIcon sx={{ fontSize: "18px" }} />
            </button>
            <input
              type="search"
              id="search"
              maxLength={50}
              value={search}
              onChange={(e) => {
                debouncedSearch(e.target.value);
              }}
              placeholder="Try Searching"
              className="w-full text-grey600  pl-10 pr-4 py-[8px] border-grey200 border-[1px]   rounded-[12px]  placeholder-gray-500 focus:outline-none focus:ring-0 focus:ring-lightBlue"
            />
          </div>
          <FilterListIcon />
          <SwapVertIcon />
        </div>
      </div>
      <div
        style={{
          minHeight: 400,
          height: 600,
          width: "100%",
          position: "relative",
        }}
      >
        <DataGrid
        //   checkboxSelection
          getRowId={(val) => val?.id}
          rows={rows}
          columns={columns}
          sx={DatagridSx(theme)}
          pageSize={pageSize}
          page={page}
          loading={loading}
          pagination
          paginationMode="server"
          rowCount={rows?.length}
          onPageChange={(newPage) => setPage(newPage)}
          onPageSizeChange={(newPageSize) => setPageSize(newPageSize)}
          components={{
            LoadingOverlay: () => <div />,
          }}
        />

        {loading && (
          <div className="absolute inset-0 bg-black bg-opacity-10 flex justify-center items-center">
            <LoadingButton type="hash" size={30} />
          </div>
        )}
      </div>
      
    </div>
  );
};
export default PurchaseTable;
