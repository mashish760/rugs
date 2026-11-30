import React, { useCallback, useState, useRef, useEffect } from "react";
import PropTypes from 'prop-types';
import { useDropzone } from "react-dropzone";
import { useGetter } from "../hooks/getter";
import { uploadImageApi, imageListApi } from "../constant/url";
import { useSetter } from "../hooks/setter";
import {
  ImageOutlined as ImageOutlinedIcon,
  CloudUploadOutlined as CloudUploadOutlinedIcon,
  Close,
} from "@mui/icons-material";
import { Tooltip, Button, TextField, IconButton, Checkbox } from "@mui/material";
import Modal from "react-modal";

const FileUploadInventory = ({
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
  const { callSetter } = useSetter();
  const [allImages, setAllImages] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const acceptedTypes = video
    ? { "video/mp4": [], "video/webm": [], "video/quicktime": [], "image/jpeg": [], "image/png": [] }
    : { "image/jpeg": [], "image/png": [] };

  useEffect(() => {
    if (isImportModalOpen) {
      setPage(1);
      imageListFun(1);
    }
  }, [isImportModalOpen]);

  const imageListFun = async (pageNum = 1) => {
    try {
      setIsLoading(true);
      const imageData = await callSetter({
        url: imageListApi,
        bodyData: { page: pageNum }
      });

      if (imageData?.status) {
        const filteredMedia = imageData?.data?.media?.filter(item => {
          const isVideo = item.file?.match(/\.(mp4|webm|mov)$/i);
          return video ? isVideo : !isVideo;
        }) || [];
        
        if (pageNum === 1) {
          setAllImages(filteredMedia);
        } else {
          setAllImages(prev => [...prev, ...filteredMedia]);
        }
        
        setHasMore(filteredMedia.length > 0);
      }
    } catch (error) {
      console.error("Error fetching media:", error);
      setAllImages([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleScroll = (e) => {
    const { scrollTop, clientHeight, scrollHeight } = e.currentTarget;
    const isNearBottom = scrollHeight - (scrollTop + clientHeight) < 100;
    
    if (isNearBottom && !isLoading && hasMore) {
      setPage(prev => prev + 1);
      imageListFun(page + 1);
    }
  };


  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles.length > 0) {
      if (multiple) {
        onFileSelect(acceptedFiles);
      } else {
        onFileSelect(acceptedFiles[0]);
      }
    }
  }, [onFileSelect, multiple]);

  const { getRootProps, getInputProps, open } = useDropzone({
    onDrop,
    accept,
    maxSize,
    multiple,
    noClick: true,
    noKeyboard: true,
  });

  const toggleImageSelection = (image) => {
    setSelectedImages(prev => {
      const isSelected = prev.some(img => img.id === image.id);
      if (isSelected) {
        return prev.filter(img => img.id !== image.id);
      } else {
        return multiple ? [...prev, image] : [image];
      }
    });
  };

  const handleSelectAllImages = () => {
    setSelectedImages(prev =>
      prev.length === allImages.length ? [] : [...allImages]
    );
  };

  const handleAddSelectedImages = () => {
    setIsImportModalOpen(false);
    onFileSelect(multiple ? selectedImages : selectedImages[0] || null);
    setSelectedImages([]);
  };

  const handleUrlSubmit = (e) => {
    e.preventDefault();
    if (imageUrl) {
      onFileSelect(imageUrl);
      setImageUrl("");
      setShowUrlInput(false);
    }
  };

  const handleFileChange = async (event) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    setUploadError(null);
    setUploadProgress(0);

    try {
      const formData = new FormData();
      if (multiple) {
        Array.from(files).forEach(file => {
          formData.append('file', file);
        });
      } else {
        formData.append('file', files[0]);
      }
      formData.append('name', "Test File");

      const interval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(interval);
            return prev;
          }
          return prev + 10;
        });
      }, 300);

      const response = await callGetter({ url: uploadImageApi, bodyData: formData });

      setTimeout(() => {
        clearInterval(interval);
        setUploadProgress(100);

        const newImages = Array.isArray(response?.data) ?
          response.data.map(img => ({
            id: img.id,
            file: 'http://15.206.37.23:3012/' + img.file,
            name: img.name,
          })) : [{
            id: response?.data?.id,
            file: 'http://15.206.37.23:3012/' + response?.data?.file,
            name: response?.data?.name,
          }];

        setAllImages(prev => [...prev, ...newImages]);
        setSelectedImages(multiple ? newImages : [newImages[0]]);
      }, 2000);

    } catch (error) {
      console.error('Upload error:', error);
      setUploadError(error.response?.data?.message || 'File upload failed');
      setUploadProgress(0);
    }
  };

  const getPreviewItems = () => {

    if (file) {
      return Array.isArray(file) ? file : [file];
    }
    return [];
  };

  const previewItems = getPreviewItems();

  return (
    <div className="relative w-full border border-gray-300 rounded-lg py-4 bg-gray-50 text-center cursor-pointer transition-colors hover:border-primary">
      {/* Main Dropzone Area */}
      <div {...getRootProps()} className="h-full" style={{ "margin": "-20px", "paddingTop": "-10px" }}>
        <input {...getInputProps()} ref={fileInputRef} />

        {(previewItems.length > 0 && showPreview) ? (
          <div className="relative">
            <div className="grid grid-cols-3 gap-4 p-4">
              {previewItems.map((item, index) => (
                <div key={index} className="relative">
                  <img
                    src={typeof item === 'string' ? item : item?.file}
                    alt={`Uploaded ${index}`}
                    className="w-full h-[48px] object-contain rounded-lg"
                  />
                  {multiple && (
                    <IconButton
                      size="small"
                      className="absolute top-0 right-0 bg-white"
                      onClick={(e) => {
                        e.stopPropagation();
                        const newItems = [...previewItems];
                        newItems.splice(index, 1);
                        onFileSelect(multiple ? newItems : null);
                      }}
                    >
                      <Close fontSize="small" />
                    </IconButton>
                  )}
                </div>
              ))}
            </div>

            <div className="absolute top-2 right-2 flex gap-2">
              <Tooltip title="Change Image">
                <IconButton
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsImportModalOpen(true);
                  }}
                >
                  <ImageOutlinedIcon />
                </IconButton>
              </Tooltip>
            </div>
          </div>
        ) : (
          <div className="flex flex-col justify-center items-center p-4">
            <div className="flex gap-3 justify-center">
              <a
                className="black-button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsImportModalOpen(true);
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
                placeholder="Paste image URL here"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                variant="outlined"
                className="mb-4"
              />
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

      {/* Image Library Modal */}
      <Modal
        isOpen={isImportModalOpen}
        onRequestClose={() => setIsImportModalOpen(false)}
        contentLabel="Image Library"
        className="bg-white w-[90vw] max-w-6xl rounded-lg p-6 shadow-lg mx-auto my-10 relative"
        overlayClassName="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-[1000]"
      >
        {/* ... keep modal header and upload section the same ... */}

        {/* Image Grid with Infinite Scroll */}
        <div 
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 max-h-[50vh] overflow-y-auto p-2"
          onScroll={handleScroll}
          style={{
            scrollbarWidth: 'thin',
            scrollbarColor: '#888 transparent',
            overscrollBehavior: 'contain',
            scrollBehavior: 'smooth'
          }}
        >
          {allImages.map((image) => {
            const isSelected = selectedImages.some((img) => img.id === image.id);
            return (
              <div
                key={image.id}
                className={`relative border rounded-lg overflow-hidden cursor-pointer transition-all ${isSelected ? "ring-2 ring-blue-500 shadow-md" : "hover:shadow-md"
                  }`}
                onClick={() => toggleImageSelection(image)}
              >
                <div className="relative h-36 bg-gray-100">
                  <img
                    src={image.file}
                    alt={image.name}
                    className="w-full h-full object-cover"
                  />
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
                </div>
                <div className="p-2 bg-white">
                  <p className="text-sm font-medium truncate">{image.name}</p>
                </div>
              </div>
            );
          })}
          
          {isLoading && (
            <div className="col-span-full flex justify-center py-4">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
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
            disabled={selectedImages.length === 0}
          >
            {selectedImages.length > 0 ? `Add ${selectedImages.length} Image(s)` : 'Add'}
          </button>
        </div>

        {/* Hidden file input */}
        <input
          type="file"
          accept="image/*"
          ref={fileInputRef}
          style={{ display: 'none' }}
          onChange={handleFileChange}
          multiple={multiple}
        />
      </Modal>
    </div>
  );
};

FileUploadInventory.propTypes = {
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
};

export default FileUploadInventory;