 
 
import React, { useCallback, useState } from "react";
import { DataGrid } from "@mui/x-data-grid";
import { useTheme } from "../../provider/ThemeProvider";
import { DatagridSx } from "../../constant";
import { CategoryStatus } from '../../constant/misc';
import LoadingButton from "../../sharedComponents/LoadingButton";
import { Button } from "@mui/material";
import { debounce } from "lodash";
import SearchIcon from "@mui/icons-material/Search";
import { useNavigate } from "react-router-dom";
import MoreVertIcon from '@mui/icons-material/MoreVert';
import Popover from '@mui/material/Popover';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';

const RefundTable = (props) => {
    const { theme } = useTheme();
    const navigate = useNavigate();
    const { totalCount } = props;
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(false);
    const [pageSize, setPageSize] = useState(10);
    const [page, setPage] = useState(0);
    const [enabled, setEnabled] = useState(false);
    const [enabledRows, setEnabledRows] = useState({});

    const toggleSwitch = (id) => {
        setEnabledRows((prev) => ({
            ...prev,
            [id]: !prev[id],
        }));
    };

    const ActionsPopover = ({ params }) => {
        const [anchorEl, setAnchorEl] = useState(null);

        const handleClick = (event) => {
            event.stopPropagation();
            setAnchorEl(event.currentTarget);
        };

        const handleClose = () => {
            setAnchorEl(null);
        };

        const open = Boolean(anchorEl);
        const id = open ? "avatar-menu-popover" : undefined;

        return (
            <div>
                <button
                    className="other-buttons flex flex-row items-center gap-2 pl-3 pr-2 py-[6px]"
                    onClick={handleClick}
                >
                    <MoreVertIcon className="text-blackPri" sx={{ fontSize: "20px" }} />
                </button>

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
                        width: "100%",
                        "& .MuiPaper-root": {
                            backgroundColor: "#fff !important",
                            borderRadius: "12px",
                        },
                    }}
                >
                    <div className="p-2">
                       
                        <button
                            className="flex flex-row items-start text-[#0f1419]  justify-center gap-2 py-[5px] w-full"
                            onClick={() => {
                                handleClose();
                                navigate(`/view-failed-order`);
                            }}
                        >
                            <VisibilityOutlinedIcon sx={{ fontSize: "20px" }} /> View
                        </button>
                       
                    </div>
                </Popover>
            </div>
        );
    };

    const columns = [
        {
            field: "Order",
            headerName: "Order",
flex:2,            sortable: false,
            disableColumnMenu: true,
            renderCell: (params) => (
                <div>
                    <p className="text-blackPri text-[14px]">{params?.value}</p>
                </div>
            ),
        },

        {
            field: "Date",
            headerName: "Date",
flex:2,            sortable: false,
            disableColumnMenu: true,
            renderCell: (params) => (
                <div>
                    <p className="text-blackPri text-[14px]">{params?.value}</p>
                </div>
            ),
        },
        {
            field: "Customer",
            headerName: "Customer ",
flex:3,            sortable: false,
            disableColumnMenu: true,
            renderCell: (params) => (
                <div>
                    <p className="text-blackPri text-[14px]">{params?.value}</p>
                </div>
            ),
        },
        {
            field: "Quantity",
          headerName: "Quantity",
flex:2,            sortable: false,
            disableColumnMenu: true,
            renderCell: (params) => (
                <div>
                    <p className="text-blackPri text-[14px]">{params?.value}</p>
                </div>
            ),
        },
      {
        field: "Channel",
        headerName: "Channel",
        flex: 2, sortable: false,
        disableColumnMenu: true,
        renderCell: (params) => (
          <div>
            <p className="text-blackPri text-[14px]">{params?.value}</p>
          </div>
        ),
      },
      {
        field: "Total",
        headerName: "Total",
        flex: 2, sortable: false,
        disableColumnMenu: true,
        renderCell: (params) => (
          <div>
            <p className="text-blackPri text-[14px]">{params?.value}</p>
          </div>
        ),
      },
      {
        field: "PaymentStatus",
        headerName: "Payment Status",
        flex: 2.5, sortable: false,
        disableColumnMenu: true,
        renderCell: (params) => (
          <div>
            <div className="bg-[#d94f4f] rounded-lg px-2 py-1">
              <p className="text-white text-[14px]">{params?.value}</p></div>
          </div>
        ),
      },
      {
        field: "OrderStatus",
        headerName: "Order Status",
        flex: 2, sortable: false,
        disableColumnMenu: true,
        renderCell: (params) => (
          <div>
            <div className="bg-[#d94f4f] rounded-lg px-2 py-1">
            <p className="text-white text-[14px]">{params?.value}</p></div>
          </div>
        ),
      },
      {
        field: "PaymentMode",
        headerName: "Payment Mode",
        flex: 2, sortable: false,
        disableColumnMenu: true,
        renderCell: (params) => (
          <div>
            <div className="bg-[#FFD6A4] rounded-lg px-2 py-1">
            <p className="text-blackPri text-[14px]">{params?.value}</p></div>
          </div>
        ),
      },
//         {
//             field: "Status",
//             headerName: "Refund Status",
// flex:2,            sortable: false,
//             disableColumnMenu: true,
//             renderCell: (params) => (
//                 <div> 
//                     <p className="text-blackPri text-[14px]">{params?.value}</p>
//                 </div>
//             ),
//         },
     
       

        {
            field: "actions",
            headerName: "Action",
flex:2,            sortable: false,
            disableColumnMenu: true,
            renderCell: (params) => <ActionsPopover params={params} />,
        },
    ];

    const rows = [
        {
            id: 1,
        Order: "#5689",
        Date: "12/02/2025",
        Customer: (
          <span
            onClick={() => {
              navigate('/view-failed-order');
            }}
            className="cursor-pointer "
          >
            John Doe
          </span>
        ),
        Quantity: "1",
        Channel: "web",
        PaymentStatus: "Failed",
        Total:"345",
        OrderStatus:"Failed",
        PaymentMode:"Gpay",
          


        },
        {
          id: 2,
          Order: "#5689",
          Date: "12/02/2025",
          Customer: (
            <span onClick={()=>{
              navigate('/view-failed-order');
             
            }} className="cursor-pointer"
      >Rohan Reddy

             
            </span>
          ),
        
          Quantity: "1",
          Channel: "web",
          PaymentStatus: "Failed",
          Total: "345",
          OrderStatus: "Failed",
          PaymentMode:"Gpay",



        },
        {
          id: 3,
          Order: "#5689",
          Date: "12/02/2025",
          Customer: (
            <span onClick={()=>{
              navigate('/view-failed-order');
            
            }} className="cursor-pointer">
Ram Singh
            </span>
          ),
          Quantity: "1",
          Channel: "web",
          PaymentStatus: "Failed",
          Total: "345",
          OrderStatus: "Failed",
          PaymentMode: "Paytm",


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
        <div className="bg-primary shadow rounded-xl">
            <div className="flex md:flex-row flex-col-reverse justify-between items-center mt-3 mb-3 mx-5 gap-2">
                <div className="flex flex-row gap-4 items-center overflow-x-auto scrollbar-none w-full">
                  
                </div>

                <div className="relative md:w-1/2 w-full">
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
                        onChange={(e) => debouncedSearch(e.target.value)}
                        placeholder="Try Searching"
                        className="w-full text-grey600 pl-10 pr-4 py-[8px] border-grey200 border-[1px] rounded-[12px] placeholder-gray-500 focus:outline-none focus:ring-0 focus:ring-lightBlue"
                    />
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

export default RefundTable;