 
 
import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useTheme } from "../../provider/ThemeProvider";
import LoadingButton from "../../sharedComponents/LoadingButton";
import SearchIcon from "@mui/icons-material/Search";
import { useNavigate } from "react-router-dom";
import FilterListIcon from "@mui/icons-material/FilterList";
import SwapVertIcon from "@mui/icons-material/SwapVert";
import BorderColorIcon from "@mui/icons-material/BorderColor";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";
import { useSetter } from "../../hooks/setter";
import { useSetterRow } from "../../hooks/setterRow";
import { categoryListApi, changeCatStatusApi, updateCategorySequence } from "../../constant/url";

const AllSubCategoriesTable = (props) => {
  const { callSetterRow } = useSetterRow();
  const { callSetter } = useSetter();
  const { theme } = useTheme();
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [enabledRows, setEnabledRows] = useState({});
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [pageSize, setPageSize] = useState(1000);
  const [page, setPage] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [draggedIndex, setDraggedIndex] = useState(null);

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

  const fetchData = async (params = {}) => {
    setLoading(true);
    try {
      const { page = 1, limit = 1000, search = "" } = params;
      const response = await callSetter({
        url: categoryListApi,
        bodyData: {
          page,
          limit,
          search,
        },
      });

      if (Array.isArray(response?.data?.categories)) {
        setTotalCount(response?.data?.totalRecords);
        const formattedData = response.data.categories.map((category) => {
          setEnabledRows((prev) => ({
            ...prev,
            [category?.id]: category?.status === "active",
          }));
          return {
            id: category?.id,
            BannerImage: category?.image,
            thumbnailimage: category?.icon,
            fullIconUrl: category?.meta_icon,
            ParentCategoryName: category?.name,
            SubCategoryName: category?.meta_title,
            status: category?.status,
            productCount: category?.product_count || 0,
          };
        });
        setCategories(formattedData);
      } else {
        console.error("Invalid data format:", response);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    }
    setLoading(false);
  };

  const toggleSwitch = async (id) => {
    try {
      const currentStatus = enabledRows[id];
      setEnabledRows((prev) => ({
        ...prev,
        [id]: !prev[id],
      }));
      const response = await callSetterRow({
        url: changeCatStatusApi,
        bodyData: {
          id: id,
          status: currentStatus ? "inactive" : "active",
        },
      });
      if (response?.status) {
        toast.success(response?.msg);
      } else {
        setEnabledRows((prev) => ({
          ...prev,
          [id]: currentStatus,
        }));
      }
    } catch (error) {
      setEnabledRows((prev) => ({
        ...prev,
        [id]: enabledRows[id],
      }));
      toast.error("An error occurred while updating status");
    }
  };

  const handleDragStart = (e, index) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e, index) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;

    const items = Array.from(categories);
    const draggedItem = items[draggedIndex];
    items.splice(draggedIndex, 1);
    items.splice(index, 0, draggedItem);

    setDraggedIndex(index);
    setCategories(items);
  };

  const handleDragEnd = async () => {
    setDraggedIndex(null);
    try {
      const categoryIds = categories.map((cat, index) => cat?.id);
      console.log(categoryIds, "*******");
      await callSetterRow({
        url: updateCategorySequence,
        bodyData: {
          categoryIds
        },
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
    <div className="bg-primary rounded-xl shadow">
      <div className="flex md:flex-row flex-col-reverse justify-between items-center mt-3 mb-3 mx-5 gap-2">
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
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search By Name"
              className="w-full text-grey600 pl-10 pr-4 py-[8px] border-grey200 border-[1px] rounded-[12px] placeholder-gray-500 focus:outline-none"
            />
          </div>
          <FilterListIcon />
          <SwapVertIcon />
        </div>
      </div>

      <div className="w-full overflow-x-auto">
        <div
          style={{ minHeight: 400, minWidth: "800px", position: "relative" }}
        >
          {loading && (
            <div className="absolute inset-0 bg-black bg-opacity-10 flex justify-center items-center z-10">
              <LoadingButton type="hash" size={30} />
            </div>
          )}

          <table className="w-full border-collapse">
            <thead className="bg-gray-100 border-b">
              <tr>
                <th className="p-3 text-left text-sm font-semibold w-12">#</th>
                <th className="p-3 text-left text-sm font-semibold w-12"></th>
                <th className="p-3 text-left text-sm font-semibold">
                  Thumbnail Image
                </th>
                <th className="p-3 text-left text-sm font-semibold">
                  Banner Image
                </th>
                <th className="p-3 text-left text-sm font-semibold">
                  Product Count
                </th>
                <th className="p-3 text-left text-sm font-semibold">
                  Category Name
                </th>
                <th className="p-3 text-left text-sm font-semibold">Status</th>
                <th className="p-3 text-left text-sm font-semibold">
                  View Detail
                </th>
              </tr>
            </thead>
            <tbody>
              {categories.map((row, index) => (
                <tr
                  key={row.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, index)}
                  onDragOver={(e) => handleDragOver(e, index)}
                  onDragEnd={handleDragEnd}
                  className={`border-b hover:bg-gray-50 transition-colors ${
                    draggedIndex === index ? "opacity-50" : ""
                  }`}
                  style={{ cursor: "move" }}
                >
                  <td className="p-3 font-semibold text-gray-600">
                    {index + 1}
                  </td>
                  <td className="p-3">
                    <DragIndicatorIcon className="text-gray-400 cursor-move" />
                  </td>
                  <td className="p-3">
                    <img
                      className="max-w-full max-h-[60px] object-contain"
                      src={row.thumbnailimage}
                      alt="Thumbnail"
                    />
                  </td>
                  <td className="p-3">
                    <img
                      className="max-w-full max-h-[60px] object-contain"
                      src={row.BannerImage}
                      alt="Banner"
                    />
                  </td>
                  <td className="p-3">
                    <div
                      onClick={() => {
                        navigate(`/products`, {
                          state: { row: row },
                        });
                      }}
                      className="cursor-pointer text-blue-600 hover:underline"
                    >
                      {row.productCount}
                    </div>
                  </td>
                  <td className="p-3">{row.ParentCategoryName}</td>
                  <td className="p-3">
                    <label className="inline-flex relative items-center cursor-pointer">
                      <input
                        type="checkbox"
                        className="sr-only peer"
                        checked={enabledRows[row.id] || false}
                        onChange={() => toggleSwitch(row.id)}
                      />
                      <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:bg-[#affebf] relative">
                        <div
                          className={`absolute top-0.5 left-[2px] bg-white border-gray-300 border rounded-full h-5 w-5 transition-all ${
                            enabledRows[row.id] ? "translate-x-full" : ""
                          }`}
                        />
                      </div>
                    </label>
                  </td>
                  <td className="p-3">
                    <BorderColorIcon
                      onClick={() => {
                        navigate(`/update-category/${row.id}`);
                      }}
                      className="cursor-pointer text-gray-600 hover:text-blue-600"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Pagination */}
          <div className="flex justify-between items-center p-4 border-t">
            <div className="text-sm text-gray-600">
              Showing {page * pageSize + 1} to{" "}
              {Math.min((page + 1) * pageSize, totalCount)} of {totalCount}{" "}
              entries
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => handlePageChange(page - 1)}
                disabled={page === 0}
                className="px-3 py-1 border rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100"
              >
                Previous
              </button>
              <span className="px-3 py-1">
                Page {page + 1} of {totalPages}
              </span>
              <button
                onClick={() => handlePageChange(page + 1)}
                disabled={page >= totalPages - 1}
                className="px-3 py-1 border rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AllSubCategoriesTable;
