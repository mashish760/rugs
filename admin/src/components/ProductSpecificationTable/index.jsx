 
 
import React, { useCallback, useState,useEffect } from "react";
import { DataGrid } from "@mui/x-data-grid";
import { useTheme } from "../../provider/ThemeProvider";
import { DatagridSx } from "../../constant";
import LoadingButton from "../../sharedComponents/LoadingButton";
import { debounce } from "lodash";
import SearchIcon from "@mui/icons-material/Search";
import { useNavigate } from "react-router-dom";
import MoreVertIcon from '@mui/icons-material/MoreVert';
import Popover from '@mui/material/Popover';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { deleteFeatureApi } from '../../constant/url';
import { useSetterRow } from '../../hooks/setterRow';
import { toast } from "react-toastify";

const ProductSpecificationTable = (props) => {
  const { theme } = useTheme();
  const navigate = useNavigate();
  const { totalCount, rows,getFeatures } = props;
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(0);
  const [enabledRows, setEnabledRows] = useState({});
  const { callSetterRow } = useSetterRow();
  const toggleSwitch = (id) => {
    setEnabledRows((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  useEffect(() => {
      getFeatures({ page: page + 1, limit: pageSize })
    }, [pageSize, page]);
  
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

    const handleRejectReview = async (reviewId) => {
        if (window.confirm("Are you sure you want to delete this review?")) {
          try {
            setLoading(true);
            const response = await callSetterRow({
              url: deleteFeatureApi,
              bodyData: { featureId: reviewId },
            });
    
            if (response?.status) {
              getFeatures()
            } else {
              toast.success(response?.msg);
              return false;
            }
          } catch (error) {
            console.error('Error rejecting review:', error);
            alert('Failed to reject review');
          } finally {
            setLoading(false);
          }
        }
      };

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
          <div className="p-2">
            <button
              className="flex flex-row items-start text-[#0f1419] text-[14px] justify-center gap-2 py-[5px] w-full"
              onClick={() => {
                handleClose();
                navigate('/edit-product-speciality', {
                  state:params?.row
                });
              }}
            >
              <EditOutlinedIcon sx={{ fontSize: "20px" }} /> Edit
            </button>
           
            <button
              className="flex flex-row items-start text-[#0f1419]  justify-center gap-2 py-[5px] w-full"
              onClick={() => {
                handleClose();
                handleRejectReview(params.row.id);
              }}
            >
              <DeleteOutlineIcon sx={{ fontSize: "20px" }} /> Delete
            </button>
          </div>
        </Popover>
      </div>
    );
  };

  const columns = [
    {
      field: "CategoryName",
      headerName: "Category Name",
      flex: 4, sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div>
          <p className="text-blackPri text-[14px]">{params?.value}</p>
        </div>
      ),
    },
    {
      field: "ProductName",
      headerName: "Product Name",
      flex: 3, sortable: false,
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
      flex: 1,
      sortable: false,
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
      flex: 2,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => <ActionsPopover params={params} />,
    },
  ];

  return (
    <div className="bg-primary shadow rounded-xl">
      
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
          rowCount={totalCount|| rows?.length}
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

export default ProductSpecificationTable;