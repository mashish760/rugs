 
 
import React, { useEffect, useState } from "react";
import { DataGrid } from "@mui/x-data-grid";
import { useTheme } from "../../provider/ThemeProvider";
import { DatagridSx, ProductStatus } from "../../constant";
import LoadingButton from "../../sharedComponents/LoadingButton";
import { debounce } from "lodash";
import SearchIcon from "@mui/icons-material/Search";
import { useNavigate } from "react-router-dom";
import { useDispatch } from 'react-redux';
import {
  fetchAttributesSuccess,
} from '../../features/attributes/attributesSlice';
import BorderColorOutlinedIcon from "@mui/icons-material/BorderColorOutlined";

const AttributesTable = (props) => {
  const dispatch = useDispatch();
  const getAttributes = (propData) => {
    dispatch(fetchAttributesSuccess(propData?.row));
  }
  const { theme } = useTheme();
  const navigate = useNavigate();
  const { rows, totalCount, fetchData } = props;
  const [loading, setLoading] = useState(false);
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(0);
  useEffect(() => {
    fetchData({ page: page + 1, limit: pageSize })
  }, [pageSize, page]);
  const columns = [
    {
      field: "Name",
      headerName: "Name",
      width: 200, // FIXED WIDTH REQUIRED    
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
          className="text-blackPri text-[14px]">{params?.value}
        </div>
      ),
    },
  
    {
      field: "Value",
      headerName: "Value",
      flex:4, // FIXED WIDTH REQUIRED
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div
          className="flex gap-2 overflow-x-auto scrollbar-thin scrollbar-track-white whitespace-nowrap"
          style={{
            maxWidth: "100%",
            paddingBottom: "2px",
          }}
        >
          {Array.isArray(params.value) ? (
            params.value.map((item, index) => (
              <span
                key={index}
                className="text-[#303030] bg-[#F1F1F1] px-4 py-1 rounded-lg"
                style={{
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                }}
              >
                {item.name} {/* Adjust this based on your actual object structure */}
              </span>
            ))
          ) : (
            <span
              className="text-[#303030] bg-[#F1F1F1] px-4 py-1 rounded-lg"
              style={{
                whiteSpace: "nowrap",
                flexShrink: 0,
              }}
            >
              {params.name}
            </span>
          )}
        </div>
      ),
    }
,
    
    {
      field: "unavailable",
      headerName: "Option",
      flex: 2, sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div onClick={() => getAttributes(params)}>
          <BorderColorOutlinedIcon />
        </div>
      ),
    },
  ];

  return (
    <div className="bg-primary  rounded-sm">
      <div className="flex md:flex-row flex-col-reverse justify-between items-center mt-3 mb-3 mx-5  gap-2">
        <div className="flex flex-row gap-2 items-center overflow-x-auto scrollbar-none w-full">


        </div>
        <div className="flex flex-row gap-2  w-full items-center">
          {/* <div className="relative w-full">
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
                debouncedSearch(e.target.value);
              }}
              placeholder="Try Searching"
              className="w-full text-grey600  pl-10 pr-4 py-[8px] border-grey200 border-[1px]   rounded-[12px]  placeholder-gray-500 focus:outline-none focus:ring-0 focus:ring-lightBlue"
            />
          </div> */}
          {/* <FilterListIcon />
          <SwapVertIcon /> */}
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
          rowCount={totalCount || rows?.length}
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
export default AttributesTable;
