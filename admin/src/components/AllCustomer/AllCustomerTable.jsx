 
 
import React, { useCallback, useState, useEffect } from "react";
import { DataGrid } from "@mui/x-data-grid";
import { useTheme } from "../../provider/ThemeProvider";
import { DatagridSx, ProductStatus } from "../../constant";
import LoadingButton from "../../sharedComponents/LoadingButton";
import { debounce } from "lodash";
import SearchIcon from "@mui/icons-material/Search";
import FilterListIcon from "@mui/icons-material/FilterList";
import SwapVertIcon from "@mui/icons-material/SwapVert";
import PersonOffIcon from "@mui/icons-material/PersonOff";
import ActionButton from "../../sharedComponents/ActionButton";
const AllCustomerTable = (props) => {
  const [enabled, setEnabled] = useState(false);
  const { theme } = useTheme();
  const {
    totalCount,
    rows,
    fetchProductList,
    flagFun = {},
    type = null,
  } = props;
  const [search, setSearch] = useState("");
  const [selectedTab, setSelectedTab] = useState("All");

  const [loading, setLoading] = useState(false);
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(0);
  useEffect(() => {
    console.log(type);
    const fetchData = async () => {
      if (fetchProductList) {
        flagFun({ page: 1, limit: 1000000, search });
        await fetchProductList({
          page: page + 1,
          limit: pageSize,
          search,
        });
      }
    };

    fetchData();
  }, [page, pageSize, search]);

  const columns = [
    {
      field: "Name",
      headerName: type === "b2b" ? "Company Name" : "Name",
      flex: 2,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div>
          <p className="text-blackPri text-[14px]">
            {params?.value || "N/A"}
            {params?.row?.status == "inactive" ? (
              <PersonOffIcon fontSize="small" sx={{ mr: 1 }} />
            ) : (
              ""
            )}
          </p>
        </div>
      ),
    },
    {
      field: "EmailAddress",
      headerName: "Email Address",
      flex: 3,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div
          style={{
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
            width: "100%",
          }}
        >
          <p
            className="text-blackPri text-[14px] w-full"
            style={{
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
            title={params?.value} // Optional: show full value on hover
          >
            {params?.value || "N/A"}
          </p>
        </div>
      ),
    },

    {
      field: "Phone",
      headerName: type === "b2b" ? "Contact Number" : "Phone",
      flex: 2,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div>
          <p className="text-blackPri text-[14px]">{params?.value || "N/A"}</p>
        </div>
      ),
    },
    ...(type === "b2b"
      ? [
          {
            field: "businessDetails",
            headerName: "Business Details",
            flex: 2,
            sortable: false,
            disableColumnMenu: true,
            renderCell: (params) => (
              <div>
                <p className="text-blackPri text-[14px]">{params?.value}</p>
              </div>
            ),
          },
          {
            field: "address",
            headerName: "Address",
            flex: 2,
            sortable: false,
            disableColumnMenu: true,
            renderCell: (params) => (
              <div>
                <p className="text-blackPri text-[14px]">{params?.value}</p>
              </div>
            ),
          },
        ]
      : []),
    {
      field: "AddedOn",
      headerName: "Added On",
      flex: 2,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div>
          <p className="text-blackPri text-[14px]">{params?.value}</p>
        </div>
      ),
    },

    ...(props?.type !== "b2b"
      ? [
          {
            field: "Wallet",
            headerName: "Wallet",
            flex: 2,
            sortable: false,
            disableColumnMenu: true,
            renderCell: (params) => (
              <div>
                <p className="text-blackPri text-[14px]">{params?.value}</p>
              </div>
            ),
          },
          {
            field: "MoreAction",
            headerName: "More Action",
            flex: 1,
            sortable: false,
            disableColumnMenu: true,
            renderCell: (params) => (
              <div>
                <ActionButton
                  rowData={params.row}
                  fetchProductList={props?.fetchProductList}
                />
              </div>
            ),
          },
        ]
      : []),
  ];

  return (
    <div className="bg-primary   rounded-sm">
      <div className="flex md:flex-row flex-col-reverse justify-between items-center  mt-3 mb-3 mx-5  gap-2">
        <div className="flex flex-row gap-2 items-center overflow-x-auto scrollbar-none w-full">
          {ProductStatus?.filter((item) => item === "All")?.map((val, i) => {
            return (
              <button
                key={i}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedTab(val);
                }}
                className={`${
                  selectedTab === val
                    ? "bg-black text-primary"
                    : "bg-primary text-black"
                } other-buttons px-4 py-1 rounded-sm justify-center items-center flex`}
              >
                {val}
              </button>
            );
          })}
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
          <FilterListIcon />
          <SwapVertIcon />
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
export default AllCustomerTable;
