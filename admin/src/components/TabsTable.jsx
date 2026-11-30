 
import React, { useCallback, useState } from "react";
import { DataGrid } from "@mui/x-data-grid";
import { useTheme } from "../provider/ThemeProvider"
import { DatagridSx, ProductStatus } from "../constant";
import LoadingButton from "../sharedComponents/LoadingButton";
import { Button, Popover } from "@mui/material";
import { debounce } from "lodash";
import EditIcon from '@mui/icons-material/Edit';
import {

  Search as SearchIcon,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";

const GiftCardTable = ({ totalCount }) => {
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
      field: "Tags",
        headerName: "Tags",
     flex:3,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div className="">
          <p className="text-blackPri text-[14px]">{params.value}</p>
        </div>
      ),
    },
      {
          field: "Options",
          headerName: "Options",
          flex: 3,
          sortable: false,
          disableColumnMenu: true,
          renderCell: (params) => (
              <div className="">
                  <p className="text-blackPri text-[14px]">{params.value}</p>
                  <EditIcon/>
                  
              </div>
          ),
      },
    
     
   
  ];

  const rows = [
    {
      id: "1",
          Tags: "New Arrival",
          Options:""
   
    },
    {
        id: "2",
        Tags: "Bestseller",
        Options: ""
    },
    {
      id: "3",
        Tags: "New Arrival",
        Options: ""
    },
  ];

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
      
        sx={{
          "& .MuiPaper-root": {
            backgroundColor: "#fff !important",
            borderRadius: "12px",
            padding: "8px",
          },
        }}
      >
        
      </Popover>
    </div>
  );
};

export default GiftCardTable;