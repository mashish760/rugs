import React, { useCallback, useState, useEffect } from "react";
import { DataGrid } from "@mui/x-data-grid";
import { useTheme } from "../../provider/ThemeProvider";
import { DatagridSx, ProductStatus } from "../../constant";
import LoadingButton from "../../sharedComponents/LoadingButton";
import { useDispatch } from 'react-redux';
import BorderColorOutlinedIcon from "@mui/icons-material/BorderColorOutlined";
import { fetchColorsSuccess } from '../../features/attributes/attributesSlice';
const AllColorTable = (props) => {
  const dispatch = useDispatch();
  const { theme } = useTheme();
  const { totalCount, rows, fetchDataFun } = props;


  const [loading, setLoading] = useState(false);
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(0);
  const getColors = (propData) => {
    dispatch(fetchColorsSuccess(propData?.row));
  }

  useEffect(() => {
    fetchDataFun({ page: page + 1, limit: pageSize })
  }, [pageSize, page]);

  const columns = [
    {
      field: "Name",
      headerName: "Name",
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
      field: "Value",
      headerName: "Color Code",
      flex: 3, sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div className="flex gap-2">
          <span className="text-[#303030] bg-[#F1F1F1] px-4 py-1 rounded-lg">{params?.value}</span>

        </div>
      ),
    },
    {
      field: "unavailable",
      headerName: "Option",
      flex: 2, sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div onClick={() => getColors(params)}>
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
export default AllColorTable;
