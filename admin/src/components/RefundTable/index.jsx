 
 
import React, { useCallback, useState,useEffect } from "react";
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
    const { totalCount, rowsData,fetchProductList } = props;
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(false);
    const [pageSize, setPageSize] = useState(10);
    const [page, setPage] = useState(0);
    const [enabled, setEnabled] = useState(false);
    const [enabledRows, setEnabledRows] = useState({});
    useEffect(() => {
        const fetchData = async () => {
          if (fetchProductList) {
            await fetchProductList({
              page: page + 1,
              limit: pageSize,
              search,
            });
          }
        };    
        fetchData();
      }, [page, pageSize, search]);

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
                        {/* <button
                            className="flex flex-row items-start text-[#0f1419] text-[14px] justify-center gap-2 py-[5px] w-full"
                            onClick={() => {
                                handleClose();
                                navigate(`/edit-product`);
                            }}
                        >
                            <EditOutlinedIcon sx={{ fontSize: "20px" }} /> Edit
                        </button> */}
                        <button
                            className="flex flex-row items-start text-[#0f1419]  justify-center gap-2 py-[5px] w-full"
                            onClick={() => {
                                handleClose();
                                navigate(`/view-order/${params?.row?.orderId}`);
                            }}
                        >
                            <VisibilityOutlinedIcon sx={{ fontSize: "20px" }} /> View
                        </button>
                        {/* <button
                            className="flex flex-row items-start text-[#0f1419]  justify-center gap-2 py-[5px] w-full"
                            onClick={() => {
                                handleClose();
                                // Add delete logic here
                            }}
                        >
                            <DeleteOutlineIcon sx={{ fontSize: "20px" }} /> Delete
                        </button> */}
                    </div>
                </Popover>
            </div>
        );
    };

    const columns = [
        {
            field: "orderNo",
            headerName: "Order No",
            flex: 2,
            sortable: false,
            disableColumnMenu: true,
            renderCell: (params) => (
                <a
                    href={`/view-order/${params?.row?.id}`}
                    className="text-blackPri text-[12px] hover:underline cursor-pointer"
                    onClick={(e) => {
                        e.preventDefault();
                        navigate(`/view-order/${params?.row?.orderId}`);
                    }}
                >
                    {params.value}
                </a>
            ),
        },
        {
            field: "custName",
            headerName: "Customer Name",
            flex: 3, sortable: false,
            disableColumnMenu: true,
            renderCell: (params) => (
                <div>
                    <p className="text-blackPri text-[14px]">{params?.value}</p>
                </div>
            ),
        },
        {
            field: "reason",
            headerName: "Reason",
            width: 200,
            sortable: false,
            disableColumnMenu: true,
            renderCell: (params) => (
                <div
                    title={params?.value}
                    style={{
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                        display: "flex",           // Important for flex-based DataGrid layout
                        alignItems: "center",
                        width: "100%",
                        height: "100%",            // Fill cell height for consistency
                    }}
                >
                    <span
                        className="text-blackPri text-[14px]"
                        style={{
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                            display: "block",
                            width: "100%",
                        }}
                    >
                        {params?.value}
                    </span>
                </div>
            ),
        },


        {
            field: "status",
            headerName: "Refund Status",
            flex: 2, sortable: false,
            disableColumnMenu: true,
            renderCell: (params) => (
                <div>
                    <p className="text-blackPri text-[14px]">{params?.value}</p>
                </div>
            ),
        },
        {
            field: "requestDateTime",
            headerName: "Requested At",
            flex: 2, sortable: false,
            disableColumnMenu: true,
            renderCell: (params) => (
                <div>
                    <p className="text-blackPri text-[14px]">{params?.value}</p>
                </div>
            ),
        },
        {
            field: "paymentDateTime",
            headerName: "Refund Date",
            flex: 2, sortable: false,
            disableColumnMenu: true,
            renderCell: (params) => (
                <div>
                    <p className="text-blackPri text-[14px]">{params?.value}</p>
                </div>
            ),
        },

        {
            field: "actions",
            headerName: "Action",
            flex: 2, sortable: false,
            disableColumnMenu: true,
            renderCell: (params) => <ActionsPopover params={params} />,
        },
    ];



    const rows = rowsData;

    //         {
    //             id: 1,
    //             SNo: "1",
    //             OrderName: "Tote Bags",
    //             CustomerName: "Rahul Tyagi",
    //             reason: "Quality not good",
    //             Status: (
    //                 <div className="bg-[#FACC15] rounded-xl px-2 py-1">
    // initiated                </div>
    //             ),
    //             CreatedAt: "12/02/2025",
    //             refundDate: "14/02/2025",


    //         },
    //         {
    //             id: 2,
    //             SNo: "2",
    //             OrderName: "IPad Cases",
    //             CustomerName: "Naina Singh ",
    //             reason: "Fabric not good",
    //             Status: (
    //                 <div className="bg-[#AFFEBF] rounded-xl px-2 py-1">
    //                 completed
    //                 </div>
    //                 ),
    //             CreatedAt: "15/02/2025",
    //             refundDate: "17/02/2025",

    //         },
    //         {
    //             id: 3,
    //             SNo: "3",
    //             OrderName: "Cable Wire",
    //             CustomerName: "Naina Singh ",
    //             reason: "Fabric not good",
    //             Status: (
    //                 <div className="bg-[#AFFEBF] rounded-xl px-2 py-1">
    //                     completed
    //                 </div>
    //             ),
    //             CreatedAt: "15/02/2025",
    //             refundDate: "17/02/2025",
    //         },
    //     ];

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
                        onChange={(e) => setSearch(e.target.value)}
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
                    rowCount={totalCount||rows?.length}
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