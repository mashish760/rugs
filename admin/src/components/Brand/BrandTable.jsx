import React, { useState, useEffect } from "react";
import { useTheme } from "../../provider/ThemeProvider";
import LoadingButton from "../../sharedComponents/LoadingButton";
import { useDispatch } from "react-redux";
import BorderColorOutlinedIcon from "@mui/icons-material/BorderColorOutlined";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";
import { fetchColorsSuccess } from "../../features/attributes/attributesSlice";
import { updateBrandSequence } from "../../constant/url";
import { useSetterRow } from "../../hooks/setterRow";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const AllBrandTable = (props) => {
  const dispatch = useDispatch();
  const { theme } = useTheme();
  const { totalCount, rows, fetchData } = props;
  const { callSetterRow } = useSetterRow();

  const [loading, setLoading] = useState(false);
  const [pageSize, setPageSize] = useState(1000);
  const [page, setPage] = useState(0);
  const [draggedIndex, setDraggedIndex] = useState(null);
  const [localRows, setLocalRows] = useState([]);

  // Sync props.rows with local state
  useEffect(() => {
    setLocalRows(rows || []);
  }, [rows]);

  const getColors = (rowData) => {
    dispatch(fetchColorsSuccess(rowData));
  };

  useEffect(() => {
    fetchData({ page: page + 1, limit: pageSize });
  }, [pageSize, page]);

  const handleDragStart = (e, index) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e, index) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;

    const items = Array.from(localRows);
    const draggedItem = items[draggedIndex];
    items.splice(draggedIndex, 1);
    items.splice(index, 0, draggedItem);

    setDraggedIndex(index);
    setLocalRows(items);
  };

  const handleDragEnd = async () => {
    const categoryIds = localRows.map((cat, index) => cat?.id);
    console.log(categoryIds, "*******");
    setDraggedIndex(null);
    try {
      // Optional: Save new order to backend
      await callSetterRow({
        url: updateBrandSequence,
        bodyData: {
          brandIds: categoryIds
        }
      });
      toast.success("Sequence updated successfully");
    } catch (error) {
      console.error("Error updating order:", error);
    }
  };

  const handlePageChange = (newPage) => {
    setPage(newPage);
  };

  const totalPages = Math.ceil(totalCount / pageSize);

  return (
    <div className="bg-primary rounded-sm">
      <div className="flex md:flex-row flex-col-reverse justify-between items-center mt-3 mb-3 mx-5 gap-2">
        <div className="flex flex-row gap-2 items-center overflow-x-auto scrollbar-none w-full">
          {/* Add any filters or actions here */}
        </div>
        <div className="flex flex-row gap-2 w-full items-center">
          {/* Add any additional controls here */}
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
        {loading && (
          <div className="absolute inset-0 bg-black bg-opacity-10 flex justify-center items-center z-10">
            <LoadingButton type="hash" size={30} />
          </div>
        )}

        <div className="overflow-auto h-full">
          <table className="w-full border-collapse">
            <thead className="bg-gray-100 border-b sticky top-0 z-5">
              <tr>
                <th className="p-3 text-left text-sm font-semibold w-12">#</th>
                <th className="p-3 text-left text-sm font-semibold w-12"></th>
                <th className="p-3 text-left text-sm font-semibold">Name</th>
                <th className="p-3 text-left text-sm font-semibold">
                  Brand Image
                </th>
                <th className="p-3 text-left text-sm font-semibold">Option</th>
              </tr>
            </thead>
            <tbody>
              {localRows.length > 0 ? (
                localRows.map((row, index) => (
                  <tr
                    key={row?.id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, index)}
                    onDragOver={(e) => handleDragOver(e, index)}
                    onDragEnd={handleDragEnd}
                    className={`border-b hover:bg-gray-50 transition-colors ${draggedIndex === index ? "opacity-50 bg-blue-50" : ""
                      }`}
                    style={{ cursor: "move" }}
                  >
                    <td className="p-3 font-semibold text-gray-600">
                      {page * pageSize + index + 1}
                    </td>
                    <td className="p-3">
                      <DragIndicatorIcon className="text-gray-400 cursor-move" />
                    </td>
                    <td className="p-3">
                      <p className="text-blackPri text-[14px]">{row?.Name}</p>
                    </td>
                    <td className="p-3">
                      <div className="flex gap-2">
                        <img
                          className="w-12 h-12 object-contain"
                          src={row?.Value?.file}
                          alt="No Image"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = "https://via.placeholder.com/48";
                          }}
                        />
                      </div>
                    </td>
                    <td className="p-3">
                      <div
                        onClick={() => getColors(row)}
                        className="cursor-pointer text-gray-600 hover:text-blue-600 inline-block"
                      >
                        <BorderColorOutlinedIcon />
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-gray-500">
                    No data available
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex justify-between items-center p-4 border-t bg-white">
          <div className="text-sm text-gray-600">
            Showing {page * pageSize + 1} to{" "}
            {Math.min((page + 1) * pageSize, totalCount)} of {totalCount}{" "}
            entries
          </div>
          <div className="flex gap-2 items-center">
            <button
              onClick={() => handlePageChange(page - 1)}
              disabled={page === 0}
              className="px-4 py-2 border rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100 transition-colors"
            >
              Previous
            </button>
            <span className="px-3 py-2 text-sm">
              Page {page + 1} of {totalPages || 1}
            </span>
            <button
              onClick={() => handlePageChange(page + 1)}
              disabled={page >= totalPages - 1}
              className="px-4 py-2 border rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100 transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AllBrandTable;
