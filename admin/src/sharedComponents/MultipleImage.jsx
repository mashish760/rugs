import React, { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import ImageOutlinedIcon from "@mui/icons-material/ImageOutlined";
import { Tooltip } from "@mui/material";
import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
import CloseIcon from "@mui/icons-material/Close";

const MultipleImage = ({
    onImageSelect, // Changed from onFileSelect to onImageSelect
    images = [], // Changed from files to images
    accept = { "image/jpeg": [], "image/png": [] },
    maxSize = 50 * 1024 * 1024,
    showPreview = true,
}) => {
    const onDrop = useCallback((acceptedFiles) => {
        if (acceptedFiles.length > 0) {
            // Combine existing images with new ones
            onImageSelect([...images, ...acceptedFiles]);
        }
    }, [onImageSelect, images]);

    const { getRootProps, getInputProps, open } = useDropzone({
        onDrop,
        accept,
        maxSize,
        multiple: true, // Always true for multiple images
        noClick: true,
        noKeyboard: true,
    });

    const removeImage = (index) => {
        const updatedImages = [...images];
        updatedImages.splice(index, 1);
        onImageSelect(updatedImages);
    };

    return (
        <div
            {...getRootProps()}
            className="relative bg-base flex justify-center items-center w-full flex-col py-4 border border-gray-300 rounded-md cursor-pointer"
        >
            <input {...getInputProps()} />

            {images.length > 0 && showPreview ? (
                <div className="w-full">
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 p-2">
                        {images.map((image, index) => (
                            <div key={index} className="relative h-40">
                                <img
                                    src={URL.createObjectURL(image)}
                                    alt={`Uploaded ${index}`}
                                    className="w-full h-full object-cover rounded-md"
                                />
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        removeImage(index);
                                    }}
                                    className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                                >
                                    <CloseIcon fontSize="small" />
                                </button>
                            </div>
                        ))}
                    </div>
                    <div className="flex justify-center mt-4">
                        <Tooltip title="Add More Images" arrow placement="top">
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    open();
                                }}
                                className="bg-primary text-blackPri rounded-full p-2 hover:bg-primary-dark"
                            >
                                <ImageOutlinedIcon />
                            </button>
                        </Tooltip>
                    </div>
                </div>
            ) : (
                <div className="flex flex-col justify-center items-center">
                    <div className="bg-primary text-blackPri px-2 py-1 rounded-sm my-4">
                        <CloudUploadOutlinedIcon />
                    </div>
                    <p className="text-blackPri text-center text-[14px]">
                        Drag & drop images here, or click to select
                    </p>
                    <p className="text-grey400 text-[12px] text-center">
                        Supported: JPG, PNG (Max: {maxSize / 1024 / 1024}MB each)
                    </p>
                    <button
                        type="button"
                        onClick={open}
                        className="bg-primary text-blackPri px-4 py-2 rounded-sm my-4 hover:bg-primary-dark transition-colors"
                    >
                        Select Images
                    </button>
                </div>
            )}
        </div>
    );
};

export default MultipleImage;