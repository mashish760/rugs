 
import React, { useCallback, useState,useEffect } from "react";
import { DataGrid } from "@mui/x-data-grid";
import { useTheme } from "../../provider/ThemeProvider";
import { DatagridSx } from "../../constant";
import LoadingButton from "../../sharedComponents/LoadingButton";
import StarOutlineIcon from '@mui/icons-material/StarOutline';
import { debounce } from "lodash";
import CloseIcon from '@mui/icons-material/Close';
import StarIcon from '@mui/icons-material/Star';
import {
  EditOutlined,
  DeleteOutline,
} from "@mui/icons-material";
import TaskAltIcon from '@mui/icons-material/TaskAlt';
import SearchIcon from "@mui/icons-material/Search";
import MoreVertIcon from '@mui/icons-material/MoreVert';
import Popover from '@mui/material/Popover';
import striptags from 'striptags';
import { customerReviewsDeleteAPI } from '../../constant/url';
import { useSetterRow } from '../../hooks/setterRow';
import { toast, ToastContainer } from "react-toastify";
import { useNavigate } from "react-router-dom";
const ReviewTable = (props) => {
  const { theme } = useTheme();
  const { callSetterRow } = useSetterRow();
  const { totalCount, reviewList, onReviewRejected, getReviewData } = props;
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(0);
  const navigate = useNavigate();

   useEffect(() => {
    getReviewData({ page: page + 1, limit: pageSize,search:search })
  }, [pageSize, page,search]);

  const handleRejectReview = async (reviewId) => {
    if (window.confirm("Are you sure you want to delete this review?")) {
      try {
        setLoading(true);
        const response = await callSetterRow({
          url: customerReviewsDeleteAPI,
          bodyData: { id: reviewId },
        });

        if (response?.status) {
          getReviewData()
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

  const handleApproveReview = (reviewId) => {
    if (window.confirm("Are you sure you want to approve this review?")) {
      alert("Review approved successfully");
      // Add your approval logic here
    }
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
          <div className="p-2">
            <button
              className="flex flex-row items-start text-[#0f1419] text-[14px] justify-center gap-2 py-[5px] w-full"
              onClick={() => {
                handleClose();
                handleApproveReview(params.row.id);
              }}
            >
              <TaskAltIcon sx={{ fontSize: "20px" }} /> Approve
            </button>

            <button
              className="flex flex-row items-start text-[#0f1419] justify-center gap-2 py-[5px] w-full"
              onClick={() => {
                handleClose();
                handleRejectReview(params.row.id);
              }}
            >
              <CloseIcon sx={{ fontSize: "20px" }} /> Reject
            </button>
            <button
              className="flex flex-row items-start text-[#0f1419] text-[14px] justify-start gap-2 py-[5px] w-full px-3"
              onClick={() => {
                handleClose();
                navigate('/add-reviews', {
                  state: params.row
                });
              }}
            >
              <EditOutlined sx={{ fontSize: "20px" }} /> Edit
            </button>
          </div>
        </Popover>
      </div>
    );
  };

  const columns = [
    {
      field: "Customerimage",
      headerName: "Image",
      flex: 2,
      sortable: false,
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
      field: "ProductName",
      headerName: "Product Name",
      flex: 3,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div>
          <p className="text-blackPri text-[14px]">{params?.value}</p>
        </div>
      ),
    },
    {
      field: "CustomerName",
      headerName: "Customer Name",
      flex: 4,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div>
          <p className="text-blackPri text-[14px]">{params.row.CustomerName ? params.row.CustomerName : params.row.CustomerNameExist}</p>
        </div>
      ),
    },
    {
      field: "Review",
      headerName: "Review",
      flex: 2,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div>
          <p className="text-[14px]">{striptags(params?.value)}</p>
        </div>
      ),
    },
    {
      field: "CustomerRating",
      headerName: "Rating",
      flex: 2,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => {
        const rating = params?.row?.CustomerRating || 0;
        return (
          <div className="flex">
            {Array.from({ length: 5 }, (_, i) =>
              i < rating ? (
                <StarIcon key={i} sx={{ color: "#FCD53F", fontSize: 18 }} />
              ) : (
                <StarOutlineIcon key={i} sx={{ color: "#FCD53F", fontSize: 18 }} />
              )
            )}
          </div>
        );
      },
    },
    {
      field: "Approve",
      headerName: "Approve",
      flex: 2,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div className="flex align-middle w-[100px] justify-center">
          <p
            onClick={() => handleApproveReview(params.row.id)}
            className="text-[#25e82b] cursor-pointer text-[14px]"
          >
            <TaskAltIcon />
          </p>
        </div>
      ),
    },
    {
      field: "actions",
      headerName: "Action",
      width: 120,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => <ActionsPopover params={params} />,
    },
  ];

  const rows = reviewList;

  // const debouncedSearch = useCallback(
  //   debounce((query) => {
  //     setPage(0);
  //     setSearch(query);
  //   }, 200),
  //   []
  // );

  return (
    <div className="bg-primary shadow rounded-xl">
      <div className="flex md:flex-row flex-col-reverse justify-between items-center mt-3 mb-3 mx-5 gap-2">
        <div className="flex flex-row gap-4 items-center overflow-x-auto scrollbar-none w-full">
          {/* Additional filters can be added here */}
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
            onChange={(e) => setSearch(e.target.value)}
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
          rowCount={100 || rows?.length}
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

export default ReviewTable;