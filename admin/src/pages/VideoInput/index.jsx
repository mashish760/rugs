import React, { useRef, useState } from "react";
import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
import { Tooltip } from "@mui/material";
import VideoLibraryOutlinedIcon from "@mui/icons-material/VideoLibraryOutlined";

export default function VideoInput({ width = "100%", height = "300px" }) {
  const inputRef = useRef(null);
  const [source, setSource] = useState(null);

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setSource(url);
    }
  };

  const handleChoose = (event) => {
    event.stopPropagation(); // Prevent triggering dropzone
    inputRef.current.click();
  };

  return (
    <div className="relative bg-base flex justify-center items-center w-full flex-col py-4 border border-gray-300 rounded-md cursor-pointer">
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        onChange={handleFileChange}
        accept=".mp4, .mov"
      />

      {source ? (
        <div className="relative w-full">
          <video
            className="rounded-md"
            width={width}
            height={height}
            controls
            src={source}
          />
          <div className="absolute top-5 right-5">
            <Tooltip title="Change Video" arrow placement="top">
              <button
                onClick={handleChoose}
                className="bg-primary text-blackPri rounded-full p-1"
              >
                <VideoLibraryOutlinedIcon />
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
            Choose a video file or drag & drop it here.
          </p>
          <p className="text-grey400 text-[12px] text-center">
            Accepted formats: MP4, MOV (Max: 50MB).
          </p>
          <button
            type="button"
            onClick={handleChoose}
            className="bg-primary text-blackPri px-4 py-2 rounded-sm my-4"
          >
            Browse Video
          </button>
        </div>
      )}
    </div>
  );
}
