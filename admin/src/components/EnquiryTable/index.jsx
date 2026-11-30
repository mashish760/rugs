 
import React, { useCallback, useEffect, useState } from "react";
import { DataGrid } from "@mui/x-data-grid";
import { useTheme } from "../../provider/ThemeProvider";
import { DatagridSx, ProductStatus } from "../../constant";
import LoadingButton from "../../sharedComponents/LoadingButton";
import {
  Button,
  Popover,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Divider,
} from "@mui/material";
import TimelineIcon from "@mui/icons-material/Timeline";
import CancelIcon from "@mui/icons-material/Cancel";
import PrintIcon from "@mui/icons-material/Print";
import CloseIcon from "@mui/icons-material/Close";
import { useLocation } from "react-router-dom";
import { useSetterRow } from "../../hooks/setterRow";
import { orderInvoiceAPI } from "../../constant/url";
import {
  EditOutlined,
  MoreVert,
  Search as SearchIcon,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";

const EnquiryTable = ({
  totalCount,
  rows,
  type = null,
  setIsImportModalOpen,
  orderIdFun,
  flagFun = () => {},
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
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [enquiryDetails, setEnquiryDetails] = useState(null);
  const queryParams = new URLSearchParams(location.search);
  const user = queryParams.get("user");

  const handleActionClick = (event, params) => {
    event.stopPropagation();
    setSelectedRow(params);
    setAnchorEl(event.currentTarget);
  };

  const handleViewDetails = () => {
    handleClose();
    // Find the full enquiry data from rows
    const fullEnquiryData = rows.find((row) => row.id === selectedRow?.id);
    console.log(selectedRow?.id, rows, "********");
    setEnquiryDetails(fullEnquiryData);
    setDetailsModalOpen(true);
  };

  const handleCloseDetailsModal = () => {
    setDetailsModalOpen(false);
    setEnquiryDetails(null);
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
        delivery_status: !["All"].includes(selectedTab)
          ? selectedTab
          : undefined,
      };
      flagFun(dataFilter);
    };

    fetchData();
  }, [page, pageSize, search, selectedTab]);

  const open = Boolean(anchorEl);
  const id = open ? "action-popover" : undefined;

  const columns = [
    {
      field: "id",
      headerName: "Enquiry Id",
      flex: 2,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <p className="text-blackPri text-[12px]">ENQ00{params.value}</p>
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
      headerName: "Company Name",
      flex: 3,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <p className="text-blackPri text-[12px]">{params.value}</p>
      ),
    },
    {
      field: "phone",
      headerName: "Phone",
      flex: 2,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <p className="text-blackPri text-[14px]">{params.value}</p>
      ),
    },
    {
      field: "email",
      headerName: "Email",
      flex: 2,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <p className="text-blackPri text-[14px]">{params.value}</p>
      ),
    },
    {
      field: "Quantity",
      headerName: "No of products",
      flex: 2,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <p className="text-blackPri text-[12px]">{params.value}</p>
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
          <div className="flex flex-row gap-2 items-center w-full whitespace-nowrap overflow-x-auto scrollbar-none"></div>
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
            onClick={handleViewDetails}
          >
            <EditOutlined sx={{ fontSize: "18px", opacity: "0.7" }} /> View
            Details
          </button>
          {/*<button
            className="flex flex-row items-start text-[#0f1419] text-[14px]  justify-start gap-2 w-full  py-1"
            onClick={() => {
              handleClose();
              downloadInvoice(selectedRow?.id, selectedRow?.Order);
            }}
          >
            <PrintIcon sx={{ fontSize: "18px", opacity: "0.7" }} /> Download
            Invoice
          </button>
          {selectedRow?.row?.OrderStatus !== "cancelled" && (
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
            }}
          >
            <TimelineIcon sx={{ fontSize: "18px", opacity: "0.7" }} /> Track
            Order Status
          </button>*/}
        </div>
      </Popover>

      {/* Enquiry Details Modal */}
      <Dialog
        open={detailsModalOpen}
        onClose={handleCloseDetailsModal}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: "12px",
            maxHeight: "90vh", // Ensure it doesn't get too tall
          },
        }}
      >
        <DialogTitle
          sx={{
            m: 0,
            p: 2,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span className="text-[18px] font-semibold">Enquiry Details</span>
          <IconButton
            aria-label="close"
            onClick={handleCloseDetailsModal}
            sx={{
              color: (theme) => theme.palette.grey[500],
            }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <Divider />
        <DialogContent sx={{ maxHeight: "70vh", overflow: "auto" }}>
          {enquiryDetails && (
            <div className="flex flex-col gap-1">
              {/* Product Details Table */}
              <div>
                <h3 className="text-[16px] font-semibold mb-3 text-gray-700">
                  Product Details ({enquiryDetails.enquiry_details.length}{" "}
                  items)
                </h3>
                <div className="overflow-x-auto border border-gray-200 rounded-lg">
                  <table className="w-full">
                    <thead className="bg-gray-100">
                      <tr>
                        <th className="text-left text-[12px] font-semibold text-gray-700 px-4 py-2 border-b w-[5%]">
                          #
                        </th>
                        <th className="text-left text-[12px] font-semibold text-gray-700 px-4 py-2 border-b w-[10%]">
                          Image
                        </th>
                        <th className="text-left text-[12px] font-semibold text-gray-700 px-4 py-2 border-b w-[20%]">
                          Product Title
                        </th>
                        <th className="text-center text-[12px] font-semibold text-gray-700 px-4 py-2 border-b w-[10%]">
                          Quantity
                        </th>
                        <th className="text-left text-[12px] font-semibold text-gray-700 px-4 py-2 border-b w-[55%]">
                          {" "}
                          {/* Increased width for description */}
                          Description
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {enquiryDetails.enquiry_details.length > 0 ? (
                        enquiryDetails.enquiry_details.map((detail, index) => (
                          <tr
                            key={detail.id}
                            className={`${
                              index % 2 === 0 ? "bg-white" : "bg-gray-50"
                            } hover:bg-blue-50 transition-colors`}
                          >
                            <td className="px-4 py-3 text-[13px] text-gray-700 border-b">
                              {index + 1}
                            </td>
                            <td className="px-4 py-3 text-[13px] text-gray-700 border-b">
                              <img
                                className="w-[50px] h-[50px] object-contain"
                                src={detail.thumbnail_url}
                                alt="product"
                              />
                            </td>
                            <td className="px-4 py-3 text-[13px] font-medium text-gray-800 border-b">
                              {`${detail.title} (${detail?.sku || "N/A"})` ||
                                "N/A"}
                            </td>
                            <td className="px-4 py-3 text-[14px] font-bold text-blue-600 border-b text-center">
                              {detail.quantity}
                            </td>
                            <td className="px-4 py-3 text-[13px] text-gray-700 border-b max-w-[400px]">
                              {" "}
                              {/* Increased max-width */}
                              <div className="break-words whitespace-normal min-h-[50px]">
                                {" "}
                                {/* Added min-height and better text wrapping */}
                                {detail.description || "-"}
                              </div>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td
                            colSpan="5"
                            className="px-4 py-3 text-center text-gray-500"
                          >
                            Data Not Found
                          </td>
                        </tr>
                      )}
                    </tbody>
                    <tfoot className="bg-gray-50">
                      <tr>
                        <td
                          colSpan="3"
                          className="px-4 py-3 text-[13px] font-semibold text-gray-700 border-t"
                        >
                          Total Items:
                        </td>
                        <td className="px-4 py-3 text-[14px] font-bold text-blue-600 border-t text-center">
                          {enquiryDetails.enquiry_details.reduce(
                            (sum, detail) => sum + detail.quantity,
                            0
                          )}
                        </td>
                        <td className="border-t"></td>{" "}
                        {/* Added empty td for description column */}
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
        <Divider />
        <DialogActions sx={{ p: 2 }}>
          <Button
            onClick={handleCloseDetailsModal}
            variant="outlined"
            sx={{ borderRadius: "8px" }}
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default EnquiryTable;
