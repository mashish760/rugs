import React, { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import ImageOutlinedIcon from "@mui/icons-material/ImageOutlined";
import { Tooltip } from "@mui/material";
import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
import Papa from "papaparse";

const ImportOrder = ({bulkData}) => {
  const [fileName, setFileName] = useState("");
  const [jsonData, setJsonData] = useState([]); // Restored this for local storage if needed

  const handleCSVParse = useCallback((file) => {
  Papa.parse(file, {
    header: true,
    skipEmptyLines: true,
    complete: (results) => {
      // Trim whitespace from all string values in the data
      const trimmedData = results.data.map(row => {
        const trimmedRow = {};
        for (const key in row) {
          if (typeof row[key] === 'string') {
            trimmedRow[key] = row[key].trim();
          } else {
            trimmedRow[key] = row[key];
          }
        }
        return trimmedRow;
      });
      
      setJsonData(trimmedData);
      if (typeof bulkData === 'function') {
        bulkData(trimmedData);
      }
    },
    error: (err) => {
      console.error("CSV Parsing Error:", err);
    },
  });
}, [bulkData]);

  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles.length > 0) {
      const selectedFile = acceptedFiles[0];
      // if (setFile) setFile(selectedFile);
      setFileName(selectedFile.name);
      handleCSVParse(selectedFile);
    }
  }, [handleCSVParse]);

  const { getRootProps, getInputProps, open } = useDropzone({
    onDrop,
    accept: {
      "text/csv": [".csv"],
    },
    maxSize: 50 * 1024 * 1024, // 50 MB
    multiple: false,
    noClick: true,
    noKeyboard: true,
  });

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = '/sample.csv'; // path from public folder
    link.download = 'sample.csv'; // name when downloaded
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div
      {...getRootProps()}
      className="relative bg-base flex justify-center items-center w-full flex-col py-4"
    >
      <input {...getInputProps()} />

        <div className="flex flex-col justify-center items-center">
          <div className="bg-primary text-blackPri px-2 py-1 rounded-sm my-4">
            <CloudUploadOutlinedIcon />
          </div>
          <p className="text-grey400 text-sm text-center">CSV Only.</p>
          <button
            type="button"
            onClick={open}
            className="black-button px-2 py-1 mt-2"
          >
            Browse File
          </button>
          {fileName && <p className="text-sm mt-1">{fileName}</p>}
          <button
            type="button"
            onClick={handleDownload}
            className="text-sm text-blue-400 underline mt-2"
          >
            Download Sample File
          </button>
        </div>
    </div>
  );
};

export default ImportOrder;

