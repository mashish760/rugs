 
 
import React, { useCallback, useState } from "react";
import { DataGrid } from "@mui/x-data-grid";
import { useTheme } from "../../provider/ThemeProvider";
import { DatagridSx, ProductStatus } from "../../constant";
import LoadingButton from "../../sharedComponents/LoadingButton";
import { debounce } from "lodash";
import { Button, Popover } from "@mui/material";
import IosShareIcon from '@mui/icons-material/IosShare';
import {
    EditOutlined,
    VisibilityOutlined,
    DeleteOutline,
    MoreVert,
   
  } from "@mui/icons-material";
import SearchIcon from "@mui/icons-material/Search";
import FilterListIcon from "@mui/icons-material/FilterList";
import SwapVertIcon from "@mui/icons-material/SwapVert";

import { Link } from 'react-router-dom';
import { useNavigate } from "react-router-dom";






// In your component where you render the customer data:
const AllSegmentTable = (props) => {
    const [enabled, setEnabled] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const navigate = useNavigate();

    const { theme } = useTheme();
    const { totalCount } = props;
    const [search, setSearch] = useState("");
    const [anchorEl, setAnchorEl] = useState(null);

    const [loading, setLoading] = useState(false);
    const [pageSize, setPageSize] = useState(10);
    const [page, setPage] = useState(0);
    const handleActionClick = (event, params) => {
        event.stopPropagation();
        setSelectedRow(params);
        setAnchorEl(event.currentTarget);
      };
    
      const handleClose = () => {
        setAnchorEl(null);
        setSelectedRow(null);
      };
    
      const open = Boolean(anchorEl);
      const id = open ? "action-popover" : undefined;
    

    const columns = [
        {
            field: "SNo",
            headerName: "S No.",
flex:1,            sortable: false,
            disableColumnMenu: true,
            renderCell: (params) => (
                <div>
                    <p className="text-blackPri text-[14px]">{params?.value}</p>
                </div>
            ),
        },
        {
            field: "Name",
            headerName: "Name",
flex:4,            sortable: false,
            disableColumnMenu: true,
            renderCell: (params) => (
                <div>
                    <p className="text-blackPri text-[14px]">{params?.value}</p>
                </div>
            ),
        },
        {
            field: "NoCustomer",
            headerName: "Number of Customers",
flex:2,            sortable: false,
            disableColumnMenu: true,
            renderCell: (params) => (
                <div className="flex items-center gap-2">
                    <p className="text-blackPri text-[14px]">{params?.value}</p>
                    <p className="bg-gray-200 text-[14px]  px-2 py-1 rounded-xl ">60%</p>
                </div>
            ),
        },
        {
            field: "LastActivity",
            headerName: "Last Activity",
flex:2,            sortable: false,
            disableColumnMenu: true,
            renderCell: (params) => (
                <div>
                    <p className="text-blackPri text-[14px]">{params?.value}</p>
                </div>
            ),
        },







        // {
        //   field: "title",
        //   headerName: "Title",
        //   width: 300,
        //   sortable: false,
        //   disableColumnMenu: true,
        //   renderCell: (params) => (
        //     <div className="flex flex-col">
        //       <p className="text-blackPri text-[14px]">Automated Collection</p>
        //       <p className="text-grey400 text-[14px]">{params?.value}</p>
        //     </div>
        //   ),
        // },



        // {
        //   field: "detail",
        //   headerName: "View Detail",
        //   width: 150,
        //   sortable: false,
        //   disableColumnMenu: true,
        //   renderCell: (params) => (
        //     <div>

        //         <ActionButton/>

        //     </div>
        //   ),
        // },
 {
      field: "actions",
      headerName: "Action",
flex:1,      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <Button
          onClick={(e) => handleActionClick(e, params)}
          aria-describedby={id}
        >
          <MoreVert sx={{ fontSize : "20px", color : "black"}} />
        </Button>
      ),
    },,
    ];
    const rows = [

        {
            id: 1,
            SNo: "1",
            Name: (
                <Link
                    to={`/purchase/`}
                    className="text-[#0F1419] hover:underline cursor-pointer"
                >


                    Customers who have purchased more than once      </Link>
            ),
            NoCustomer: "450/1000",
            LastActivity: "Edited On Nov 5,2024",


        },
      
        {
            id: 3,
            SNo: "3",
            Name: (
                <Link
                    to={`/purchase`}
                    className="text-[#0F1419] hover:underline cursor-pointer"
                >


                    Abandoned checkouts in the last 30 days
                </Link>
            ),
            NoCustomer: "650/1000",
            LastActivity: "Edited On Nov 5,2024",


        },
        {
            id: 4,
            SNo: "4",
            Name: (
                <Link
                    to={`/customer-details/`}
                    className="text-[#0F1419] hover:underline cursor-pointer"
                >




                    Email Subscribers     </Link>
            ),
            NoCustomer: "550/1000",
            LastActivity: "Edited On Nov 5,2024",


        },
        {
            id: 5,
            SNo: "5",
            Name: (
                <Link
                    to={`/customer-details/`}
                    className="text-[#0F1419] hover:underline cursor-pointer"
                >




Customers who haven't purchased
</Link>
            ),
            NoCustomer: "550/1000",
            LastActivity: "Edited On Nov 5,2024",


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
                    checkboxSelection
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

      <Popover
        id={id}
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "center",
        }}
        transformOrigin={{
          vertical: "top",
          horizontal: "center",
        }}
        sx={{
          "& .MuiPaper-root": {
            backgroundColor: "#fff !important",
            borderRadius: "12px",
            padding: "8px",
          },
        }}
      >
        <div className="flex flex-col ">
          <button
            className="flex flex-row items-center text-[#3a3a3a] text-[14px] justify-start gap-2 py-[5px] w-full px-3"
            onClick={() => {
              handleClose();
              navigate(`#`);
            }}
          >
            <IosShareIcon sx={{ fontSize: "20px" }} /> Export
          </button>
         
        </div>
      </Popover>
        </div>
    );
};
export default AllSegmentTable;
