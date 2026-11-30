import React, { useCallback, useState, useRef, useEffect } from "react";
import PropTypes from "prop-types";
import { useDropzone } from "react-dropzone";
import { useGetter } from "../hooks/getter";
import { useSetterRow } from "../hooks/setterRow";
import { uploadImageApi, imageListApi, deleteMediaApi } from "../constant/url";
import { useSetter } from "../hooks/setter";
import {
  ImageOutlined as ImageOutlinedIcon,
  CloudUploadOutlined as CloudUploadOutlinedIcon,
  Close,
  Delete,
} from "@mui/icons-material";
import {
  Tooltip,
  Button,
  TextField,
  IconButton,
  Checkbox,
} from "@mui/material";
import Modal from "react-modal";

const LIVE_API_URL = process.env.REACT_APP_UAT_AWS_URL;
const FileUpload = ({
  onFileSelect,
  file = null,
  accept = { "image/jpeg": [], "image/png": [] },
  maxSize = 50 * 1024 * 1024,
  multiple = false,
  showPreview = true,
  video = false,
}) => {
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [selectedImages, setSelectedImages] = useState([]);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const fileInputRef = useRef(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState(null);
  const { callGetter } = useGetter();
  const { callSetterRow } = useSetterRow();
  const { callSetter } = useSetter();
  const [allImages, setAllImages] = useState([]);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(0);
  const mediaGridRef = useRef(null);
  console.log(file, "%%%%");
  // Set accepted file types based on video prop
  const acceptedTypes = video
    ? {
        "video/mp4": [],
        "video/webm": [],
        "video/quicktime": [],
        "image/jpeg": [],
        "image/png": [],
      }
    : { "image/jpeg": [], "image/png": [] };

  useEffect(() => {
    imageListFun();
    // Initialize selectedImages when file changes
    if (file) {
      setSelectedImages(Array.isArray(file) ? [...file] : [file]);
    } else {
      setSelectedImages([]);
    }
  }, [file]);

  useEffect(() => {
    if (isImportModalOpen) {
      // Reset pagination when modal opens
      // setPage(0);
      setAllImages([]);
      setHasMore(true);
      imageListFun();
    }
  }, [isImportModalOpen]);

  const imageListFun = async () => {
    if (isLoading || !hasMore) return;

    setIsLoading(true);
    try {
      const imageData = await callSetter({
        url: imageListApi,
        bodyData: { page: page || 1, limit: 20 },
      });

      if (imageData?.status) {
        // Filter media based on video prop
        const filteredMedia =
          imageData?.data?.media?.filter((item) => {
            const isVideo = item.file?.match(/\.(mp4|webm|mov)$/i);
            return video ? isVideo : !isVideo;
          }) || [];

        if (filteredMedia.length == 0) {
          setHasMore(false);
        } else {
          setAllImages((prev) => [...prev, ...filteredMedia]);
          setPage((prev) => prev + 1);
        }
      }
    } catch (error) {
      console.error("Error fetching media:", error);
      setHasMore(false);
    } finally {
      setIsLoading(false);
    }
  };

  // Add scroll event listener for infinite scroll
  useEffect(() => {
    if (!isImportModalOpen || !mediaGridRef.current) return;

    const handleScroll = () => {
      const grid = mediaGridRef.current;
      if (
        grid.scrollTop + grid.clientHeight >= grid.scrollHeight - 100 &&
        !isLoading &&
        hasMore
      ) {
        imageListFun();
      }
    };

    const grid = mediaGridRef.current;
    grid.addEventListener("scroll", handleScroll);
    return () => grid.removeEventListener("scroll", handleScroll);
  }, [isImportModalOpen, isLoading, hasMore]);

  const handleRemoveImage = (imageToRemove) => {
    if (Array.isArray(file)) {
      onFileSelect(file.filter((img) => img.id !== imageToRemove.id));
    } else if (file && file.id === imageToRemove.id) {
      onFileSelect(null);
    }
  };

  const handleDeleteMedia = async (mediaId) => {
    if (!mediaId) return;

    try {
      //Single Delete
      setIsDeleting(true);
      const response = await callSetterRow({
        url: `${deleteMediaApi}`,
        bodyData: { mediaIds: [mediaId] },
      });

      if (response?.status) {
        setAllImages((prev) => prev.filter((img) => img.id !== mediaId));
        setSelectedImages((prev) => prev.filter((img) => img.id !== mediaId));
        if (
          file &&
          (file.id === mediaId ||
            (Array.isArray(file) && file.some((f) => f.id === mediaId)))
        ) {
          onFileSelect(multiple ? [] : null);
        }
      }
    } catch (error) {
      console.error("Error deleting media:", error);
      setUploadError("Failed to delete media");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDeleteSelected = async () => {
    if (selectedImages.length === 0) return;
    console.log(selectedImages, "*********************");
    try {
      //multipal delete
      setIsDeleting(true);
      const deletedIds = selectedImages.map((img) => img.id);
      const response = await callSetterRow({
        url: `${deleteMediaApi}`,
        bodyData: { mediaIds: deletedIds },
      });

      if (response?.status) {
        // Update state after deletion

        setAllImages((prev) =>
          prev.filter((img) => !deletedIds.includes(img.id))
        );
        setSelectedImages([]);

        // Check if current file was deleted
        if (file) {
          if (
            Array.isArray(file) &&
            file.some((f) => deletedIds.includes(f.id))
          ) {
            const remainingFiles = file.filter(
              (f) => !deletedIds.includes(f.id)
            );
            onFileSelect(remainingFiles);
          } else if (!Array.isArray(file) && deletedIds.includes(file.id)) {
            onFileSelect(null);
          }
        }
      }
    } catch (error) {
      console.error("Error deleting selected media:", error);
      setUploadError("Failed to delete selected media");
    } finally {
      setIsDeleting(false);
    }
  };

  const onDrop = useCallback(
    (acceptedFiles) => {
      if (acceptedFiles.length > 0) {
        if (multiple) {
          onFileSelect(acceptedFiles);
        } else {
          onFileSelect(acceptedFiles[0]);
        }
      }
    },
    [onFileSelect, multiple]
  );

  const { getRootProps, getInputProps, open } = useDropzone({
    onDrop,
    accept: acceptedTypes,
    maxSize,
    multiple,
    noClick: true,
    noKeyboard: true,
  });

  const toggleImageSelection = (image) => {
    setSelectedImages((prev) =>
      prev.find((img) => img.id === image.id)
        ? prev.filter((img) => img.id !== image.id)
        : multiple
        ? [...prev, image]
        : [image]
    );
  };

  const handleSelectAllImages = () => {
    setSelectedImages((prev) =>
      prev.length === allImages.length ? [] : [...allImages]
    );
  };

  const handleAddSelectedImages = () => {
    setIsImportModalOpen(false);
    if (multiple) {
      onFileSelect([...selectedImages]);
    } else {
      onFileSelect(selectedImages[0] || null);
    }

    setSelectedImages([]);
  };
  const handleUrlSubmit = (e) => {
    e.preventDefault();
    if (imageUrl) {
      // Validate URL based on video prop
      const isVideoUrl = imageUrl.match(/\.(mp4|webm|mov)$/i);
      if ((video && isVideoUrl) || (!video && !isVideoUrl)) {
        onFileSelect(imageUrl);
        setImageUrl("");
        setShowUrlInput(false);
      } else {
        setUploadError(
          video
            ? "Please enter a valid video URL"
            : "Please enter a valid image URL"
        );
      }
    }
  };

  const handleFileChange = async (event) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    setUploadError(null);
    setUploadProgress(0);

    // Validate file types
    const invalidFiles = Array.from(files).filter((file) => {
      const isVideo = file.type.match(/video\/(mp4|webm|quicktime)/);
      const isImage = file.type.match(/image\/(jpeg|png|webp)/);
      return video ? !isVideo && !isImage : !isImage;
    });

    if (invalidFiles.length > 0) {
      setUploadError(
        video
          ? "Please select only video (MP4, WEBM, MOV) or image (JPG, PNG, WEBP) files"
          : "Please select only image (JPG, PNG, WEBP) files"
      );
      return;
    }

    try {
      const formData = new FormData();
      if (multiple) {
        Array.from(files).forEach((file) => {
          formData.append("file", file);
        });
      } else {
        formData.append("file", files[0]);
      }
      formData.append("name", "Test File");

      // Upload progress
      const interval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 90) {
            clearInterval(interval);
            return prev;
          }
          return prev + 10;
        });
      }, 300);

      const response = await callGetter({
        url: uploadImageApi,
        bodyData: formData,
      });
      clearInterval(interval);
      setUploadProgress(100);

      // Process response data
      if (!response?.data) {
        throw new Error("No data received from server");
      }

      const responseData = Array.isArray(response.data)
        ? response.data
        : [response.data];
      setPage(2);
      const newImages = responseData
        .filter((item) => item?.file) // Ensure file exists
        .map((item) => ({
          id: item.id,
          file: `${LIVE_API_URL}/${item.file.replace(/^\/?\//, "")}`,
          name: item.name || "Untitled",
        }))
        .filter((item) => {
          // Filter based on video/image requirement
          if (!item.file) return false;
          const isVideoFile = item.file.match(/\.(mp4|webm|mov)$/i);
          return video ? isVideoFile : !isVideoFile;
        });

      if (newImages.length === 0) {
        setUploadError(
          video
            ? "Uploaded files are not videos (MP4, WEBM, MOV)"
            : "Uploaded files are not images (JPG, PNG, WEBP)"
        );
        setUploadProgress(0);
        return;
      }
      console.log(newImages, LIVE_API_URL, "%%%%%%%%%%%%%%%%%%%%%% imageUrl");

      // Update state - Add new images at the TOP of the list
      setAllImages((prev) => [...newImages, ...prev]);
      setSelectedImages(multiple ? newImages : [newImages[0]]);

      // Hide progress bar after successful upload
      setTimeout(() => {
        setUploadProgress(0);
      }, 1000);

      imageListFun();
    } catch (error) {
      console.error("Upload error:", error);
      setUploadError(
        error.response?.data?.message || error.message || "File upload failed"
      );
      setUploadProgress(0);
    }
  };
  const getPreviewItems = () => {
    if (file) {
      return Array.isArray(file) ? file : [file];
    }
    return selectedImages;
  };

  const renderMediaPreview = (media) => {
    if (
      typeof media === "string"
        ? media.match(/\.(mp4|webm|mov)$/i)
        : media?.file?.match(/\.(mp4|webm|mov)$/i)
    ) {
      return (
        <video
          controls
          src={typeof media === "string" ? media : media?.file}
          className="w-fulls h-64 object-contain rounded-lg"
        />
      );
    } else {
      return (
        <img
          src={typeof media === "string" ? media : media?.file}
          alt="Uploaded"
          className="w-full h-[12rem] object-contain rounded-lg"
        />
      );
    }
  };
  return (
    <div className="relative w-full border border-gray-300 rounded-lg py-4 bg-gray-50 h-60 text-center cursor-pointer transition-colors hover:border-primary">
      {/* Main Dropzone Area */}
      <div {...getRootProps()} className="h-full">
        <input {...getInputProps()} ref={fileInputRef} />

        {(file || selectedImages.length > 0) && showPreview ? (
          <div className="relative">
            {Array.isArray(file) ? (
              <div className="grid sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 max-h-[30vh] overflow-y-auto p-2">
                {file.map((item, index) => (
                  <div key={index} className="relative">
                    {renderMediaPreview(item)}
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemoveImage(item);
                      }}
                      className="absolute top-2 right-2 bg-red-500 text-black p-1 rounded-full hover:bg-red-600"
                    >
                      <Close fontSize="small" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              renderMediaPreview(file)
            )}

            <div className="absolute top-2 right-2 flex gap-2">
              <Tooltip title="Change Media">
                <IconButton
                  onClick={(e) => {
                    e.stopPropagation();
                    // Initialize selectedImages with current file(s) when opening modal
                    if (file) {
                      setSelectedImages(
                        Array.isArray(file) ? [...file] : [file]
                      );
                    }
                    setIsImportModalOpen(true);
                  }}
                >
                  <ImageOutlinedIcon />
                </IconButton>
              </Tooltip>
              <Tooltip title="Remove All Media">
                <IconButton
                  onClick={(e) => {
                    e.stopPropagation();
                    if (Array.isArray(file)) {
                      onFileSelect([]);
                    } else {
                      onFileSelect(null);
                    }
                  }}
                >
                  <Close />
                </IconButton>
              </Tooltip>
            </div>
          </div>
        ) : (
          <div className="flex flex-col justify-center items-center p-4">
            <div className="bg-primary text-blackPri px-2 py-1 rounded-sm my-4">
              <CloudUploadOutlinedIcon fontSize="large" />
            </div>
            <p className="text-gray-700 font-medium mt-2 text-sm">
              {video ? "Choose a video" : "Choose an image"}
            </p>
            <div className="flex gap-4 justify-center">
              <a
                className="black-button px-2 py-1 mt-2"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsImportModalOpen(true);
                  imageListFun();
                }}
              >
                Browse Files
              </a>
            </div>
          </div>
        )}
      </div>

      {/* URL Input Modal */}
      {showUrlInput && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg w-96">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium">Import from URL</h3>
              <IconButton onClick={() => setShowUrlInput(false)}>
                <Close />
              </IconButton>
            </div>
            <form onSubmit={handleUrlSubmit}>
              <TextField
                fullWidth
                placeholder={
                  video ? "Paste video URL here" : "Paste image URL here"
                }
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                variant="outlined"
                className="mb-4"
              />
              {uploadError && (
                <p className="text-red-500 text-sm mb-2">{uploadError}</p>
              )}
              <div className="mt-4 flex justify-end gap-2">
                <Button
                  variant="outlined"
                  onClick={() => setShowUrlInput(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  color="primary"
                  disabled={!imageUrl}
                >
                  Import
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Media Library Modal */}
      <Modal
        isOpen={isImportModalOpen}
        onRequestClose={() => setIsImportModalOpen(false)}
        contentLabel="Media Library"
        className="bg-white w-[90vw] max-w-6xl rounded-lg p-6 shadow-lg mx-auto my-10 relative"
        overlayClassName="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-[1000]"
      >
        <button
          onClick={() => setIsImportModalOpen(false)}
          className="absolute top-3 right-3 text-gray-500 hover:text-black"
        >
          <Close fontSize="large" />
        </button>

        <h2 className="text-xl font-bold mb-4">
          Select {video ? "Video" : "Image"}
        </h2>

        {/* Upload Section */}
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 mb-6 transition-all hover:border-primary hover:bg-gray-50">
          <div className="flex flex-col items-center">
            <button
              type="button"
              onClick={() => fileInputRef.current.click()}
              className="bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-md mb-2 transition-colors"
              disabled={uploadProgress > 0 && uploadProgress < 100}
            >
              Upload New {video ? "Video" : "Image"}
            </button>
            <p className="text-gray-500 text-sm">
              {video
                ? "Accepted types: MP4, WEBM, MOV"
                : "Accepted types: JPG, PNG, WEBP, SVG"}
            </p>
            {uploadProgress > 0 && uploadProgress < 100 && (
              <div className="w-full max-w-xs mt-2">
                <div className="w-full bg-gray-200 rounded-full h-2.5">
                  <div
                    className="bg-blue-600 h-2.5 rounded-full transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  ></div>
                </div>
                <p className="text-xs mt-1 text-center">
                  {uploadProgress}% uploaded
                </p>
              </div>
            )}
            {uploadError && (
              <p className="text-red-500 text-xs mt-1">{uploadError}</p>
            )}
          </div>
        </div>

        {/* Media Selection Controls */}
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center">
            <Checkbox
              checked={
                selectedImages.length === allImages.length &&
                allImages.length > 0
              }
              indeterminate={
                selectedImages.length > 0 &&
                selectedImages.length < allImages.length
              }
              onChange={handleSelectAllImages}
              color="primary"
            />
            <span className="ml-2 text-sm">
              {selectedImages.length} of {allImages.length} selected
            </span>
          </div>
          {selectedImages.length > 0 && (
            <button
              onClick={handleDeleteSelected}
              disabled={isDeleting}
              className="flex items-center text-red-500 hover:text-red-700 disabled:opacity-50"
            >
              <Delete fontSize="small" className="mr-1" />
              Delete Selected
            </button>
          )}
        </div>

        {/* Media Grid */}
        <div
          ref={mediaGridRef}
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 max-h-[50vh] overflow-y-auto p-2"
        >
          {allImages.map((image) => {
            const isSelected = selectedImages.some(
              (img) => img.id === image.id
            );
            return (
              <div
                key={image.id}
                className={`relative border rounded-lg overflow-hidden cursor-pointer transition-all ${
                  isSelected
                    ? "ring-2 ring-blue-500 shadow-md"
                    : "hover:shadow-md"
                }`}
                onClick={() => toggleImageSelection(image)}
              >
                <div className="relative h-36 bg-gray-100">
                  {renderMediaPreview(image)}
                  <div className="absolute top-2 right-2">
                    <Checkbox
                      checked={isSelected}
                      onChange={(e) => {
                        e.stopPropagation();
                        toggleImageSelection(image);
                      }}
                      onClick={(e) => e.stopPropagation()}
                      color="primary"
                    />
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteMedia(image.id);
                    }}
                    className="absolute top-2 left-2 bg-red-500 text-gray-400 bg-gray-300  p-1 rounded-full hover:bg-red-600"
                    disabled={isDeleting}
                  >
                    <Delete fontSize="small" />
                  </button>
                </div>
              </div>
            );
          })}
          {isLoading && (
            <div className="col-span-full flex justify-center py-4">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
            </div>
          )}
          {!hasMore && allImages.length > 0 && (
            <div className="col-span-full text-center py-4 text-gray-500">
              No more images to load
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end mt-6 gap-2">
          <button
            className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
            onClick={() => setIsImportModalOpen(false)}
          >
            Cancel
          </button>
          <button
            className="px-4 py-2 bg-black text-white rounded hover:bg-gray-800"
            onClick={handleAddSelectedImages}
          >
            {selectedImages.length > 0
              ? `Add (${selectedImages.length}) `
              : "Add"}
          </button>
        </div>

        {/* Hidden file input */}
        <input
          type="file"
          accept={
            video
              ? "video/mp4,video/webm,video/quicktime"
              : "image/jpeg,image/png"
          }
          ref={fileInputRef}
          style={{ display: "none" }}
          onChange={handleFileChange}
          multiple={multiple}
        />
      </Modal>
    </div>
  );
};

FileUpload.propTypes = {
  onFileSelect: PropTypes.func.isRequired,
  file: PropTypes.oneOfType([
    PropTypes.object,
    PropTypes.array,
    PropTypes.string,
  ]),
  accept: PropTypes.object,
  maxSize: PropTypes.number,
  multiple: PropTypes.bool,
  showPreview: PropTypes.bool,
  video: PropTypes.bool,
};

export default FileUpload;
