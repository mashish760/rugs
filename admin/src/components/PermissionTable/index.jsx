 
 
import React, { useCallback, useEffect, useState } from "react";
import { DataGrid } from "@mui/x-data-grid";
import { useTheme } from "../../provider/ThemeProvider";
import { DatagridSx } from "../../constant";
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

const PermissionTable = () => {
    const { theme } = useTheme();
    const navigate = useNavigate();
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(false);
    const [pageSize, setPageSize] = useState(10);
    const [page, setPage] = useState(0);

    const rows = [
        { id: 1, Modules: "Order" },
        { id: 2, Modules: "Products" },
        { id: 3, Modules: "Customer" },
        { id: 4, Modules: "Content" },
        { id: 5, Modules: "Discount" },
        { id: 6, Modules: "Online Store" },
        { id: 7, Modules: "Point of Sale" },
    ];

    // Initialize row-specific permission state
    const [permissions, setPermissions] = useState({});

    useEffect(() => {
        const initialPermissions = {};
        rows.forEach(row => {
            initialPermissions[row.id] = {
                Read: false,
                Create: false,
                Edit: false,
                Delete: false,
                All: false,
            };
        });
        setPermissions(initialPermissions);
    }, []);

    const handleCheckboxChange = (rowId, type, value) => {
        setPermissions((prev) => {
            const updated = {
                ...prev[rowId],
                [type]: value,
            };

            if (type === "All") {
                updated.Read = value;
                updated.Create = value;
                updated.Edit = value;
                updated.Delete = value;
            } else {
                updated.All =
                    updated.Read && updated.Create && updated.Edit && updated.Delete;
            }

            return {
                ...prev,
                [rowId]: updated,
            };
        });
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
                    anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
                    transformOrigin={{ vertical: "top", horizontal: "center" }}
                    sx={{
                        "& .MuiPaper-root": {
                            backgroundColor: "#fff !important",
                            borderRadius: "12px",
                        },
                    }}
                >
                    <div className="p-2 ">
                        <button
                            className="flex flex-row items-start text-[#0f1419] justify-center gap-2 py-[5px] w-full"
                            onClick={() => {
                                handleClose();
                                navigate(`/Permission`);
                            }}
                        >
                            <VisibilityOutlinedIcon sx={{ fontSize: "20px", opacity: "0.6" }} />
                            Permission
                        </button>
                        <button
                            className="flex flex-row items-start text-[#0f1419] text-[14px] justify-center gap-2 py-[5px] w-full"
                            onClick={() => {
                                handleClose();
                                navigate(`/edit-product`);
                            }}
                        >
                            <EditOutlinedIcon sx={{ fontSize: "20px", opacity: "0.6" }} />
                            Edit
                        </button>
                        <button
                            className="flex flex-row items-start text-[#0f1419] justify-center gap-2 py-[5px] w-full"
                            onClick={handleClose}
                        >
                            <DeleteOutlineIcon sx={{ fontSize: "20px", opacity: "0.6" }} />
                            Delete
                        </button>
                    </div>
                </Popover>
            </div>
        );
    };

    const columns = [
        {
            field: "Modules",
            headerName: "Modules",
            width: 250,
            sortable: false,
            disableColumnMenu: true,
            renderCell: (params) => (
                <p className="text-blackPri text-[14px]">{params.value}</p>
            ),
        },
        ...["All", "Create", "Read", "Edit", "Delete"].map((type) => ({
            field: type,
            headerName: type === "Read" ? "View" : type,
            flex:4,
            sortable: false,
            disableColumnMenu: true,
            renderCell: (params) => (
                <input
                    type="checkbox"
                    checked={permissions[params.id]?.[type] || false}
                    onChange={(e) =>
                        handleCheckboxChange(params.id, type, e.target.checked)
                    }
                    className="w-4 h-4 border-gray-300 rounded focus:ring-2 focus:ring-gray-500"
                />
            ),
        })),
       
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
                    <p>
                        Role Name : <span className="font-semibold">Admin</span>
                    </p>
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
                        maxLength={50}
                        value={search}
                        onChange={(e) => debouncedSearch(e.target.value)}
                        placeholder="Try Searching"
                        className="w-full text-grey600 pl-10 pr-4 py-[8px] border-grey200 border-[1px] rounded-[12px] placeholder-gray-500 focus:outline-none focus:ring-0 focus:ring-lightBlue"
                    />
                </div>
            </div>

            <div style={{ minHeight: 400, height: 600, width: "100%", position: "relative" }}>
                <DataGrid
                    getRowId={(row) => row.id}
                    rows={rows}
                    columns={columns}
                    sx={DatagridSx(theme)}
                    pageSize={pageSize}
                    page={page}
                    loading={loading}
                    pagination
                    paginationMode="server"
                    rowCount={rows.length}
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

export default PermissionTable;
