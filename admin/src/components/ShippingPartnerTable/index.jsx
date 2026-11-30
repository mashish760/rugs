 
import React, { useEffect, useCallback, useState } from "react";
import { DataGrid } from "@mui/x-data-grid";
import { useTheme } from "../../provider/ThemeProvider";
import { DatagridSx } from "../../constant";
import LoadingButton from "../../sharedComponents/LoadingButton";
import { Button, Popover } from "@mui/material";
import { debounce } from "lodash";
import EditIcon from "@mui/icons-material/Edit";
import { Search as SearchIcon } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";

const GiftCardTable = ({ totalCount }) => {
    const { theme } = useTheme();
    const navigate = useNavigate();

    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(false);
    const [pageSize, setPageSize] = useState(10);
    const [page, setPage] = useState(0);
    const [anchorEl, setAnchorEl] = useState(null);
    const [selectedRow, setSelectedRow] = useState(null);
    const [statusMap, setStatusMap] = useState({});

    const toggleSwitch = async (id) => {
        setStatusMap((prev) => ({
            ...prev,
            [id]: !prev[id],
        }));
    };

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

    const rows = [
        { id: "1", Tags: "Dart", Options: "", Status: true },
        { id: "2", Tags: "DTDC", Options: "", Status: false },
        { id: "3", Tags: "Dart", Options: "", Status: true },
    ];

    // Initialize statusMap from rows
    useEffect(() => {
        const map = {};
        rows.forEach((row) => {
            map[row.id] = row.Status;
        });
        setStatusMap(map);
    }, []);

    const columns = [
        {
            field: "Tags",
            headerName: "Tags",
            flex: 3,
            sortable: false,
            disableColumnMenu: true,
            renderCell: (params) => (
                <p className="text-blackPri text-[14px]">{params.value}</p>
            ),
        },
        {
            field: "Status",
            headerName: "Status",
            flex: 2,
            sortable: false,
            disableColumnMenu: true,
            renderCell: (params) => (
                <div className="flex justify-center">
                    <label className="inline-flex relative items-center cursor-pointer">
                        <input
                            type="checkbox"
                            className="sr-only peer"
                            checked={!!statusMap[params.id]}
                            onChange={() => toggleSwitch(params.id)}
                        />
                        <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-focus:ring-red peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#affebf]"></div>
                    </label>
                </div>
            ),
        },
        {
            field: "Options",
            headerName: "Options",
            flex: 3,
            sortable: false,
            disableColumnMenu: true,
            renderCell: (params) => (
                <div className="flex items-center gap-2">
                    <p className="text-blackPri text-[14px]">{params.value}</p>
                    <EditIcon />
                </div>
            ),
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
        <div className="bg-primary rounded-xl">
            <div className="flex md:flex-row flex-col-reverse justify-between items-center mt-3 mb-3 mx-5 gap-2">
                <div className="flex flex-row gap-2 items-center overflow-x-auto scrollbar-none w-full">
                    <div className="flex flex-row gap-2 items-center w-full whitespace-nowrap overflow-x-auto scrollbar-none"></div>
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
                    rowCount={totalCount || rows.length}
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
                sx={{
                    "& .MuiPaper-root": {
                        backgroundColor: "#fff !important",
                        borderRadius: "12px",
                        padding: "8px",
                    },
                }}
            ></Popover>
        </div>
    );
};

export default GiftCardTable;
