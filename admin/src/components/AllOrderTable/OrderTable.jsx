 
import React, { useCallback, useEffect, useState } from "react";
import { DataGrid } from "@mui/x-data-grid";
import { useTheme } from "../../provider/ThemeProvider";
import { DatagridSx, ProductStatus } from "../../constant";
import LoadingButton from "../../sharedComponents/LoadingButton";
import { Button, Popover } from "@mui/material";
import TimelineIcon from "@mui/icons-material/Timeline";
import CancelIcon from "@mui/icons-material/Cancel";
import PrintIcon from "@mui/icons-material/Print";
import { useLocation } from "react-router-dom";
import { useSetterRow } from "../../hooks/setterRow";
import { orderInvoiceAPI } from "../../constant/url";
import { debounce } from "lodash";
import {
  EditOutlined,
  VisibilityOutlined,
  DeleteOutline,
  MoreVert,
  Search as SearchIcon,
  Download,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
const OrderTable = ({
  totalCount,
  rows,
  type = null,
  setIsImportModalOpen,
  orderIdFun,
  flagFun = {},
  setFlagFun = {},
  getChannelName,
}) => {
  const cancelOrder = (event) => {
    setIsImportModalOpen(true);
  };

  const { callSetterRow } = useSetterRow();
  const { theme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [search, setSearch] = useState("");
  const [selectedTab, setSelectedTab] = useState("All");
  const [loading, setLoading] = useState(false);
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(0);
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedRow, setSelectedRow] = useState(null);
  const queryParams = new URLSearchParams(location.search);
  const user = queryParams.get("user");
  // const [rows, setRows] = useState([]);

  const handleActionClick = (event, params) => {
    event.stopPropagation();
    setSelectedRow(params);
    setAnchorEl(event.currentTarget);
  };
  const downloadInvoice = async (orderId, orderNo) => {
    const url = `${orderInvoiceAPI}`;
    const response = await callSetterRow({
      url,
      bodyData: { id: orderId },
    });

    if (response?.status) {
      console.log(response?.data?.invoiceUrl);
      const fileUrl = response?.data?.invoiceUrl;

      const link = document.createElement("a");
      link.href = fileUrl;
      link.setAttribute("download", `Invoice-${orderNo}.pdf`);
      link.style.display = "none";
      link.target = "_blank";
      document.body.appendChild(link);
      link.click(); // <-- IMPORTANT: Triggers the download
      document.body.removeChild(link);
    }
  };
  function capitalizeFirstWord(str) {
    if (!str) return "";
    return str[0].toUpperCase() + str.slice(1);
  }

  const downloadPdf = (fileUrl) => {
    try {
      const a = document.createElement("a");
      a.href = fileUrl;
      a.download = `invoice_${new Date().toISOString().slice(0, 10)}.pdf`;
      a.target = "_blank";
      a.click();
      setTimeout(() => {
        window.URL.revokeObjectURL(fileUrl);
        // document.body.removeChild(a);
      }, 100);
    } catch (error) {
      console.error("Error downloading PDF:", error);
    }
  };

  const handleClose = () => {
    setAnchorEl(null);
    setSelectedRow(null);
  };
  useEffect(() => {
    const fetchData = async () => {
      let dataFilter = {
        ...setFlagFun,
        customerId: user,
        page: page + 1,
        limit: pageSize,
        search,
        order_status: !["Shipped", "Out For Delivery"].includes(selectedTab)
          ? selectedTab
          : undefined,
        delevery_status: ![
          "All",
          "Pending",
          "Processing",
          "Cancelled",
          "Delivered",
          "Rejected",
        ].includes(selectedTab)
          ? selectedTab
          : undefined,
        customerId: user,
      };
      flagFun(dataFilter);
    };

    fetchData();
  }, [page, pageSize, search, selectedTab]);

  const open = Boolean(anchorEl);
  const id = open ? "action-popover" : undefined;

  const columns = [
    {
      field: "Order",
      headerName: "Order Id",
      flex: 2,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div>
          <a
            href={`/view-order/${params?.row?.id}`}
            className="text-blackPri text-[12px] hover:underline cursor-pointer"
            onClick={(e) => {
              e.preventDefault();
              navigate(`/view-order/${params?.row?.id}`);
            }}
          >
            {params.value}
          </a>
          {/* {
            params?.row?.returnRequested &&
            <div
              className={`
          ${"bg-[red]"
                } px-1 py-1 rounded text-center`}
              style={{ width: "50px", marginTop: "2px" }}
            >
              {
                <div style={{ fontSize: "11px", color: "#fff", textAlign: "center" }} >
                  Return
                </div>
              }

            </div>
          } */}
        </div>
      ),
    },
    {
      field: "Date",
      headerName: "Date",
      flex: 2,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <p className="text-blackPri text-[12px]">{params.value}</p>
      ),
    },
    {
      field: "Customer",
      headerName: "Customer",
      flex: 3,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <p className="text-blackPri text-[12px]">{params.value}</p>
      ),
    },
    {
      field: "Quantity",
      headerName: "Items",
      flex: 2,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <p className="text-blackPri text-[12px]">{params.value}</p>
        // <p className="text-blackPri text-[12px]">0</p>
      ),
    },
    {
      field: "Channel",
      headerName: "Channel",
      flex: 2,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <p className="text-blackPri text-[14px]">{params.value}</p>
      ),
    },
    {
      field: "Total",
      headerName: "Total",
      flex: 2,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <p className="text-blackPri text-[14px]">{params.value}</p>
      ),
    },
    {
      field: "PaymentStatus",
      headerName: "Payment Status",
      flex: 2,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => {
        // Determine display text
        const displayText =
          params.value?.toLowerCase() === "cod"
            ? params?.row?.OrderStatus === "delivered"
              ? "Paid"
              : "Unpaid"
            : params.value;

        // Determine background color
        const bgColor =
          displayText.toLowerCase() === "paid"
            ? "bg-[#28a745]"
            : params.value?.toLowerCase() === "cod"
              ? "bg-[#dc3545]"
              : "bg-[#dc3545]";

        return (
          <div className={`${bgColor} px-2 py-1 rounded text-center`}>
            <p className="text-blackPri text-[14px] text-white">
              {capitalizeFirstWord(displayText)}
            </p>
          </div>
        );
      },
    },
    {
      field: "OrderStatus",
      headerName: "Order Status",
      flex: 3,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div className="mt-[5px] ">
          <div
            className={`
          ${params.value === "processing"
                ? "bg-[#007bff]"
                : params.value === "pending"
                  ? "bg-[#ffc107]"
                  : params.value === "cancelled"
                    ? "bg-[#dc3545]"
                    : params.value === "rejected" ||
                      params.value === "Returned" ||
                      params.value === "failed"
                      ? "bg-[#dc3545]"
                      : "bg-[#28a745]"
              } px-2 py-1 rounded text-center`}
          >
            <p className="text-blackPri text-[14px] text-white">
              {capitalizeFirstWord(params.value)}
            </p>
          </div>
          {
            params?.row?.returnRequested &&
            <div
              className={`
          ${"bg-[red]"
                } px-1 py-1 rounded text-center font-semibold`}
              style={{
                marginTop: "2px",
              }}
            >
              {
                <div style={{ fontSize: "10px", color: "#fff", textAlign: "center" }} >
                  Return Requested
                </div>
              }

            </div>
          }
        </div>
      ),
    },
    {
      field: "DeliveryStatus",
      headerName: "Delivery Status",
      // flex: 2,
      height: 400,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div className="">
          <div
            // style={{ height: "300px" }}
            className={`
          ${params.value === "delivered"
                ? "bg-[#28a745]"
                : params.value === "fail"
                  ? "bg-[#dc3545]"
                  : "bg-[#ffc107]"
              } px-2 py-1 rounded text-center`}
          >
            <p className="text-blackPri text-[12px] text-white">
              {capitalizeFirstWord(params.value)}
            </p>
          </div>

        </div>
      ),
    },
    // {
    //   field: "PaymentMode",
    //   headerName: "Padddddddyment Mode",
    //   flex: 2,
    //   sortable: false,
    //   disableColumnMenu: true,
    //   renderCell: (params) => (
    //     <div className="px-2 py-1 rounded text-center">
    //       <p className="text-blackPri text-[12px]">
    //         {capitalizeFirstWord(params.value?.toLowerCase() === 'cod' ? 'COD' : params.value)}
    //       </p>
    //     </div>
    //   ),
    // },
    {
      field: "PaymentMode",
      headerName: "Payment Mode",
      width: 150,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div
          title={params?.value}
          style={{
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
            display: "flex", // Important for flex-based DataGrid layout
            alignItems: "center",
            width: "100%",
            height: "100%", // Fill cell height for consistency
          }}
        >
          <span
            className="text-blackPri text-[14px]"
            style={{
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              display: "block",
              width: "100%",
            }}
          >
            {capitalizeFirstWord(
              params.value?.toLowerCase() === "cod" ? "COD" : params.value
            )}
          </span>
        </div>
      ),
    },

    {
      field: "actions",
      headerName: "Action",
      flex: 1.5,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <Button
          onClick={(e) => handleActionClick(e, params)}
          aria-describedby={id}
        >
          <MoreVert sx={{ fontSize: "20px", color: "black" }} />
        </Button>
      ),
    },
  ];
  return (
    <div className="bg-primary shadow rounded-xl">
      <div className="flex md:flex-row flex-col-reverse justify-between items-center mt-3 mb-3 mx-5 gap-2">
        <div className="flex flex-row gap-2 items-center overflow-x-auto scrollbar-none w-full">
          <div className="flex flex-row gap-2 items-center w-full whitespace-nowrap overflow-x-auto scrollbar-none">
            {!type
              ? ProductStatus?.map((val, i) => (
                <button
                  key={i}
                  style={{ minWidth: "80px" }}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedTab(val);
                  }}
                  className={`${selectedTab === val
                    ? "bg-[#c3c3c3] text-black text-[14px]"
                    : "bg-[#f5f5f5] text-black text-[14px]"
                    } other-buttons px-6 py-2 rounded-sm justify-center items-center flex`}
                >
                  {val}
                </button>
              ))
              : ""}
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
                  setSearch(e.target.value);
                }}
                placeholder="Try Searching"
                className="w-full text-grey600  pl-10 pr-4 py-[8px] border-grey200 border-[1px]   rounded-[12px]  placeholder-gray-500 focus:outline-none focus:ring-0 focus:ring-lightBlue"
              />
            </div>
            {/* <FilterListIcon />
          <SwapVertIcon /> */}
          </div>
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
          getRowHeight={(params) => {
            if (params.model.returnRequested) return 90;
            return 60;
          }}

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
        <div className="flex flex-col ">
          <button
            className="flex flex-row items-start text-[#0f1419] text-[14px] justify-start gap-2 w-full py-1"
            onClick={() => {
              handleClose();
              navigate(`/view-order/${selectedRow?.id}`);
            }}
          >
            <EditOutlined sx={{ fontSize: "18px", opacity: "0.7" }} /> View
            Details
          </button>
          <button
            className="flex flex-row items-start text-[#0f1419] text-[14px]  justify-start gap-2 w-full  py-1"
            onClick={() => {
              handleClose();

              downloadInvoice(selectedRow?.id, selectedRow?.Order);
            }}
          >
            <PrintIcon sx={{ fontSize: "18px", opacity: "0.7" }} /> Download
            Invoice
          </button>
          {selectedRow?.row?.OrderStatus != "cancelled" && (
            <button
              className="flex flex-row items-start text-[#0f1419] text-[14px] justify-start gap-2 w-full  py-1 "
              onClick={() => {
                handleClose();
                cancelOrder(true);
                orderIdFun(selectedRow?.id);
                getChannelName(selectedRow?.row?.Channel);
              }}
            >
              <CancelIcon sx={{ fontSize: "18px", opacity: "0.7" }} /> Cancel
              order
            </button>
          )}
          <button
            className="flex flex-row items-start text-[#0f1419] text-[14px] justify-start gap-2 w-full  py-1"
            onClick={() => {
              handleClose();

              navigate(`/view-order/${selectedRow?.id}`);
              // Add delete logic here
            }}
          >
            <TimelineIcon sx={{ fontSize: "18px", opacity: "0.7" }} /> Track
            Order Status
          </button>
        </div>
      </Popover>
    </div>
  );
};

export default OrderTable;
