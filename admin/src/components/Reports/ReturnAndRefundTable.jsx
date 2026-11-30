 
import React, { useCallback, useState, useEffect } from "react";
import { DataGrid } from "@mui/x-data-grid";
import { useTheme } from "../../provider/ThemeProvider";
import { DatagridSx, returnStatus } from "../../constant";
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

const ReturnAndRefundReportTable = ({ totalCount, rows, flagFun = {}, setFlagFun = undefined }) => {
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

  const handleClose = () => {
    setAnchorEl(null);
    setSelectedRow(null);
  };
  useEffect(() => {
    flagFun({ ...setFlagFun, page: page + 1, limit: pageSize, search, selectedTab });
  }, [page, pageSize, search, selectedTab]);
  const open = Boolean(anchorEl);
  const id = open ? "action-popover" : undefined;

  const columns = [
    {
      field: "returnId",
      headerName: "Return ID",
      flex: 1.5, sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <p className="text-blackPri text-[12px]">{params.value}</p>
      ),
    },
    {
      field: "orderNo",
      headerName: "Order ID",
      flex: 1.5, sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <a
          href={`/view-order/${params?.row?.id}`}
          className="text-blackPri text-[12px] hover:underline cursor-pointer"
          onClick={(e) => {
            e.preventDefault();
            navigate(`/view-order/${params?.row?.id}`);
          }}
        >
          {params.value || 'N/A'}
        </a>
      ),
    },
    {
      field: "customer",
      headerName: "Customer",
      flex: 2, sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <p className="text-blackPri text-[12px]">{params.value}</p>
      ),
    },
   
    {
      field: "reason",
      headerName: "Reason",
      width: 200, sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div
          style={{
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}>
          <p className="text-blackPri text-[12px]" style={{
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}>{params.value}</p></div>
      ),
    },
    {
      field: "returnStatus",
      headerName: "Return Status",
      flex: 2, sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <p className="text-blackPri text-[14px]">{params.value}</p>
      ),
    },
    {
      field: "refundAmount",
      headerName: "Refund Amount",
      flex: 2, sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <p className="text-blackPri text-[14px]">{params.value}</p>
      ),
    },
    {
      field: "requestDate",
      headerName: "Request Date",
      flex: 2, sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <p className="text-blackPri text-[14px]">{params.value}</p>
      ),
    },
    {
      field: "returnDate",
      headerName: "Resolved Date",
      flex: 2.5, sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <p className="text-blackPri text-[12px]">{params.value}</p>
      ),
    },
  ];


  return (
    <div className="bg-primary shadow rounded-xl">
      <div className="flex md:flex-row flex-col-reverse justify-between items-center mt-3 mb-3 mx-5 gap-2">
        <div className="flex flex-row gap-2 items-center overflow-x-auto scrollbar-none w-full">
          <div className="flex flex-row gap-2 items-center w-full whitespace-nowrap overflow-x-auto scrollbar-none">

            {returnStatus?.map((val, i) => (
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
            ))}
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

export default ReturnAndRefundReportTable;