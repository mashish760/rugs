 
 
import React, { useCallback, useState } from "react";
import { DataGrid } from "@mui/x-data-grid";
import { useTheme } from "../../provider/ThemeProvider";
import { DatagridSx } from "../../constant";
import { CategoryStatus } from '../../constant/misc';
import LoadingButton from "../../sharedComponents/LoadingButton";
import { Button } from "@mui/material";
import { debounce } from "lodash";
import SearchIcon from "@mui/icons-material/Search";
import { useNavigate } from "react-router-dom";
import MoreVertIcon from '@mui/icons-material/MoreVert';
import Popover from '@mui/material/Popover';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';

const RolesTable = (props) => {
  const { theme } = useTheme();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(0);
  const [enabledRows, setEnabledRows] = useState({});

  const toggleSwitch = (id) => {
    setEnabledRows((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const ActionsPopover = ({ params }) => {
    const [anchorEl, setAnchorEl] = useState(null);

    const handleClick = (event) => {
      event.stopPropagation();
      setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
      setAnchorEl(null);
    };

    const open = Boolean(anchorEl);
    const id = open ? "avatar-menu-popover" : undefined;

    return (
      <div>
        <button
          className="other-buttons flex flex-row items-center gap-2 pl-3 pr-2 py-[6px]"
          onClick={handleClick}
        >
          <MoreVertIcon className="text-blackPri" sx={{ fontSize: "20px" }} />
        </button>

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
            width: "100%",
            "& .MuiPaper-root": {
              backgroundColor: "#fff !important",
              borderRadius: "12px",
            },
          }}
        >
          <div className="p-2 ">
                    <button
              className="flex flex-row items-start text-[#0f1419]  gap-2 py-[5px] w-full"
                        onClick={() => {
                            handleClose();
                            navigate(`/Permission`);
                        }}
                    >
                        <VisibilityOutlinedIcon sx={{ fontSize: "20px" }} /> Permission
                    </button>
          <button
              className="flex flex-row items-start text-[#0f1419] text-[14px]  gap-2 py-[5px] w-full"
              onClick={() => {
                handleClose();
                navigate(`/edit-product`);
              }}
            >
              <EditOutlinedIcon sx={{ fontSize: "20px" }} /> Edit
            </button>
           
           
          </div>
        </Popover>
      </div>
    );
  };

  const columns = [
    {
      field: "SNo",
      headerName: "S No.",
flex:2,      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div>
          <p className="text-blackPri text-[14px]">{params?.value}</p>
        </div>
      ),
    },
   
    {
      field: "Role",
      headerName: "Role",
flex:3,      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div>
          <p className="text-blackPri text-[14px]">{params?.value}</p>
        </div>
      ),
    },
    {
      field: "AssignedTo",
      headerName: "Assigned To",
      flex: 3, sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div>
          <p className="text-blackPri text-[14px]">{params?.value}</p>
        </div>
      ),
    },
    {
        field: "CreateDate",
        headerName: "Created Date",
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
flex:2,      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div className="flex justify-center">
          <label className="inline-flex relative items-center cursor-pointer">
            <input
              type="checkbox"
              className="sr-only peer"
              checked={enabledRows[params.id] || false}
              onChange={() => toggleSwitch(params.id)}
              readOnly={false}
            />
            <div
              className="w-11 h-6 bg-gray-200 rounded-full peer peer-focus:ring-red peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#affebf]"
            ></div>
          </label>
        </div>
      ),
    },
      {
        field: "actions",
        headerName: "Action",
flex:2,        sortable: false,
        disableColumnMenu: true,
        renderCell: (params) => <ActionsPopover params={params} />,
      },
  ];

  const rows = [
    {
      id: 1,
      SNo: "1",
          CreateDate: "12/05/25",
          AssignedTo:"3",
          Role: "Admin",
    },
    {
        id: 2,
        SNo: "2",
      AssignedTo: "6",

        CreateDate: "12/05/25",

        Role: "Sales",
    },
    {
      id: 3,
      SNo: "3",
      AssignedTo: "4",

        CreateDate: "12/05/25",

        Role: "Sales",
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
        <div className="flex flex-row gap-4 items-center overflow-x-auto scrollbar-none w-full">
        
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

export default RolesTable;