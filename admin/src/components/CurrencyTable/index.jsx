 
 
import React, { useCallback, useState, useEffect } from "react";
import { DataGrid } from "@mui/x-data-grid";
import { useTheme } from "../../provider/ThemeProvider";
import { DatagridSx, ProductStatus } from "../../constant";
import LoadingButton from "../../sharedComponents/LoadingButton";
import { debounce } from "lodash";
import SearchIcon from "@mui/icons-material/Search";
import { useNavigate } from "react-router-dom";
import { deleteCurrencyApi, setDefaultCurrencyApi } from "../../constant/url";
import { useSetterRow } from "../../hooks/setterRow";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useDispatch } from "react-redux";
import { fetchTagSuccess } from "../../features/attributes/attributesSlice";

import {
    EditOutlined,
    VisibilityOutlined,
    DeleteOutline,
    MoreVert,
} from "@mui/icons-material";

import { Button, Popover } from "@mui/material";

const CurrencyTable = ({ totalCount, rows, onEditCurrency, fetchData }) => {
    console.log(totalCount, "***********************8");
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
    useEffect(() => {
        fetchData({ page: page + 1, pageSize });
    }, [page, pageSize]);
    useEffect(() => {
        const defaultRow = rows?.find((row) => row?.is_default === 1);
        if (defaultRow) {
            setEnabledRowId(defaultRow.id);
        }
    }, [rows]);
    const toggleSwitch = async (id) => {
        if (enabledRowId === id) {
            return;
        }

        setEnabledRowId(id);
        const response = await callSetterRow({
            url: setDefaultCurrencyApi,
            bodyData: { id },
        });

        if (response.status) {
            toast.success(response?.msg);
            fetchData();
        }
    };

    const handleDeleteCurrency = async () => {
        if (!selectedRow) return;

        try {
            const response = await callSetterRow({
                url: deleteCurrencyApi,
                bodyData: { id: selectedRow.row.id },
            });

            if (response.status || response.ok) {
                fetchData()
            } else {

            }
        } catch (err) {
            toast.error("Error occurred while deleting currency");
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
            onEditCurrency(selectedRow.row);
            handleClose();
        }
    };

    const open = Boolean(anchorEl);
    const id = open ? "action-popover" : undefined;

    const columns = [
        {
            field: "Currency",
            headerName: "Currency",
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
            field: "symbol",
            headerName: "Symbol",
            flex: 2,
            sortable: false,
            disableColumnMenu: true,
            renderCell: (params) => (
                <div className="">
                    <p className="text-blackPri text-[14px]">{params?.value}</p>
                </div>
            ),
        },
        {
            field: "Currecny",
            headerName: "Set as Default",
            flex: 2,
            sortable: false,
            disableColumnMenu: true,
            renderCell: (params) => (
                <div className="flex justify-center">
                    <label className="inline-flex relative items-center cursor-pointer">
                        <input
                            type="checkbox"
                            className="sr-only peer"
                            checked={enabledRowId === params.id}
                            onChange={() => toggleSwitch(params.id)}
                        />
                        <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-focus:ring-red peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#affebf]"></div>
                    </label>
                </div>
            ),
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
                            onClick={handleDeleteCurrency}
                        >
                            <DeleteOutline sx={{ fontSize: "20px", opacity: "0.6" }} /> Delete
                        </button>
                    </div>
                </Popover>
            </div>
        </div>
    );
};

export default CurrencyTable;