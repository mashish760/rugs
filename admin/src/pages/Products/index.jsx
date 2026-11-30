import React, { useState, useEffect, useCallback, useRef } from "react";
import { Add, Close } from "@mui/icons-material";
import MotionComp from "../../sharedComponents/MotionComp";
import { useNavigate } from "react-router-dom";
import BackButton from "../../sharedComponents/BackButton";
import { useSetter } from "../../hooks/setter";
import Modal from "react-modal";
import ImportOrder from "../../sharedComponents/ImportOrder";
import AllProductTable from "../../components/ProductsComp/AllProductTable";
import { createProductBulkApi, productListApi } from "../../constant/url";
import { useSetterRow } from "../../hooks/setterRow";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Papa from "papaparse";
import { saveAs } from "file-saver";
import { useLocation } from "react-router-dom";
toast.configure = {
  autoClose: 3000,
  draggable: false,
  closeOnClick: true,
  pauseOnHover: true,
};
Modal.setAppElement("#root");

const Products = () => {
  const { callSetter } = useSetter();
  const { callSetterRow } = useSetterRow();
  const navigate = useNavigate();
  const location = useLocation();
  const [totalCount, setTotalCount] = useState(0);
  const [productList, setProductList] = useState([]);
  const [productBulkList, setProductBulkList] = useState([]);
  const [error, setError] = useState("");
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [hasSelectedFile, setHasSelectedFile] = useState(false);
  const [flagData, setFlagData] = useState({});
  const [searchData, setSearchData] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [currentItem, setCurrentItem] = useState(0);
  const [totalItems, setTotalItems] = useState(0);
  const [progressMessage, setProgressMessage] = useState("");
  const [uploadStats, setUploadStats] = useState({
    success: 0,
    failed: 0,
    skipped: 0,
  });
  const initialFetchDone = useRef(false);
  const toastIdRef = useRef(null);
  useEffect(() => {
    return () => {
      toast.dismiss();
    };
  }, []);
  const fetchProductList = async (params = {}) => {
    try {
      const {
        page = 1,
        limit = 10,
        search = "",
        status = "All",
        flag = "all",
      } = params;

      const response = await callSetter({
        url: productListApi,
        bodyData: {
          page,
          limit,
          search,
          flag: flag === "all" ? "" : flag,
          status: status === "All" ? "" : status,
        },
      });

      setTotalCount(response?.data?.totalRecords || 0);
      if (response?.data?.products) {
        const formattedProducts = response.data.products.map((product) => ({
          id: product?.id,
          AvailableQuantity: product?.total_quantity,
          image: product?.thumbnail_url,
          product: product?.title,
          status: product?.status,
          SKU: product?.sku,
          BasePrice: product?.base_price,
          Category: product?.categories[0]?.name,
        }));
        setProductList(formattedProducts);
      } else {
        setProductList([]);
      }
    } catch (err) {
      console.error("Error fetching product data:", err);
      setError("Error fetching product data. Please try again later.");
      toast.error("Error fetching product data", { toastId: "fetch-error" });
    }
  };

  useEffect(() => {
    if (location?.state?.row?.ParentCategoryName) {
      const searchTerm = location.state.row.ParentCategoryName;
      setSearchData(searchTerm);
      fetchProductList({ search: searchTerm });
    }
  }, [location?.state?.row?.ParentCategoryName]);

  // const handleSubmit = async () => {
  //   try {
  //     if (!hasSelectedFile) {
  //       toast.error("Please select a file first");
  //       return;
  //     }
  //     toast.dismiss();

  //     setIsUploading(true);
  //     setUploadProgress(0);
  //     setTotalItems(productBulkList.length);
  //     setCurrentItem(0);
  //     setProgressMessage("Starting upload...");
  //     setUploadStats({ success: 0, failed: 0, skipped: 0 });
  //     const batchSize = 5;
  //     const batches = [];

  //     for (let i = 0; i < productBulkList.length; i += batchSize) {
  //       batches.push(productBulkList.slice(i, i + batchSize));
  //     }

  //     let processedCount = 0;

  //     for (let batchIndex = 0; batchIndex < batches.length; batchIndex++) {
  //       const batch = batches[batchIndex];

  //       setProgressMessage(
  //         `Processing batch ${batchIndex + 1} of ${batches.length}...`
  //       );

  //       const response = await callSetterRow({
  //         url: createProductBulkApi,
  //         bodyData: batch,
  //       });

  //       console.log(response);

  //       if (response?.status) {
  //         const stats = response.data?.statistics || {};
  //         setUploadStats((prev) => ({
  //           success: prev.success + (stats.successfullyCreated || 0),
  //           skipped: prev.skipped + (stats.skipped || 0),
  //           failed: prev.failed + (stats.otherErrorsCount || 0),
  //         }));
  //       }

  //       processedCount += batch.length;
  //       setCurrentItem(processedCount);
  //       setUploadProgress((processedCount / productBulkList.length) * 100);
  //     }

  //     setProgressMessage("Upload completed successfully!");

  //     toastIdRef.current = toast.success(
  //       `Products imported! Success: ${uploadStats.success}, Skipped: ${uploadStats.skipped}`,
  //       { toastId: "upload-success", autoClose: 3000 }
  //     );

  //     setTimeout(() => {
  //       fetchProductList(flagData);
  //       setIsImportModalOpen(false);
  //       setHasSelectedFile(false);
  //       setProductBulkList([]);
  //       setIsUploading(false);
  //       setUploadProgress(0);
  //       setCurrentItem(0);
  //       setTotalItems(0);
  //       setProgressMessage("");
  //       setUploadStats({ success: 0, failed: 0, skipped: 0 });
  //     }, 2000);
  //   } catch (error) {
  //     console.error("Error submitting form:", error);
  //     setProgressMessage("Upload failed!");
  //     toast.error("Failed to import products", { toastId: "upload-error" });
  //     setIsUploading(false);
  //   }
  // };

  const handleSubmit = async () => {
    try {
      if (!hasSelectedFile) {
        toast.error("Please select a file first");
        return;
      }

      setIsUploading(true);
      setUploadProgress(0);
      setTotalItems(productBulkList.length);
      setCurrentItem(0);
      setProgressMessage("Starting upload...");
      setUploadStats({ success: 0, failed: 0, skipped: 0 });

      // Process in batches for better progress tracking
      const batchSize = 5;
      const batches = [];

      for (let i = 0; i < productBulkList.length; i += batchSize) {
        batches.push(productBulkList.slice(i, i + batchSize));
      }

      let processedCount = 0;

      for (let batchIndex = 0; batchIndex < batches.length; batchIndex++) {
        const batch = batches[batchIndex];

        setProgressMessage(
          `Processing batch ${batchIndex + 1} of ${batches.length}...`
        );

        const response = await callSetterRow({
          url: createProductBulkApi,
          bodyData: batch,
        });

        // if (response?.status) {
        const stats = response.data?.statistics || {};
        setUploadStats((prev) => ({
          success: prev.success + (stats.successfullyCreated || 0),
          skipped: prev.skipped + (stats.skipped || 0),
          failed: prev.failed,
        }));
        // }

        processedCount += batch.length;
        setCurrentItem(processedCount);
        setUploadProgress((processedCount / productBulkList.length) * 100);
      }

      setProgressMessage("Upload completed successfully!");
      toast.success("Products imported successfully");

      // Wait before closing
      setTimeout(() => {
        fetchProductList(flagData);
        setIsImportModalOpen(false);
        setHasSelectedFile(false);
        setProductBulkList([]);
        setIsUploading(false);
        setUploadProgress(0);
        setCurrentItem(0);
        setTotalItems(0);
        setProgressMessage("");
      }, 2000);
    } catch (error) {
      console.error("Error submitting form:", error);
      setProgressMessage("Upload failed!");
      toast.error("Failed to import products");
      setIsUploading(false);
    }
  };
  const handleDownload = async () => {
    try {
      //console.log(flagData, "****");
      //flagData
      //const  search = undefined, status = "all", flag = "all"  = flagData;

      const response = await callSetter({
        url: productListApi,
        bodyData: {
          page: 1,
          limit: 100000,
          search: flagData?.search || undefined,
          flag: flagData?.flag
            ? flagData?.flag === "all"
              ? ""
              : flagData?.flag
            : "",
          status: flagData?.status
            ? flagData?.status === "all"
              ? ""
              : flagData?.status
            : "",
          // status: status === "all" ? "" : status,
        },
      });

      if (response?.data?.products && response.data.products.length > 0) {
        const formattedProducts = response.data.products.map((product) => ({
          product: product?.title,
          SKU: product?.sku,
          "Available Quantity": product?.total_quantity,
          "Base Price": product?.base_price,
          Category: product?.categories[0]?.name,
          status: product?.status,
        }));
        const csv = Papa.unparse(formattedProducts);
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        saveAs(blob, "products.csv");
        toast.success("Products exported successfully", {
          toastId: "export-success",
        });
      } else {
        toast.error("No products found to export", { toastId: "export-error" });
      }
    } catch (error) {
      console.error("Error exporting products:", error);
      toast.error("Failed to export products", { toastId: "export-fail" });
    }
  };

  return (
    <div className="w-full py-6 px-6 flex flex-col">
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />

      {/* Header Section */}
      <div className="w-full flex md:flex-row flex-col justify-between md:items-center mb-6 mt-2 gap-2">
        <MotionComp
          direction="left"
          className="text-textPri font-bold text-[18px]"
        >
          <div className="flex flex-row justify-end items-center gap-2">
            <h1 className="text-textPri font-bold text-[18px]">Products</h1>
          </div>
        </MotionComp>

        {/* Action Buttons */}
        <div className="flex flex-row justify-end items-center gap-2">
          <button
            className="gray-button"
            onClick={() => setIsImportModalOpen(true)}
          >
            <p className="text-black">Import</p>
          </button>

          <button className="gray-button" onClick={handleDownload}>
            <p className="text-black">Export</p>
          </button>

          <button
            className="black-button"
            onClick={() => navigate("/add-product")}
          >
            <p className="text-base">Add Products</p>
            <Add className="text-base" sx={{ fontSize: "20px" }} />
          </button>
        </div>
      </div>

      {/* Product Table */}
      <AllProductTable
        totalCount={totalCount}
        fetchProductList={fetchProductList}
        productList={productList}
        flagFun={setFlagData}
        searchData={searchData}
      />

      {/* Import Modal */}
      <Modal
        isOpen={isImportModalOpen}
        onRequestClose={() => {
          if (!isUploading) {
            setIsImportModalOpen(false);
            setHasSelectedFile(false);
            setUploadProgress(0);
            setProgressMessage("");
          }
        }}
        contentLabel="Import Modal"
        className="bg-white w-[90vw] max-w-2xl rounded-lg p-6 shadow-lg mx-auto mt-20 relative"
        overlayClassName="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-[1000]"
      >
        <button
          onClick={() => {
            if (!isUploading) {
              setIsImportModalOpen(false);
              setHasSelectedFile(false);
            }
          }}
          disabled={isUploading}
          className="absolute top-3 right-3 text-gray-500 hover:text-black disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Close fontSize="large" />
        </button>

        <h2 className="text-xl font-bold mb-4">Import Products</h2>

        {!isUploading ? (
          <>
            <ImportOrder
              bulkData={(data) => {
                setProductBulkList(data);
                setHasSelectedFile(data.length > 0);
              }}
            />

            <div className="flex justify-end mt-4 gap-2">
              <button
                className="bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-500"
                onClick={() => {
                  setIsImportModalOpen(false);
                  setHasSelectedFile(false);
                }}
              >
                Cancel
              </button>
              <button
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed"
                onClick={handleSubmit}
                disabled={!hasSelectedFile}
              >
                Upload
              </button>
            </div>
          </>
        ) : (
          <div className="py-6">
            {/* Progress Message */}
            <div className="mb-6 text-center">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {progressMessage}
              </h3>
              <p className="text-sm text-gray-600">
                Processing: {currentItem} / {totalItems} items
              </p>
            </div>

            {/* Progress Bar */}
            <div className="mb-6">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-gray-700">
                  Upload Progress
                </span>
                <span className="text-sm font-bold text-blue-600">
                  {Math.round(uploadProgress)}%
                </span>
              </div>

              {/* Main progress bar */}
              <div className="w-full bg-gray-200 rounded-full h-6 overflow-hidden shadow-inner">
                <div
                  className="bg-gradient-to-r from-blue-500 to-blue-600 h-6 rounded-full transition-all duration-300 ease-out flex items-center justify-end px-3"
                  style={{ width: `${uploadProgress}%` }}
                >
                  {uploadProgress > 15 && (
                    <span className="text-xs text-white font-bold">
                      {Math.round(uploadProgress)}%
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="bg-green-50 rounded-lg p-4 text-center border border-green-200">
                <div className="text-2xl font-bold text-green-600">
                  {uploadStats.success}
                </div>
                <div className="text-xs text-green-700 font-medium mt-1">
                  Success
                </div>
              </div>
              <div className="bg-yellow-50 rounded-lg p-4 text-center border border-yellow-200">
                <div className="text-2xl font-bold text-yellow-600">
                  {uploadStats.skipped}
                </div>
                <div className="text-xs text-yellow-700 font-medium mt-1">
                  Skipped
                </div>
              </div>
              <div className="bg-red-50 rounded-lg p-4 text-center border border-red-200">
                <div className="text-2xl font-bold text-red-600">
                  {uploadStats.failed}
                </div>
                <div className="text-xs text-red-700 font-medium mt-1">
                  Failed
                </div>
              </div>
            </div>

            {/* Loading Spinner */}
            <div className="flex justify-center items-center mb-4">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-200 border-t-blue-600"></div>
            </div>

            <p className="text-center text-gray-600 text-sm">
              Please don't close this window while upload is in progress...
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Products;
