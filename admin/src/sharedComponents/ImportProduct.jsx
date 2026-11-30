import React, { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import {
    ImageOutlined,
    CloudUploadOutlined,
    InsertLink,
    Close,
    Check
} from "@mui/icons-material";
import {
    Tooltip,
    Checkbox,
    Button,
    IconButton,
    TextField
} from "@mui/material";

const ImportProduct = ({ setFile, file }) => {
    const [showImageSelector, setShowImageSelector] = useState(false);
    const [selectedImages, setSelectedImages] = useState([]);
    const [showUrlInput, setShowUrlInput] = useState(false);
    const [imageUrl, setImageUrl] = useState("");

    // Sample product images
    const productImages = [
        { id: 1, url: "https://assets.ajio.com/medias/sys_master/root/20240716/q251/6696aca91d763220fac86475/-1117Wx1400H-466747617-pink-MODEL6.jpg", name: "Product 1" },
        { id: 2, url: "https://encrypted-tbn3.gstatic.com/shopping?q=tbn:ANd9GcR4oD86TUHcMjOc9XCaVQ_GKAFZGUF8nMHg2P5d9B3TK8uv1OhCBD_uQVDcWNJr0tDEGyb9TbAofIRYLsxcVicsvGycGUX1KLmMmh-9Wx-g", name: "Product 2" },
        { id: 3, url: "https://encrypted-tbn3.gstatic.com/shopping?q=tbn:ANd9GcR3VWGnBuqdpFvjarUAmxq24UXSuxC1uNMPpy-wn4pAyTBkdNmnR7ee-487S-mPrT3zpGF6VskfEU4dlBzPNssOkHK37Ll0utrWZbYLfS4", name: "Product 3" },
        { id: 4, url: "https://encrypted-tbn2.gstatic.com/shopping?q=tbn:ANd9GcQPje2Ce_rv6NDyHbhEDw9cfNms7xC7x7ASe0ly8ESUAroEkMN36-qX0HyXOplEGxVVJAOhsLII_S98FJhNANBa7chrZp6rr7UiZVFyF3E", name: "Product 4" },
        { id: 5, url: "https://encrypted-tbn2.gstatic.com/shopping?q=tbn:ANd9GcQPje2Ce_rv6NDyHbhEDw9cfNms7xC7x7ASe0ly8ESUAroEkMN36-qX0HyXOplEGxVVJAOhsLII_S98FJhNANBa7chrZp6rr7UiZVFyF3E", name: "Product 5" },
        { id: 6, url: "https://assets.ajio.com/medias/sys_master/root/20240716/q251/6696aca91d763220fac86475/-1117Wx1400H-466747617-pink-MODEL6.jpg", name: "Product 1" },
        { id: 7, url: "https://encrypted-tbn3.gstatic.com/shopping?q=tbn:ANd9GcR4oD86TUHcMjOc9XCaVQ_GKAFZGUF8nMHg2P5d9B3TK8uv1OhCBD_uQVDcWNJr0tDEGyb9TbAofIRYLsxcVicsvGycGUX1KLmMmh-9Wx-g", name: "Product 2" },
       
    ];

    const onDrop = useCallback((acceptedFiles) => {
        if (acceptedFiles.length > 0) {
            setFile(URL.createObjectURL(acceptedFiles[0]));
            setShowImageSelector(false);
        }
    }, []);

    const { getRootProps, getInputProps, open } = useDropzone({
        onDrop,
        accept: {
            "image/jpeg": [],
            "image/png": [],
        },
        maxSize: 50 * 1024 * 1024,
        multiple: false,
        noClick: true,
        noKeyboard: true,
    });

    const handleImageSelect = (image) => {
        setSelectedImages(prev =>
            prev.some(img => img.id === image.id)
                ? prev.filter(img => img.id !== image.id)
                : [...prev, image]
        );
    };

    
    const handleAddSelectedImages = () => {
        if (selectedImages.length > 0) {
            setFile(selectedImages[0].url);
            setSelectedImages([]);
            setShowImageSelector(false);
        }
    };

    const handleUrlSubmit = (e) => {
        e.preventDefault();
        if (imageUrl) {
            setFile(imageUrl);
            setImageUrl("");
            setShowUrlInput(false);
        }
    };

    return (
        <div className="relative w-full">
            {file ? (
                <div className="relative">
                    <img
                        src={file}
                        alt="Uploaded"
                        className="w-full h-64 object-cover rounded-lg"
                    />
                    <div className="absolute top-2 right-2 flex gap-2">
                        <Tooltip title="Change Image">
                            <IconButton
                                onClick={() => setShowImageSelector(true)}
                                className="bg-white shadow-md"
                            >
                                <ImageOutlined />
                            </IconButton>
                        </Tooltip>
                    </div>
                </div>
            ) : (
                <div
                    {...getRootProps()}
                    className="border border-dashed rounded-lg p-2 text-center cursor-pointertransition-colors"
                >
                    <input {...getInputProps()} />
                    <CloudUploadOutlined className="text-gray-400 text-4xl mb-2" />
                    <p className="text-gray-500 mb-4">
                        Drag & drop image here, or click to select
                    </p>
                    <div className="flex gap-4 justify-center">
                        <a
                            className="p-0 text-blue-800 cursor-pointer   underline    text-[14px]"
                            onClick={(e) => {
                                e.stopPropagation();
                                open();
                            }}
                        >
                            Select from Computer
                        </a>
                       
                    </div>
                </div>
            )}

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

            {/* Product Image Selector - Always shown when no file is selected */}
            {!file && (
                <div className="mt-6 h-56 overflow-x-hidden overflow-y-scroll">
                   
                        <div className="grid mt-4 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5    gap-4">
                            {productImages.map((image) => (
                                <div
                                    key={image.id}
                                    className={`border rounded-lg overflow-hidden cursor-pointer ${selectedImages.some(img => img.id === image.id)
                                        ? "ring-2 ring-blue-500"
                                        : ""
                                        }`}
                                    onClick={() => handleImageSelect(image)}
                                >
                                    <div className="relative">
                                        <img
                                            src={image.url}
                                            alt={image.name}
                                            className="w-full h-28 object-cover"
                                        />
                                        <Checkbox
                                            checked={selectedImages.some(img => img.id === image.id)}
                                            className="absolute top-0 right-0"
                                            onChange={() => handleImageSelect(image)}
                                        />
                                    </div>
                                    {/* <div className="p-2">
                                        <p className="text-sm font-medium truncate">{image.name}</p>
                                    </div> */}
                                </div>
                            ))}
                        </div>
                   
                    {/* {selectedImages.length > 0 && (
                        <div className="mt-4 flex justify-end">
                            <Button
                                variant="contained"
                                color="primary"
                                onClick={handleAddSelectedImages}
                                startIcon={<Check />}
                            >
                                Add Selected ({selectedImages.length})
                            </Button>
                        </div>
                    )} */}
                </div>
            )}
        </div>
    );
};

export default ImportProduct;