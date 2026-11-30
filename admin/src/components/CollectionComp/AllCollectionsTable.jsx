 
 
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
import ModeEditIcon from "@mui/icons-material/ModeEdit";


const AllCollectionsTable = (props) => {
  const [enabled, setEnabled] = useState(false);

  const { theme } = useTheme();
  const navigate = useNavigate();
  const { totalCount } = props;
  const [search, setSearch] = useState("");
  const [selectedTab, setSelectedTab] = useState("All");

  const [loading, setLoading] = useState(false);
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(0);
  

  const columns = [
    {
      field: "SNo",
      headerName: "S.No",
flex:1,      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div>
          <p className="text-blackPri text-[14px]">{params?.value}</p>
        </div>
      ),
    },
    {
      field: "thumbnailimage",
      headerName: "Thumbnail Image",
flex:2,      sortable: false,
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
      field: "BannerImage",
      headerName: "Banner Image",
flex:3,      sortable: false,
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

    // {
    //   field: "title",
    //   headerName: "Title",
    //   width: 300,
    //   sortable: false,
    //   disableColumnMenu: true,
    //   renderCell: (params) => (
    //     <div className="flex flex-col">
    //       <p className="text-blackPri text-[14px]">Automated Collection</p>
    //       <p className="text-grey400 text-[14px]">{params?.value}</p>
    //     </div>
    //   ),
    // },
    {
      field: "CategoryName",
      headerName: "Category Name",
flex:4,      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div>
          <p className="text-blackPri text-[14px]">{params?.value}</p>
        </div>
      ),
    },
    {
      field: "Status",
      headerName: "Status",
flex:3,      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div>
          <div className="relative flex flex-col items-center justify-center min-h-screen overflow-hidden">
            <div className="flex">
                <label class="inline-flex relative items-center mr-5 cursor-pointer">
                    <input
                        type="checkbox"
                        className="sr-only peer"
                        checked={enabled}
                        readOnly
                    />
                    <div
                        onClick={() => {
                            setEnabled(!enabled);
                        }}
                        className="w-11 h-6 bg-gray-200 rounded-full peer  peer-focus:ring-green-300  peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"
                    ></div>
                   
                </label>
            </div>
            </div>

        </div>
      ),
    },
    

    // {
    //   field: "detail",
    //   headerName: "View Detail",
    //   width: 150,
    //   sortable: false,
    //   disableColumnMenu: true,
    //   renderCell: (params) => (
    //     <div>
         
    //         <ActionButton/>
            
    //     </div>
    //   ),
    // },
       {
          field: "detail",
          headerName: "View Detail",
flex:2,          sortable: false,
          disableColumnMenu: true,
          renderCell: (params) => (
            <div>
              <Button
                variant="text"
                className="other-buttons"
                onClick={() => {
                  navigate('#');
                }}
              >
                <ModeEditIcon/>
              </Button>
              
            </div>
          ),
        },
  ];
  const rows = [
    {
      id: 1,
      SNo:1,
      BannerImage:
        "https://truebuymart-admin/cdn/shop/files/LAWBSASA5668.webp?v=1737359352&width=540",
      thumbnailimage:
        "https://truebuymart-admin/cdn/shop/files/LAWBSASA5668_IFG_1.webp?v=1737359352&width=540",
        CategoryName: "Tote Bags",
        Status: "Active",
    
    },
    {
      id: 2,
      SNo:2,
      BannerImage:
        "https://truebuymart-admin/cdn/shop/files/AMTOPBBL5568.webp?v=1737359341&width=540",
      thumbnailimage:
        "https://truebuymart-admin/cdn/shop/files/AMTOPBBL5568.webp?v=1737359341&width=540",
        CategoryName: "Women's Bags",
        Status: "Active",
    
    },
    {
      id: 3,
      SNo:3,
      BannerImage:
        "https://truebuymart-admin/cdn/shop/files/RIIPGT001709_IFG_2_aac88c71-e974-4aeb-87bc-56d01a308038.webp?v=1737031051&width=540",
      thumbnailimage:
        "https://truebuymart-admin/cdn/shop/files/RIIPGT001709_IFG_2_aac88c71-e974-4aeb-87bc-56d01a308038.webp?v=1737031051&width=540",
        CategoryName: "IPad Cases",
        Status: "Active",
    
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
    <div className="bg-primary  rounded-sm">
      <div className="flex md:flex-row flex-col-reverse justify-between items-center  mt-3 mb-3 mx-5  gap-2">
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
export default AllCollectionsTable;
