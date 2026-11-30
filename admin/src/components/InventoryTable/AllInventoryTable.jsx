 
import React, { useState, useEffect } from "react";
import { DataGrid } from "@mui/x-data-grid";
import { useTheme } from "../../provider/ThemeProvider";
import { DatagridSx } from "../../constant";
import LoadingButton from "../../sharedComponents/LoadingButton";
import SearchIcon from "@mui/icons-material/Search";
import { useNavigate } from "react-router-dom";
import FilterListIcon from "@mui/icons-material/FilterList";
import SwapVertIcon from "@mui/icons-material/SwapVert";
import OrderActionButton from "../../sharedComponents/OrderActionButton";

const AllInventoryTable = (props) => {
  const { theme } = useTheme();
  const navigate = useNavigate();
  const { totalCount, inventoryData,fetchInventoryProductList } = props;
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(0);
  const [filteredData, setFilteredData] = useState([]);

  // Fetch all data on initial load
  useEffect(() => {
    const fetchData = async () => {
      if (fetchInventoryProductList) {
        setLoading(true);
        await fetchInventoryProductList();
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Apply search filter whenever search term or inventoryData changes
  useEffect(() => {
    if (inventoryData && inventoryData.length > 0) {
      const lowercasedSearch = search.toLowerCase();
      const filtered = inventoryData.filter(item => {
        return (
          (item.productId && item.productId.toString().toLowerCase().includes(lowercasedSearch)) ||
          (item.Product && item.Product.toLowerCase().includes(lowercasedSearch)) ||
          (item.SKU && item.SKU.toLowerCase().includes(lowercasedSearch))
        );
      });
      setFilteredData(filtered);
      setPage(0); // Reset to first page when search changes
    } else {
      setFilteredData([]);
    }
  }, [search, inventoryData]);

  // Columns definition
  const columns = [
    {
      field: "productNo",
      headerName: "Product Id",
      flex: 2, sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div className="flex flex-col">
          <p className="text-[13px] text-blackPri rounded-lg">
            {params?.value}
          </p>
        </div>
      ),
    },
 

    {
      field: "Product",
      headerName: "Product",
      width: 200, // FIXED WIDTH REQUIRED
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div
          style={{
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
            width: "100%",
          }}
          title={params?.value} // optional: show full value on hover
          className=" text-[15px] text-blackPri  rounded-lg "
        >
          {params?.value}
        </div>
      ),
    }
    ,
    {
      field: "image",
      headerName: "Image",
      flex: 2, sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div>
          <img
            className="w-[40px] h-[40px] object-contain"
            src={params.value}
            alt="product"
          />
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
        <div>
          <p className="text-blackPri text-[14px]">{params?.value}</p>
        </div>
      ),
    },
    {
      field: "reductions",
      headerName: "Reductions",
      flex: 2, sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div>
          <p className="text-blackPri text-[14px]">{params?.value}</p>
        </div>
      ),
    },
    {
      field: "closingBalance",
      headerName: "Closing Balance",
      flex: 2,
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
      flex: 2, sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div>
          <OrderActionButton params={params} fetchInventoryProductVariantList={fetchInventoryProductList}/>
        </div>
      ),
    },
  ];

  return (
    <div className="bg-primary rounded-xl shadow">
      <div className="flex md:flex-row flex-col-reverse justify-between items-center mt-3 mb-3 mx-5 gap-2">
        <div className="flex flex-row gap-2 items-center overflow-x-auto scrollbar-none w-full">
          {/* Additional filter buttons can go here */}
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
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search By ID or Product Name and SKU"
              className="w-full text-grey600 pl-10 pr-4 py-[8px] border-grey200 border-[1px] rounded-[12px] placeholder-gray-500 focus:outline-none focus:ring-0 focus:ring-lightBlue"
            />
          </div>
          <FilterListIcon className="cursor-pointer" />
          <SwapVertIcon className="cursor-pointer" />
        </div>
      </div>

      <div style={{
        minHeight: 400,
        height: 800,
        width: "100%",
        position: "relative",
      }}>
        <DataGrid
          getRowId={(val) => val?.productId}
          rows={filteredData}
          columns={columns}
          sx={DatagridSx(theme)}
          pageSize={pageSize}
          page={page}
          loading={loading}
          rowsPerPageOptions={[10, 25, 50, 100]}
          pagination
          paginationMode="client"
          onPageChange={(newPage) => setPage(newPage)}
          onPageSizeChange={(newPageSize) => {
            setPageSize(newPageSize);
            setPage(0);
          }}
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

export default AllInventoryTable;