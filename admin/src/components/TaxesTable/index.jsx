 
 
import React, { useCallback, useState } from "react";
import { DataGrid } from "@mui/x-data-grid";
import { useTheme } from "../../provider/ThemeProvider";
import { DatagridSx, ProductStatus } from "../../constant";
import LoadingButton from "../../sharedComponents/LoadingButton";
import { debounce } from "lodash";
import SearchIcon from "@mui/icons-material/Search";
import { useNavigate } from "react-router-dom";
import FilterListIcon from "@mui/icons-material/FilterList";
import SwapVertIcon from "@mui/icons-material/SwapVert";
import BorderColorOutlinedIcon from "@mui/icons-material/BorderColorOutlined";

const TaxesTable = (props) => {
  const { theme } = useTheme();
  const navigate = useNavigate();
  const { totalCount } = props;
  const [search, setSearch] = useState("");
  const [selectedTab, setSelectedTab] = useState("All");

  const [loading, setLoading] = useState(false);
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(0);

  const columns = [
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
        field: "Hash",
        headerName: "#",
        width: 350,
        sortable: false,
        disableColumnMenu: true,
        renderCell: (params) => (
          <div>
            <p className="text-blackPri text-[14px]">{params?.value}</p>
          </div>
        ),
      },
      {
        field: "Name",
        headerName: "Name",
        width: 350,
        sortable: false,
        disableColumnMenu: true,
        renderCell: (params) => (
          <div>
            <p className="text-blackPri text-[14px]">{params?.value}</p>
          </div>
        ),
      },

    {
      field: "Priority",
      headerName: "Priority",
      width: 350,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div>
          <p className="text-blackPri text-[14px]">{params?.value}</p>
        </div>
      ),
    },
    // {
    //     field: "O",
    //     headerName: "Priority",
    //     width: 350,
    //     sortable: false,
    //     disableColumnMenu: true,
    //     renderCell: (params) => (
    //       <div>
    //         <p className="text-blackPri text-[14px]">{params?.value}</p>
    //       </div>
    //     ),
    //   },
    // {
    //   field: "pp",
    //   headerName: "Parent Product",
    //   width: 350,
    //   sortable: false,
    //   disableColumnMenu: true,
    //   renderCell: (params) => (
    //     <div className="flex flex-col">
    //       <p className="text-blackPri text-[14px]">{params?.value}</p>
    //     </div>
    //   ),
    // },
    // {
    //   field: "seo",
    //   headerName: "SEO Description",
    //   width: 150,
    //   sortable: false,
    //   disableColumnMenu: true,
    //   renderCell: (params) => (
    //     <div>
    //       <RemoveRedEyeOutlinedIcon />
    //     </div>
    //   ),
    // },
    {
      field: "unavailable",
      headerName: "Option",
      width: 150,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div>
          <BorderColorOutlinedIcon />
        </div>
      ),
    },
  ];
  const rows = [
    {
      id: 1,
      Hash:"1",
      Name:"BXS",
      Priority:"2",


     
     
    },
    {
        id: 2,
        Hash:"1",
        Name:"SXC",
        Priority:"2",
  
  
       
       
      },
      {
        id: 3,
        Hash:"1",
        Name:"AXR",
        Priority:"2",
  
  
       
       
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
    <div className="bg-primary  py-4 rounded-sm">
      <div className="flex md:flex-row flex-col-reverse justify-between items-center mt-3 mb-5 mx-5  gap-2">
        <div className="flex flex-row gap-2 items-center overflow-x-auto scrollbar-none w-full">
          {ProductStatus?.filter((item) => item === "All")?.map((val, i) => {
            return (
              <button
                key={i}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedTab(val);
                }}
                className={`${
                  selectedTab === val
                    ? "bg-black text-primary"
                    : "bg-primary text-black"
                } other-buttons px-4 py-1 rounded-sm justify-center items-center flex`}
              >
                {val}
              </button>
            );
          })}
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
          height: 600,
          width: "100%",
          position: "relative",
        }}
      >
        <DataGrid
          // checkboxSelection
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
      </div>
    </div>
  );
};
export default TaxesTable;
