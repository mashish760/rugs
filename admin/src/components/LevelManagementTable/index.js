 
 
import React, { useCallback, useState, useEffect } from "react";
import { DataGrid } from "@mui/x-data-grid";
import { useTheme } from "../../provider/ThemeProvider";
import { DatagridSx, ProductStatus } from "../../constant";
import LoadingButton from "../../sharedComponents/LoadingButton";
import { debounce } from "lodash";
import SearchIcon from "@mui/icons-material/Search";
import { useNavigate } from "react-router-dom";
import BorderColorOutlinedIcon from "@mui/icons-material/BorderColorOutlined";
import { useDispatch } from 'react-redux';
import { fetchTagSuccess } from '../../features/attributes/attributesSlice';
const LevelManagementTable = (props) => {
  const { theme } = useTheme();
  const navigate = useNavigate();
  const { totalCount, rows, fetchData } = props;
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(0);
  const dispatch = useDispatch();
  const getLevels = (propData) => {
    dispatch(fetchTagSuccess(propData?.row));
  };
  useEffect(() => {
    const fetchDataNew = async () => {
      if (fetchData) {
        setLoading(true);
        await fetchData({
          page: page + 1,
          limit: pageSize,
          search,
        });
        setLoading(false);
      }
    };

    fetchDataNew();
  }, [page, pageSize, search]);
  const columns = [
    {
      field: "levelManagements",
      headerName: "Level Name",
      width: 390,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div className="bg-[#E5E7EB] px-3 py-1 rounded-xl">
          <p className="text-blackPri text-[14px]">{params?.value}</p>
        </div>
      ),
    },
    {
      field: "unavailable",
      headerName: "Option",
      width: 150,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div onClick={() => getLevels(params)}>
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
export default LevelManagementTable;
