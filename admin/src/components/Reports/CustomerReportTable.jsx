 
import React, { useCallback, useState,useEffect } from "react";
import { DataGrid } from "@mui/x-data-grid";
import { useTheme } from "../../provider/ThemeProvider";
import { DatagridSx, ProductStatus } from "../../constant";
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

const CustomerReportTable = ({ totalCount, rows,flagFun={},setFlagFun}) => {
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
   flagFun({...setFlagFun,limit: pageSize,page:page + 1,search});
  }, [page, pageSize, search]);
  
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
      field: "CustomerID",
      headerName: "Customer ID",
      flex: 1.5, sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <p className="text-blackPri text-[12px]">{params.value}</p>
      ),
    },
    {
      field: "Name",
      headerName: "Name",
      flex: 2, sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
      
          <p className="text-blackPri text-[12px]">{params.value}</p>
      
      ),
    },
    {
      field: "Email",
      headerName: "Email",
      flex: 3, sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <p className="text-blackPri text-[12px]">{params.value}</p>
      ),
    },
    {
      field: "SignupDate",
      headerName: "SignUpDate",
      flex: 2, sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <p className="text-blackPri text-[14px]">{params.value}</p>
      ),
    },
    {
      field: "TotalOrders",
      headerName: "Total Orders",
      flex: 2, sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <p className="text-blackPri text-[14px]">{params.value}</p>
      ),
    },
    {
      field: "TotalSpent",
      headerName: "Total Spent",
      flex: 2, sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div className="rounded-lg px-2 py-1">
          <p className="text-blackPri text-[14px]">{params.value}</p>
        </div>
      ),
    },
    {
      field: "LastPurchase",
      headerName: "Last Purchase",
      flex: 2, sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div className="srounded-lg px-2 py-1">
          <p className="text-blackPri text-[12px]">{params.value}</p>
        </div>
      ),
    },
    {
      field: "Status",
      headerName: "Status",
      flex: 2,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
       <p className="text-blackPri text-[12px]">{params.value}</p>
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
            <EditOutlined sx={{ fontSize: "18px", opacity : "0.7" }} /> View Details
          </button>
          <button
            className="flex flex-row items-start text-[#0f1419] text-[14px]  justify-start gap-2 w-full  py-1"
            onClick={() => {
              handleClose();
              navigate(`#`);
            }}
          >
            <PrintIcon sx={{ fontSize: "18px",  opacity: "0.7" }} /> Download Invoice
          </button>
          <button 
            className="flex flex-row items-start text-[#0f1419] text-[14px] justify-start gap-2 w-full  py-1 "
            onClick={() => {
              handleClose();
              // Add delete logic here
            }}
          >
            <CancelIcon sx={{ fontSize: "18px",  opacity: "0.7" }} /> Cancel order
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

export default CustomerReportTable;