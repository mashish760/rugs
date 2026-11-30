 
import React, { useCallback, useState } from "react";
import { DataGrid } from "@mui/x-data-grid";
import { useTheme } from "../../provider/ThemeProvider";
import { DatagridSx, ProductStatus } from "../../constant";
import LoadingButton from "../../sharedComponents/LoadingButton";
import { Button, Popover } from "@mui/material";
import { debounce } from "lodash";
import {
  EditOutlined,
  VisibilityOutlined,
  DeleteOutline,
  MoreVert,
  Search as SearchIcon,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";

const ShippingTable = ({ totalCount=10, shippingList,onRequestClose,onShippingDelete={} }) => {
  const { theme } = useTheme();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [selectedTab, setSelectedTab] = useState("All");
  const [loading, setLoading] = useState(false);
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(0);
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedRow, setSelectedRow] = useState(null);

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
      field: "Name",
      headerName: "Name",
      flex: 2, sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <p className="text-blackPri text-[14px]">{params.value}</p>
      ),
    },
    {
      field: "Description",
      headerName: "Description",
      width:300, sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div
        style={{
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
        }}>
          <p className="text-blackPri text-[14px]" style={{
            overflow:"hidden",
            textOverflow:"ellipsis",
            whiteSpace: "nowrap",
          }} >{params.value}</p></div>
      ),
    },
    {
      field: "Rate",
      headerName: "Rate",
      flex: 2, sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <p className="text-blackPri text-[14px]">{params.value}</p>
      ),
    },



    {
      field: "actions",
      headerName: "Action",
      flex: 1,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <Button
          onClick={(e) => handleActionClick(e, params)}
          aria-describedby={id}
        >
          <MoreVert sx={{ fontSize: "20px", color: "black" }} />
        </Button>
      ),
    },
  ];
  const rows=shippingList;
  // const rows = [
  //   {
  //     id: "1",
  //     SNo: "1",
  //     Name: "Standard Shipping",
  //     Description: "Shop ₹1200 and get ₹200 off   ",


  //     Rate: "₹345",

  //   },
  //   {
  //     id: "2",
  //     SNo: "2",
  //     Name: "Standard Shipping",
  //     Description: "Shop ₹1200 and get ₹200 off   ",


  //     Rate: "₹345",
  //   },
  //   {
  //     id: "3",
  //     SNo: "3",
  //     Name: "Standard Shipping",
  //     Description: "Shop ₹1500 and get a coupan of ₹200    ",


  //     Rate: "12%",
  //   },
  // ];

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
          rowCount={10}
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
        <div className="flex flex-col p-2">
          <button
            className="flex flex-row items-start text-[#0f1419] text-[14px] justify-start gap-2 py-[5px] w-full px-3"
            onClick={() => {
              onRequestClose(selectedRow?.row);
              navigate(`#`);
            }}
            
          >
            <EditOutlined sx={{ fontSize: "20px" }} /> Edit
          </button>

          <button
            className="flex flex-row items-start text-[#0f1419] justify-start gap-2 py-[5px] w-full px-3"
            onClick={() => {
              handleClose();
              onShippingDelete(selectedRow?.row);
              // Add delete logic here
            }}
          >
            <DeleteOutline sx={{ fontSize: "20px" }} /> Delete
          </button>
        </div>
      </Popover>
    </div>
  );
};

export default ShippingTable;