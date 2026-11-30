 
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

const BlogTable = ({ totalCount }) => {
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
        field: "image",
        headerName: "Image",
flex:2,        sortable: true,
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
      field: "Title",
          headerName: "Title",
flex:4,      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <p className="text-blackPri text-[14px]">{params.value}</p>
      ),
    },
    {
      field: "Visibility",
        headerName: "Visibility",
flex:2,      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
          <div className="bg-[#AFFEBF] rounded-lg px-2 py-1">
        <p className="text-blackPri text-[14px]">{params.value}</p>
        </div >
      ),
    },
    {
      field: "Author",
        headerName: "Author",
flex:2,      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <p className="text-blackPri text-[14px]">{params.value}</p>
      ),
    },
    {
      field: "Blog",
      headerName: "Blog",
flex:2,      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <p className="text-blackPri text-[14px]">{params.value}</p>
      ),
    },
    {
      field: "Updated",
        headerName: "Updated",
flex:2,      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <p className="text-blackPri text-[14px]">{params.value}</p>
      ),
    },
    {
      field: "published",
        headerName: "published",
flex:2,      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <p className="text-blackPri text-[14px]">{params.value}</p>
      ),
    },
   
  
    
  
    {
      field: "actions",
      headerName: "Action",
flex:1,      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <Button
          onClick={(e) => handleActionClick(e, params)}
          aria-describedby={id}
        >
          <MoreVert sx={{ fontSize : "20px", color : "black"}} />
        </Button>
      ),
    },
  ];

  const rows = [
    {
      id: "1",
          image: "https://truebuymart-admin.in/cdn/shop/files/WK02GT001500_a76d3bc7-762b-4907-a856-d09fa0247b4d.webp?v=1744350558&width=1080",
          Title: "Top bags brand that you need to know",
          Visibility: "Visible",
          Author: "John Doe",
          Blog: "News",
          Updated: "May 20 at 2:09pm",
          published: "May 21 at 5:09pm",
      
    },
    {
        id: "2",
        image: "https://truebuymart-admin.in/cdn/shop/files/WK02GT001500_a76d3bc7-762b-4907-a856-d09fa0247b4d.webp?v=1744350558&width=1080",
        Title: "Top bags brand that you need to know",
        Visibility: "Visible",
        Author: "John Doe",
        Blog: "News",
        Updated: "May 20 at 2:09pm",
        published: "May 21 at 5:09pm",
    },
    {
        id: "3",
        image: "https://truebuymart-admin.in/cdn/shop/files/WK02GT001500_a76d3bc7-762b-4907-a856-d09fa0247b4d.webp?v=1744350558&width=1080",
        Title: "Top bags brand that you need to know",
        Visibility: "Visible",
        Author: "John Doe",
        Blog: "News",
        Updated: "May 20 at 2:09pm",
        published: "May 21 at 5:09pm",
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
        
        </div>

        <div className="relative md:w-1/2 w-full">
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
            onChange={(e) => debouncedSearch(e.target.value)}
            placeholder="Try Searching"
            className="w-full text-grey600 pl-10 pr-4 py-[8px] border-grey200 border-[1px] rounded-[12px] placeholder-gray-500 focus:outline-none focus:ring-0 focus:ring-lightBlue"
          />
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
        <div className="flex flex-col p-2">
          <button
            className="flex flex-row items-start text-[#0f1419]  text-[14px] justify-start gap-2 w-full  py-1"
            onClick={() => {
              handleClose();
              navigate(`/edit-product/${selectedRow?.id}`);
            }}
          >
            <EditOutlined sx={{ fontSize: "20px", opacity:"0.6" }} /> Edit
          </button>
          <button
            className="flex flex-row items-start text-[#0f1419] justify-start gap-2  w-full py-1 "
            onClick={() => {
              handleClose();
              navigate(`/order-view`);
            }}
          >
            <VisibilityOutlined sx={{ fontSize: "20px", opacity: "0.6" }} /> View
          </button>
          <button
            className="flex flex-row items-start text-[#0f1419]  justify-start gap-2 w-full py-1"
            onClick={() => {
              handleClose();
              // Add delete logic here
            }}
          >
            <DeleteOutline sx={{ fontSize: "20px", opacity: "0.6" }} /> Delete
          </button>
        </div>
      </Popover>
    </div>
  );
};

export default BlogTable;