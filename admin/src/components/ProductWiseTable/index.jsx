 
import React, { useCallback, useEffect, useState } from "react";
import { DataGrid } from "@mui/x-data-grid";
import { useTheme } from "../../provider/ThemeProvider";
import { DatagridSx } from "../../constant";
import { CategoryStatus } from "../../constant/misc";
import LoadingButton from "../../sharedComponents/LoadingButton";
import { Button } from "@mui/material";
import { debounce } from "lodash";
import SearchIcon from "@mui/icons-material/Search";
import SaveIcon from "@mui/icons-material/Save";
import { useSetterRow } from "../../hooks/setterRow";
import {
  productTaxCreateOrUpdateApi,
  productTaxStatusApi,
} from "../../constant/url";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
const ProductWiseTable = ({
  totalCount,
  rowsData = [],
  getHomeSectionData,
}) => {
  const { theme } = useTheme();
  const [search, setSearch] = useState("");
  const [editableRowId, setEditableRowId] = useState(null);
  const [selectedcustomTab, setSelectedcustoTab] = useState("All");
  const [loading, setLoading] = useState(false);
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(0);
  const [enabledRows, setEnabledRows] = useState({});
  const [rows, setRows] = useState([]);
  const { callSetterRow } = useSetterRow();
  const [taxRates, setTaxRates] = useState({
    cgstRate: "",
    sgstRate: "",
    igstRate: "",
  });

  useEffect(() => {
    setRows(rowsData);
    const initialEnabledState = {};
    rowsData.forEach((row) => {
      initialEnabledState[row.productTaxId] = row.status === 1;
    });
    setEnabledRows(initialEnabledState);
  }, [rowsData]);

  const toggleSwitch = async (id) => {
    setEnabledRows((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
    const response = await callSetterRow({
      url: productTaxStatusApi,
      bodyData: {
        id: id,
      },
    });
    console.log(response, "^^^^^^^^^^^^^^^^^^^^^^^^^&&&&&&&&&&&&&&&&&&&&&&&S");
    if (response?.status) {
      toast.success(response?.msg);
      if (getHomeSectionData) {
        getHomeSectionData();
      }
    }
    // console.log(id);
  };

  const handleEdit = (id) => {
    const rowToEdit = rows.find((row) => row.id === id);
    if (rowToEdit) {
      setTaxRates({
        cgstRate: rowToEdit.cgstRate || "",
        sgstRate: rowToEdit.sgstRate || "",
        igstRate: rowToEdit.igstRate || "",
      });
    }
    setEditableRowId(id);
  };

  const handleSave = async (id) => {
    setRows((prevRows) =>
      prevRows.map((row) =>
        row.id === id
          ? {
              ...row,
              cgstRate: taxRates.cgstRate,
              sgstRate: taxRates.sgstRate,
              igstRate: taxRates.igstRate,
            }
          : row
      )
    );
    const url = productTaxCreateOrUpdateApi;
    const response = await callSetterRow({
      url,
      bodyData: { ...taxRates, hsnCodeId: id },
    });

    if (response.status) {
      setEditableRowId(null);
      toast.success(response.msg || "Tax settings saved successfully");
    }
  };

  const handleTaxRateChange = (field, value) => {
    if (field === "cgstRate") {
      setTaxRates((prev) => ({
        ...prev,
        cgstRate: value,
        sgstRate: value, // mirror CGST
      }));
    } else if (field === "igstRate") {
      const parsedValue = parseFloat(value);
      const halfRate = isNaN(parsedValue) ? "" : (parsedValue / 2).toFixed(2);
      setTaxRates((prev) => ({
        ...prev,
        igstRate: value,
        cgstRate: halfRate,
        sgstRate: halfRate,
      }));
    } else {
      setTaxRates((prev) => ({
        ...prev,
        [field]: value,
      }));
    }
  };

  const ActionsPopover = ({ params }) => {
    if (editableRowId === params.id) {
      return (
        <Button
          variant="contained"
          size="small"
          onClick={() => handleSave(params?.row?.hsnCodeId)}
          startIcon={<SaveIcon />}
          className="bg-green-500 text-white capitalize"
        >
          Save
        </Button>
      );
    }

    return (
      <button
        className="flex flex-row items-start text-white text-[14px] justify-center black-button w-full"
        onClick={() => handleEdit(params?.row?.hsnCodeId)}
      >
        Edit
      </button>
    );
  };

  const columns = [
    {
      field: "hsnCode",
      headerName: "HSN Code",
      flex: 3,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <p className="text-blackPri text-[14px]">{params.value}</p>
      ),
    },
    {
      field: "igstRate",
      headerName: "IGST Rate",
      flex: 3,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) =>
        editableRowId === params.id ? (
          <input
            type="text"
            className="text-blackPri text-[14px] border border-gray-300 rounded px-2 py-1 w-full"
            value={taxRates.igstRate}
            onChange={(e) => handleTaxRateChange("igstRate", e.target.value)}
          />
        ) : (
          <p className="text-blackPri text-[14px]">{params.value}</p>
        ),
    },
    {
      field: "cgstRate",
      headerName: "CGST Rate",
      flex: 3,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) =>
        editableRowId === params.id ? (
          <input
            type="text"
            className="text-blackPri text-[14px] border border-gray-300 rounded px-2 py-1 w-full"
            value={taxRates.cgstRate}
            onChange={(e) => handleTaxRateChange("cgstRate", e.target.value)}
          />
        ) : (
          <p className="text-blackPri text-[14px]">{params.value}</p>
        ),
    },
    {
      field: "sgstRate",
      headerName: "SGST Rate",
      flex: 3,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) =>
        editableRowId === params.id ? (
          <input
            type="text"
            className="text-blackPri text-[14px] border border-gray-300 rounded px-2 py-1 w-full"
            value={taxRates.sgstRate}
            onChange={(e) => handleTaxRateChange("sgstRate", e.target.value)}
            readOnly
          />
        ) : (
          <p className="text-blackPri text-[14px]">{params.value}</p>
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
          {params?.row?.productTaxId ? (
            <label className="inline-flex relative items-center cursor-pointer">
              {/* <input
                            type="checkbox"
                            className="sr-only peer"
                            checked={enabledRows[params.id] || false}
                            onChange={() => toggleSwitch(params?.row?.productTaxId)}
                        /> */}

              <input
                type="checkbox"
                className="sr-only peer"
                checked={enabledRows[params?.row?.productTaxId] || false}
                onChange={() => toggleSwitch(params?.row?.productTaxId)}
                title="First update the row"
              />
              <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-focus:ring-red peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#affebf]"></div>
            </label>
          ) : (
            "Update First"
          )}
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
      {/* <div className="flex md:flex-row flex-col-reverse justify-between items-center mt-3 mb-3 mx-5 gap-2">
               <div className="flex flex-row gap-4 items-center overflow-x-auto scrollbar-none w-full">
                    {CategoryStatus?.map((val, i) => (
                        <button
                            key={i}
                            onClick={() => setSelectedcustoTab(val)}
                            className={`${selectedcustomTab === val
                                ? "bg-[#c3c3c3] text-black text-[14px]"
                                : "bg-[#f5f5f5] text-black text-[14px]"
                                } other-buttons px-6 py-2 rounded-sm justify-center items-center flex`}
                        >
                            {val}
                        </button>
                    ))}
                </div> 

               
            </div>*/}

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
    </div>
  );
};

export default ProductWiseTable;
