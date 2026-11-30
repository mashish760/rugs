import React, { useCallback, useEffect, useState } from "react";
import { DataGrid } from "@mui/x-data-grid";
import { useTheme } from "../../provider/ThemeProvider";
import { DatagridSx } from "../../constant";
import { CategoryStatus } from "../../constant/misc";
import LoadingButton from "../../sharedComponents/LoadingButton";
import { debounce } from "lodash";
import SearchIcon from "@mui/icons-material/Search";
import { useNavigate } from "react-router-dom";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import Popover from "@mui/material/Popover";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import RestoreFromTrashIcon from "@mui/icons-material/RestoreFromTrash";
import { changeProductStatusApi } from "../../constant/url";
import { useSetterRow } from "../../hooks/setterRow";
import { toast, ToastContainer } from "react-toastify";

const AllProductTable = ({
  totalCount,
  productList,
  fetchProductList,
  flagFun = {},
  searchData,
}) => {
  console.log(flagFun(), "*********************");
  const { callSetterRow } = useSetterRow();
  const { theme } = useTheme();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [selectedCustomTab, setSelectedCustomTab] = useState("all");
  const [loading, setLoading] = useState(false);
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(0);
  const [enabledRows, setEnabledRows] = useState({});

  // Set enabled rows when productList changes
  useEffect(() => {
    if (productList?.length) {
      const rowsStatus = {};
      productList.forEach((product) => {
        rowsStatus[product.id] = product.status === "active";
      });
      setEnabledRows(rowsStatus);
    }
  }, [productList]);
  useEffect(() => {
    setSearch(searchData);
  }, [searchData]);

  const toggleSwitch = async (id) => {
    const currentStatus = enabledRows[id];
    const newStatus = currentStatus ? "archived" : "active";

    // Optimistically update UI
    setEnabledRows((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));

    try {
      const response = await callSetterRow({
        url: changeProductStatusApi,
        bodyData: { id, status: newStatus },
      });

      if (response?.status) {
        toast.success(response?.msg);
      } else {
        // Rollback if API fails
        setEnabledRows((prev) => ({
          ...prev,
          [id]: currentStatus,
        }));
        toast.error(response?.msg || "Failed to update status");
      }
    } catch (error) {
      // Rollback if API call throws error
      setEnabledRows((prev) => ({
        ...prev,
        [id]: currentStatus,
      }));
      toast.error("An error occurred while updating status");
    }
  };

  const ActionsPopover = ({ params }) => {
    const [anchorEl, setAnchorEl] = useState(null);

    const handleClick = (event) => {
      event.stopPropagation();
      setAnchorEl(event.currentTarget);
    };

    const handleClose = async () => {
      setAnchorEl(null);
    };
    const archivedProduct = async () => {
      try {
        const newStatus = "archived";
        const response = await callSetterRow({
          url: changeProductStatusApi,
          bodyData: {
            id: params?.id,
            status: params?.row?.status === "archived" ? "active" : "archived",
          },
        });
        console.log(response?.status);
        if (response?.status) {
          toast.success(response?.msg);
          flagFun({
            page: 1,
            limit: 1000000,
            search: undefined,
            flag: params?.row?.status,
            status: params?.row?.status,
          });
          fetchProductList({ flag: params?.row?.status });
        } else {
          toast.error(response?.msg || "Failed to update status");
        }
      } catch (error) {
        toast.error("An error occurred while updating status");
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
          open={Boolean(anchorEl)}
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
              backgroundColor: "#fff",
              borderRadius: "12px",
            },
          }}
        >
          <div className="p-2">
            <button
              className="flex flex-row items-start text-[#0f1419]  text-[14px] justify-center gap-2 py-[5px] w-full"
              onClick={() => {
                navigate(`/edit-product/${params?.id}`);
              }}
            >
              <EditOutlinedIcon sx={{ fontSize: "20px" }} /> Edit
            </button>

            <button
              className="flex flex-row items-start text-[#0f1419]  justify-center gap-2 py-[5px] w-full"
              onClick={() => {
                handleClose();
                archivedProduct();
              }}
            >
              {params?.row?.status === "archived" ? (
                <>
                  <RestoreFromTrashIcon sx={{ fontSize: "20px" }} /> Restore
                </>
              ) : (
                <>
                  <DeleteOutlineIcon sx={{ fontSize: "20px" }} /> Archived
                </>
              )}
            </button>
          </div>
        </Popover>
      </div>
    );
  };

  const columns = [
    {
      field: "image",
      headerName: "Image",
      width: 100,
      renderCell: (params) => (
        <img
          src={params.value}
          alt="product"
          className="w-[40px] h-[40px] object-contain"
        />
      ),
    },
    { field: "product", headerName: "Product", flex: 2 },
    { field: "BasePrice", headerName: "Base Price", flex: 2 },
    { field: "SKU", headerName: "SKU", flex: 1 },
    { field: "AvailableQuantity", headerName: "Available Quantity", flex: 1 },
    { field: "Category", headerName: "Category", flex: 2 },
    {
      field: "Status",
      headerName: "Status",
      flex: 1,
      renderCell: (params) => (
        <label className="inline-flex relative items-center cursor-pointer">
          <input
            type="checkbox"
            className="sr-only peer"
            checked={enabledRows[params.id] || false}
            onChange={() => toggleSwitch(params.id)}
          />
          <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:bg-[#affebf] relative">
            <div
              className={`absolute top-0.5 left-[2px] bg-white border-gray-300 border rounded-full h-5 w-5 transition-all ${
                enabledRows[params.id] ? "translate-x-full" : ""
              }`}
            />
          </div>
        </label>
      ),
    },
    {
      field: "actions",
      headerName: "Action",
      width: 120,
      renderCell: (params) => <ActionsPopover params={params} />,
    },
  ];

  // useEffect(() => {
  //   const fetchData = async () => {
  //     if (fetchProductList) {
  //       await fetchProductList({
  //         page: page + 1,
  //         limit: pageSize,
  //         search,
  //         //status: selectedCustomTab
  //       });
  //     }
  //   };

  //    fetchData();
  // }, [page, pageSize, search, selectedCustomTab]); // Remove fetchProductList from dependencies
  useEffect(() => {
    const fetchData = async () => {
      if (fetchProductList) {
        const apiStatus =
          selectedCustomTab === "Active"
            ? "active"
            : selectedCustomTab === "Archived"
            ? "archived"
            : "all";

        setLoading(true);
        flagFun({
          page: 1,
          limit: 1000000,
          search,
          flag: apiStatus,
          status: apiStatus,
        });
        await fetchProductList({
          page: page + 1,
          limit: pageSize,
          search,
          status: apiStatus,
          flag: apiStatus,
        });
        setLoading(false);
      }
    };

    fetchData();
  }, [page, pageSize, search, selectedCustomTab]);

  return (
    <div className="bg-primary shadow rounded-xl">
      <div className="flex md:flex-row flex-col-reverse justify-between items-center mt-3 mb-3 mx-5 gap-2">
        <div className="flex flex-row gap-4 items-center overflow-x-auto scrollbar-none w-full">
          {CategoryStatus?.map((val, i) => (
            <button
              key={i}
              onClick={() => {
                setSelectedCustomTab(val);

                // getProductBasedOnTab(val);
              }}
              className={`${
                selectedCustomTab === val ? "bg-[#c3c3c3]" : "bg-[#f5f5f5]"
              } other-buttons px-6 py-2 rounded-sm text-[14px]`}
            >
              {val}
            </button>
          ))}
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
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search By SKU OR Name"
            className="w-full pl-10 pr-4 py-[8px] border rounded-[12px] placeholder-gray-500 focus:outline-none focus:ring-0"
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
          rows={productList}
          columns={columns}
          sx={DatagridSx(theme)}
          pageSize={pageSize}
          page={page}
          loading={loading}
          pagination
          paginationMode="server"
          rowCount={totalCount}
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

export default AllProductTable;
