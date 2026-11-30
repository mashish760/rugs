 
 
import React, { useCallback, useState, useEffect } from "react";
import { DataGrid } from "@mui/x-data-grid";
import { useTheme } from "../../provider/ThemeProvider";
import { DatagridSx } from "../../constant";
import { DiscountsStatus } from "../../constant/misc";
import LoadingButton from "../../sharedComponents/LoadingButton";
import { debounce } from "lodash";
import SearchIcon from "@mui/icons-material/Search";
import { useNavigate } from "react-router-dom";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import { useSetter } from "../../hooks/setter";
import { couponCodeListApi, couponStatusApi, deleteCouponCodeApi } from "../../constant/url";
import Popover from "@mui/material/Popover";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteIcon from "@mui/icons-material/Delete";
import { toast } from "react-toastify";
import { useSetterRow } from "../../hooks/setterRow";
import { Switch } from "@mui/material";
const DiscountTable = (props) => {
  const { callSetter } = useSetter();
  const { callSetterRow } = useSetterRow();
  const { theme } = useTheme();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [DiscountTab, setDiscountTab] = useState(
    DiscountsStatus.find((item) => item.label === "All")?.value ||
    DiscountsStatus[0]?.value
  );
  const [loading, setLoading] = useState(false);
  const [pageSize, setPageSize] = useState(10);
  const [rows, setRows] = useState([]);
  const [page, setPage] = useState(0);
  const [enabledRows, setEnabledRows] = useState({});



  // Moved fetchUserList outside of ActionsPopover component
  const fetchUserList = useCallback(
    async (params = {}) => {
      try {
        setLoading(true);
        const {
          page = 1,
          limit = 100,
          search = "",
          status = "All",
          flag = "all",
        } = params;
        const response = await callSetter({
          url: couponCodeListApi,
          bodyData: {
            page,
            limit,
            search,
            flag: flag === "all" ? "" : flag,
            status: status === "All" ? "" : status,
          },
        });
        if (response?.data?.couponCodes) {
          setRows(
            response.data.couponCodes.map((coupon) => ({
              id: coupon?.id,
              allFiledFormUpdate: coupon,
              title: (
                <div>
                  <h6 className="block mb-2 text-grey600 text-[14px] font-semibold">
                    {coupon?.code}
                  </h6>
                  <p className="text-sm text-gray-600">
                    {coupon?.type === "Percentage"
                      ? `${coupon?.amount}% off`
                      : `₹${coupon?.amount} off`}
                    {coupon?.heading && ` • ${coupon?.heading}`}
                  </p>
                </div>
              ),
              Status: (
                <div>
                  <p
                    className={`text-[14px] px-2 py-1 rounded-xl ${coupon?.isExpired
                      ? "bg-[#E8E8E8] text-gray-600"
                      : "bg-[#AFFEBF] text-green-800"
                      }`}
                  >
                    {coupon?.isExpired ? "Expired" : "Active"}
                  </p>
                </div>
              ),
              Active_Status: (
                <Switch checked={coupon?.status == 1} onChange={(e) => {
                  toggleSwitch(coupon?.id);
                }} />
              ),
              Type:
                coupon?.type === "Percentage" ? "Percentage off" : "Amount off",
              Combination: `Min Order: ₹${coupon?.min_order_amount}`,
            }))
          );
        } else {
          setRows([]);
        }
      } catch (err) {
        console.error("Error fetching product data:", err);
        setRows([]);
      } finally {
        setLoading(false);
      }
    },
    [callSetter]
  );

  useEffect(() => {
    fetchUserList({
      page: page + 1,
      limit: pageSize,
      search,
      status: DiscountTab,
    });
  }, [page, pageSize, search, DiscountTab]);

  const toggleSwitch = (id) => {
    callSetterRow({
      url: couponStatusApi,
      bodyData: { id },
    }).then((res) => {
      if (res.status) {
        fetchUserList({
          page: page + 1,
          limit: pageSize,
          search,
          status: DiscountTab,
        });
      }
    }).catch((err) => {
      console.warn(err);
    })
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
                navigate("/discount-detail", {
                  state: { coupon: JSON.stringify(params.row) },
                });
              }}
            >
              <EditOutlinedIcon sx={{ fontSize: "20px" }} /> Edit
            </button>
            {/* <button
              className="flex flex-row items-start text-[#0f1419] text-[14px] justify-center gap-2 py-[5px] w-full"
              onClick={() => handleDelete(params.row)}
            >
              <DeleteIcon sx={{ fontSize: "20px" }} />
              Delete
            </button> */}
          </div>
        </Popover>
      </div>
    );
  };

  const columns = [
    {
      field: "title",
      headerName: "Title",
      flex: 4,
      sortable: false,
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
        <div>
          <p className="text-blackPri text-[14px]">{params?.value}</p>
        </div>
      ),
    },
    {
      field: "Active_Status",
      headerName: "Active Status",
      flex: 1,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div>
          <p className="text-blackPri text-[14px]">{params?.value}</p>
        </div>
      ),
    },
    {
      field: "Type",
      headerName: "Type",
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
      field: "Combination",
      headerName: "Combination",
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
      field: "actions",
      headerName: "Action",
      width: 120,
      renderCell: (params) => <ActionsPopover params={params} />,
    },

    // {
    //   field: "Used",
    //   headerName: "Used",
    //   flex: 2,
    //   sortable: false,
    //   disableColumnMenu: true,
    //   renderCell: (params) => (
    //     <div>
    //       <p className="text-blackPri text-[14px]">{params?.value}</p>
    //     </div>
    //   ),
    // },
  ];

  const debouncedSearch = useCallback(
    debounce((query) => {
      setPage(0);
      setSearch(query);
    }, 200),
    []
  );

  const handleDelete = (row) => {
    const ConfirmToast = ({ closeToast }) => (
      <div className="flex flex-col gap-3">
        <p className="text-sm font-medium">
          Are you sure you want to delete this row?
        </p>

        <div className="flex gap-3 justify-end">
          <button
            className="px-3 py-1 text-sm bg-gray-200 rounded hover:bg-gray-300"
            onClick={closeToast}
          >
            Cancel
          </button>

          <button
            className="px-3 py-1 text-sm bg-red text-white rounded hover:bg-red-600"
            onClick={() => {
              deleteRow(row);
              closeToast();
            }}
          >
            OK
          </button>
        </div>
      </div>
    );

    toast(<ConfirmToast />, {
      position: "top-center",
      autoClose: false,
      closeButton: false,
      draggable: false,
      closeOnClick: false,
    });
  };

  const deleteRow = async (row) => {
    try {
      console.log(row);
      const payload = { id: row?.id };

      const response = await callSetterRow({
        url: deleteCouponCodeApi, // Use appropriate update API if different
        bodyData: payload,
      });

      if (response?.status) {
        toast.success(response?.msg);
        setTimeout(() => {
          navigate("/discount");
        }, 2000);
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      toast.error("Error submitting form");
    } finally {
    }
  };

  return (
    <div className="bg-primary shadow rounded-xl">
      <div className="flex md:flex-row flex-col-reverse justify-between items-center mt-3 mb-3 mx-5 gap-2">
        <div className="flex flex-row gap-4 items-center overflow-x-auto scrollbar-none w-full"></div>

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
            defaultValue={search}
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

export default DiscountTable;
