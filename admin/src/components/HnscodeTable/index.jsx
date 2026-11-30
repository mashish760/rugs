 
 
import React, { useCallback, useState, useEffect } from "react";
import { DataGrid } from "@mui/x-data-grid";
import { useTheme } from "../../provider/ThemeProvider";
import { DatagridSx, ProductStatus } from "../../constant";
import LoadingButton from "../../sharedComponents/LoadingButton";
import { debounce } from "lodash";
import SearchIcon from "@mui/icons-material/Search";
import { useNavigate } from "react-router-dom";
import { deleteHsnCodesAPI,changeHsnCodeStatusApi } from "../../constant/url";
import { useSetterRow } from "../../hooks/setterRow";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
    EditOutlined,
    VisibilityOutlined,
    DeleteOutline,
    MoreVert,
} from "@mui/icons-material";

import { Button, Popover } from "@mui/material";

const HnscodeTable = ({ rows, onEditHnsCode, fetchData }) => {
    const { theme } = useTheme();
    const navigate = useNavigate();
    const [anchorEl, setAnchorEl] = useState(null);
    const { callSetterRow } = useSetterRow();
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(false);
    const [pageSize, setPageSize] = useState(10);
    const [page, setPage] = useState(0);
    const [selectedRow, setSelectedRow] = useState(null);
    const [enabledRowId, setEnabledRowId] = useState(null);
    const [enabledRows, setEnabledRows] = useState({});

    // Set enabled rows when productList changes
    useEffect(() => {
        if (rows?.length) {
            const rowsStatus = {};
            rows.forEach(hsnCode => {
                rowsStatus[hsnCode.id] = hsnCode.status ==1;
            });
            setEnabledRows(rowsStatus);
        }
    }, [rows]);
    useEffect(() => {
        const defaultRow = rows?.find((row) => row?.is_default === 1);
        if (defaultRow) {
            setEnabledRowId(defaultRow.id);
        }
    }, [rows]);
    const toggleSwitch = async (id) => {
        const currentStatus = enabledRows[id];
        //const newStatus = currentStatus ? "inactive" : "active";

        // Optimistically update UI
        setEnabledRows((prev) => ({
            ...prev,
            [id]: !prev[id],
        }));

        try {
            const response = await callSetterRow({
                url: changeHsnCodeStatusApi,
                bodyData: { id },
            });

            if (response?.status) {
                toast.success(response?.msg);
            } else {
                // Rollback if API fails
                setEnabledRows((prev) => ({
                    ...prev,
                    [id]: currentStatus,
                }));
                toast.error(response?.msg || "Failed to update status");
            }
        } catch (error) {
            // Rollback if API call throws error
            setEnabledRows((prev) => ({
                ...prev,
                [id]: currentStatus,
            }));
            toast.error("An error occurred while updating status");
        }
    };


    const handleDeleteHnsCode = async () => {
        if (!selectedRow) return;

        try {
            const response = await callSetterRow({
                url: deleteHsnCodesAPI,
                bodyData: { id: selectedRow.row.id },
            });

            if (response.status || response.ok) {
                fetchData()
            } else {

            }
        } catch (err) {
            toast.error("Error occurred while deleting hns code");
        } finally {
            handleClose();
        }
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

    const handleEdit = () => {
        if (selectedRow) {
            onEditHnsCode(selectedRow.row);
            handleClose();
        }
    };

    const open = Boolean(anchorEl);
    const id = open ? "action-popover" : undefined;

    const debouncedSearch = useCallback(
        debounce((query) => {
            setPage(0);
            setSearch(query);
        }, 200),
        []
    );

    const columns = [
        {
            field: "name",
            headerName: "Name",
            flex: 3,
            sortable: false,
            disableColumnMenu: true,
            renderCell: (params) => (
                <div>
                    <p className="text-blackPri text-[14px]">{params?.value}</p>
                </div>
            ),
        },
        {
            field: "Status", headerName: "Status", flex: 1, renderCell: (params) => (
                <label className="inline-flex relative items-center cursor-pointer">
                    <input
                        type="checkbox"
                        className="sr-only peer"
                        checked={enabledRows[params.id] || false}
                        onChange={() => toggleSwitch(params.id)}
                    />
                    <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:bg-[#affebf] relative">
                        <div
                            className={`absolute top-0.5 left-[2px] bg-white border-gray-300 border rounded-full h-5 w-5 transition-all ${enabledRows[params.id] ? "translate-x-full" : ""
                                }`}
                        />
                    </div>
                </label>
            )
        },
        {
            field: "actions",
            headerName: "Action",
            flex: 2,
            sortable: false,
            disableColumnMenu: true,
            renderCell: (params) => (
                <Button onClick={(e) => handleActionClick(e, params)} aria-describedby={id}>
                    <MoreVert sx={{ fontSize: "20px", color: "black" }} />
                </Button>
            ),
        },
    ];

    return (
        <div className="bg-primary rounded-sm">
            <div className="flex md:flex-row flex-col-reverse justify-between items-center mt-3 mb-3 mx-5 gap-2">
                <div className="flex flex-row gap-2 items-center overflow-x-auto scrollbar-none w-full" />
                <div className="flex flex-row gap-2 w-full items-center">
                    {/* <div className="relative w-full">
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
                            className="w-full text-grey600 pl-10 pr-4 py-[8px] border-grey200 border-[1px] rounded-[12px] placeholder-gray-500 focus:outline-none focus:ring-0 focus:ring-lightBlue"
                        />
                    </div> */}
                </div>
            </div>
            <div style={{ minHeight: 400, height: 600, width: "100%", position: "relative" }}>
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

                <Popover
                    id={id}
                    open={open}
                    rows={rows}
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
                    <div className="flex flex-col p-2">
                        <button
                            className="flex flex-row items-start text-[#0f1419]  text-[14px] justify-start gap-2 py-[5px] w-full px-3"
                            onClick={handleEdit}
                        >
                            <EditOutlined sx={{ fontSize: "20px", opacity: "0.6" }} /> Edit
                        </button>

                        <button
                            className="flex flex-row items-start text-[#0f1419] justify-start gap-2 py-[5px] w-full px-3"
                            onClick={handleDeleteHnsCode}
                        >
                            <DeleteOutline sx={{ fontSize: "20px", opacity: "0.6" }} /> Delete
                        </button>
                    </div>
                </Popover>
            </div>
        </div>
    );
};

export default HnscodeTable;