 
 
import React, { useCallback, useState } from "react";
import { DataGrid } from "@mui/x-data-grid";
import { useTheme } from "../../provider/ThemeProvider";
import { DatagridSx, ProductStatus } from "../../constant";
import LoadingButton from "../../sharedComponents/LoadingButton";
import { Button } from "@mui/material";
import { debounce } from "lodash";
import SearchIcon from "@mui/icons-material/Search";
import { useNavigate } from "react-router-dom";
import FilterListIcon from "@mui/icons-material/FilterList";
import DownloadIcon from '@mui/icons-material/Download';
import OrderListDropdowns from "../../sharedComponents/OrderListDropdowns"
import SwapVertIcon from "@mui/icons-material/SwapVert";


const AbandonedCheckoutsTable = (props) => {
  const { theme } = useTheme();
  const navigate = useNavigate();
  const { totalCount } = props;
  const [search, setSearch] = useState("");


  const [loading, setLoading] = useState(false);
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(0);

  const columns = [
    {
      field: "SNo",
      headerName: "S.No.",
      width: 150,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div>
          <p className="text-blackPri text-[14px]">{params?.value || "ID"}</p>
        </div>
      ),
    },
    // {
    //   field: "image",
    //   headerName: "Image",
    //   width: 150,
    //   sortable: false,
    //   disableColumnMenu: true,
    //   renderCell: (params) => (
    //     <div>
    //       <img
    //         className="w-[40px] h-[40px] object-contain"
    //         src={params.value}
    //         alt="product"
    //       />
    //     </div>
    //   ),
    // },
    {
      field: "CustomerName",
      headerName: "Customer Name",
      width: 150,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div>
          <p className="text-blackPri text-[14px]">{params?.value}</p>
        </div>
      ),
    },
    {
      field: "EmailPhone",
      headerName: "Email/Phone",
      width: 150,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div>
          <p className="text-blackPri text-[14px]">{params?.value}</p>
        </div>
      ),
    },
    {
      field: "ProductsAbandoned",
      headerName: "Products Abandoned",
      width: 150,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div>
          <p className=" py-[2px] text-black font-normal text-[14px]">

            {"Silk Dupatta (2) "}</p>
          <p className=" py-[2px] text-black font-normal text-[14px]">

            {"Cotton Kurta (1)"}</p>

        </div>
      ),
    },
    {
      field: "CartValue",
      headerName: "Cart Value (₹)",
      width: 150,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div>
          <p className="text-blackPri text-[14px]">{params?.value}</p>
        </div>
      ),
    },
    {
      field: "AbandonmentTime",
      headerName: "Abandonment Time",
      width: 150,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div>
          <p className="text-blackPri text-[14px]">{params?.value}</p>
        </div>
      ),
    },
    {
      field: "LastActivity",
      headerName: "Last Activity",
      width: 150,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div>
          <p className="text-blackPri text-[14px]">{params?.value}</p>
        </div>
      ),
    },
    {
      field: "RecoveryStatus",
      headerName: "Recovery Status",
      width: 150,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div>
          <p className="text-blackPri text-[14px]">{params?.value}</p>
        </div>
      ),
    },
    {
      field: "detail",
      headerName: "View Detail",
      width: 150,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div>
          <Button
            variant="text"
            className="other-buttons"
            onClick={() => {
              navigate(`/edit-product/${params?.row?.id}`);
            }}
          >
            View
          </Button>
        </div>
      ),
    },
  ];
  const rows = [
    {
      id: 1,
      SNo: "01",
      CustomerName: "Harshita",
      EmailPhone: "harsita.18pixels@gmail.com",
      ProductsAbandoned: "-",
      CartValue: "₹3,500	",
      AbandonmentTime: "2025-02-01 18:30",
      LastActivity: "Viewed Payment Page",
      RecoveryStatus: "Not Recovered"

    },
    {
      id: 1,
      SNo: "01",
      CustomerName: "Harshita",
      EmailPhone: "harsita.18pixels@gmail.com",
      ProductsAbandoned: "-",
      CartValue: "₹3,500	",
      AbandonmentTime: "2025-02-01 18:30",
      LastActivity: "Viewed Payment Page",
      RecoveryStatus: "Not Recovered"

    },
    {
      id: 1,
      SNo: "01",
      CustomerName: "Harshita",
      EmailPhone: "harsita.18pixels@gmail.com",
      ProductsAbandoned: "-",
      CartValue: "₹3,500	",
      AbandonmentTime: "2025-02-01 18:30",
      LastActivity: "Viewed Payment Page",
      RecoveryStatus: "Not Recovered"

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
    <div className="bg-primary rounded-sm">


      <div className="flex md:flex-row flex-col-reverse justify-between items-center mt-3 mb-3 mx-5  gap-2">
        <div className="flex flex-row gap-2 items-center overflow-x-auto scrollbar-none w-full">
          <OrderListDropdowns />
        </div>
        <div className="flex flex-row gap-2 md:w-1/2 w-full items-center">
          <div className="relative w-full">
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
              className="w-full text-grey600  pl-10 pr-4 py-[8px] border-grey200 border-[1px]   rounded-[12px]  placeholder-gray-500 focus:outline-none focus:ring-0 focus:ring-lightBlue"
            />
          </div>
          <FilterListIcon />
          <SwapVertIcon />
        </div>
      </div>
      <div
        style={{
          minHeight: 400,
          height: 800,
          width: "100%",
          position: "relative",
        }}
      >
        <DataGrid
          // checkboxSelection
          getRowId={(val) => val?.id}
          rows={rows}
          columns={columns}
          sx={{
            "& .MuiDataGrid-row": {
              height: "70px", // Increase row height
              alignItems: "center", // Align content in the middle
            },
            "& .MuiDataGrid-cell": {
              padding: "8px", // Increase padding inside cells
              display: "flex",
              alignItems: "center", // Center content in each cell
            },
            "& .MuiDataGrid-columnHeader": {
            },
          }}
          getRowHeight={() => 80} // Ensure all rows have the same height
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


        {/* <DataGrid
          checkboxSelection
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
        /> */}

        {loading && (
          <div className="black-button">
            <LoadingButton type="hash" size={30} />
          </div>
        )}
      </div>
    </div>
  );
};
export default AbandonedCheckoutsTable;
