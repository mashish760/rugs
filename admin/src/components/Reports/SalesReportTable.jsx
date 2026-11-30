 
import React, { useCallback, useState, useEffect } from "react";
import { DataGrid } from "@mui/x-data-grid";
import { useTheme } from "../../provider/ThemeProvider";
import { DatagridSx,salesReport } from "../../constant";
import LoadingButton from "../../sharedComponents/LoadingButton";
import { Button, Popover } from "@mui/material";
import TimelineIcon from '@mui/icons-material/Timeline';
import CancelIcon from '@mui/icons-material/Cancel';
import PrintIcon from '@mui/icons-material/Print';
import { debounce } from "lodash";
import {
  EditOutlined,
  VisibilityOutlined,
  DeleteOutline,
  MoreVert,
  Search as SearchIcon,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
const SalesReportTable = ({ totalCount, rows, flagFun = {}, setFlagFun = {} }) => {
  const { theme } = useTheme();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [selectedTab, setSelectedTab] = useState("All");
  const [loading, setLoading] = useState(false);
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(0);
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedRow, setSelectedRow] = useState(null);
  // const [rows, setRows] = useState([]);

  useEffect(() => {
    flagFun({ ...setFlagFun, page: page + 1, limit: pageSize, search,order_status:selectedTab});
  }, [page, pageSize, search,selectedTab]);

  const handleActionClick = (event, params) => {
    event.stopPropagation();
    setSelectedRow(params);
    setAnchorEl(event.currentTarget);
  };
  function capitalizeFirstWord(str) {
    if (!str) return '';
    return str[0].toUpperCase() + str.slice(1);
  }

  const handleClose = () => {
    setAnchorEl(null);
    setSelectedRow(null);
  };

  const open = Boolean(anchorEl);
  const id = open ? "action-popover" : undefined;

  const columns = [
    {
      field: "date",
      headerName: "Date",
      flex: 2, sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <p className="text-blackPri text-[12px]">{params.value}</p>
      ),
    },
    {
      field: "orderId",
      headerName: "Order ID",
      flex: 2, sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (

        <p className="text-blackPri text-[12px]">{params.value}</p>

      ),
    },
    {
      field: "customer",
      headerName: "Customer Name",
      flex: 2.5, sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <p className="text-blackPri text-[14px]">{params.value}</p>
      ),
    },
    {
      field: "channel",
      headerName: "Channel",
      flex: 2, sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <p className="text-blackPri text-[14px]">{params.value}</p>
      ),
    },
    {
      field: "unitsSold",
      headerName: "Unit Sold",
      flex: 1.5, sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div className="">
          <p className="text-blackPri text-[14px]">{params.value}</p>
        </div>
      ),
    },
    {
      field: "grossSale",
      headerName: "Sale Amount",
      flex: 2,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <p className="text-blackPri text-[12px]">{params.value}</p>
      ),
    },
    {
      field: "status",
      headerName: "Order Status",
      flex: 2, sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div
          className={`${params.value == 'processing' ? 'bg-[#007bff]' :
            params.value == 'pending' ? 'bg-[#ffc107]' : params.value == 'cancelled' ? 'bg-[#dc3545]' : 'bg-[#28a745]'

            } px-2 py-1 rounded text-center`}>
          <p className="text-blackPri text-[14px] text-white">{capitalizeFirstWord(params.value)}</p>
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
    <div className="bg-primary shadow rounded-xl">
      <div className="flex md:flex-row flex-col-reverse justify-between items-center mt-3 mb-3 mx-5 gap-2">
        <div className="flex flex-row gap-2 items-center overflow-x-auto scrollbar-none w-full">
          <div className="flex flex-row gap-2 items-center w-full whitespace-nowrap overflow-x-auto scrollbar-none">

            {salesReport?.map((val, i) => (
              <button
                key={i}
                style={{ minWidth: "80px" }}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedTab(val);
                }}
                className={`${selectedTab === val
                  ? "bg-[#c3c3c3] text-black text-[14px]"
                  : "bg-[#f5f5f5] text-black text-[14px]"
                  } other-buttons px-6 py-2 rounded-sm justify-center items-center flex`}
              >
                {val}
              </button>
            )) }
          </div>
        </div>

        {/* <div className="relative md:w-1/2 w-full">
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
            placeholder="Search By Order or Customer Name"
            className="w-full text-grey600 pl-10 pr-4 py-[8px] border-grey200 border-[1px] rounded-[12px] placeholder-gray-500 focus:outline-none focus:ring-0 focus:ring-lightBlue"
          />
        </div> */}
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
            className="flex flex-row items-start text-[#0f1419] text-[14px] justify-start gap-2 w-full py-1"
            onClick={() => {
              handleClose();
              navigate(`/view-order`);
            }}
          >
            <EditOutlined sx={{ fontSize: "18px", opacity: "0.7" }} /> View Details
          </button>
          <button
            className="flex flex-row items-start text-[#0f1419] text-[14px]  justify-start gap-2 w-full  py-1"
            onClick={() => {
              handleClose();
              navigate(`#`);
            }}
          >
            <PrintIcon sx={{ fontSize: "18px", opacity: "0.7" }} /> Print Invoice
          </button>
          <button
            className="flex flex-row items-start text-[#0f1419] text-[14px] justify-start gap-2 w-full  py-1 "
            onClick={() => {
              handleClose();
              // Add delete logic here
            }}
          >
            <CancelIcon sx={{ fontSize: "18px", opacity: "0.7" }} /> Cancel order
          </button>
          <button
            className="flex flex-row items-start text-[#0f1419] text-[14px] justify-start gap-2 w-full  py-1"
            onClick={() => {
              handleClose();
              // Add delete logic here
            }}
          >
            <TimelineIcon sx={{ fontSize: "18px", opacity: "0.7" }} /> Track Order Status
          </button>
        </div>
      </Popover>
    </div>
  );
};

export default SalesReportTable;