 
 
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
import SwapVertIcon from "@mui/icons-material/SwapVert";
import OrderActionButton from "../../sharedComponents/OrderActionButton"

const AllVarantInventoryTable = (props) => {
  const { theme } = useTheme();
  const navigate = useNavigate();
  const { totalCount, inventoryData,fetchInventoryProductVariantList } = props;
  const [search, setSearch] = useState("");



  const [loading, setLoading] = useState(false);
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(0);
  const [columnDefs, setColumnDefs] = useState([
    {
      field: 'Available',
      // enables editing
      editable: true
    }
  ]);


  const columns = [
    {
      field: "varientId",
      headerName: "Variant Id",
      flex: 2, sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div className="flex flex-col">
          {/* <p className="text-blackPri text-[14px]">Selling Plans Ski Wax</p> */}
          <p className=" text-[13px] text-blackPri  rounded-lg  ">DBPRO{params?.value}
            {/* <span className="text-blackPri font-bold text-[10px] bg-[#FFEB78] rounded-lg px-2 py-1">4</span> */}
          </p>


        </div>
      ),
    },
    {
      field: "Product",
      headerName: "Variant Name",
      flex: 2, sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div className="flex flex-col">
          {/* <p className="text-blackPri text-[14px]">Selling Plans Ski Wax</p> */}
          <p className=" text-[13px] text-blackPri  rounded-lg  ">{params?.value}
            {/* <span className="text-blackPri font-bold text-[10px] bg-[#FFEB78] rounded-lg px-2 py-1">4</span> */}
          </p>


        </div>
      ),
    },

    {
      field: "SKU",
      headerName: "SKU",
      flex: 2, sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div>
          <p className="text-blackPri text-[14px]">{params?.value}</p>
        </div>
      ),
    },
    {
      field: "openingBalance",
      headerName: "Opening Balance",
      flex: 2, sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div>
          <p className="text-blackPri text-[14px]">{params?.value}</p>
        </div>
      ),
    },
    {
      field: "additions",
      headerName: "Additions",
      flex: 2, editable: true, // Enable inline editing
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div className="" >
          <p className="text-blackPri text-[14px] ">{params?.value}</p>
        </div>
      ),
    },


    {
      field: "reductions",
      headerName: "Reductions",
      flex: 2, sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div className="">
          <p className="text-blackPri text-[14px]">{params?.value}</p>
        </div>
      ),
    },

    {
      field: "closingBalance",
      headerName: "Closing Balance",
      width: 200,
      flex: 2,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div className="" >
          <p className="text-blackPri text-[14px] ">{params?.value}</p>
        </div>
      ),
    },
    



    {
      field: "detail",
      headerName: "View Detail",
      flex: 2, sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div>
          <OrderActionButton params={params} type={"Variant"} fetchInventoryProductVariantList={fetchInventoryProductVariantList}/>
        </div>
      ),
    },

  ];
  const rows =inventoryData;
  const debouncedSearch = useCallback(
    debounce((query) => {
      setPage(0);
      setSearch(query);
    }, 200),
    []
  );
  return (
    <div className="bg-primary  rounded-xl shadow">
      <div className="flex md:flex-row flex-col-reverse justify-between items-center mt-3 mb-3 mx-5  gap-2">
        <div className="flex flex-row gap-2 items-center overflow-x-auto scrollbar-none w-full">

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
          getRowId={(val) => val?.varientId}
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

          processRowUpdate={(newRow, oldRow) => {
            return { ...oldRow, ...newRow };
          }}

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
export default AllVarantInventoryTable;
