 
import MotionComp from "../../sharedComponents/MotionComp";
import { useNavigate } from "react-router-dom";
import { useState, useRef } from "react";
import ContentFiles from "../../sharedComponents/ContentFiles";
import ContentTable from "../../components/Content-files/ContentTable";

const ContentFilesPage = () => {
  const navigate = useNavigate();
  const [totalCount, setTotalCount] = useState(0);
  const fileInputRef = useRef(null);

  const handleUploadClick = (e) => {
    e.stopPropagation();
    fileInputRef.current.click();
  };

  return (
    <div className="w-full py-6 px-6 flex flex-col">
      <div className="w-full flex md:flex-row flex-col justify-between md:items-center mb-6 mt-2 gap-2">
        <MotionComp
          direction={"left"}
          className="text-textPri font-bold text-[18px]"
        >
          {/* <ContentFiles /> */}
        </MotionComp>
        <div className="flex flex-row justify-end items-center gap-2">
          <button
            className="gray-button"
            onClick={handleUploadClick}
          >
            <p className="text-black">Upload Files</p>
          </button>
          <input
            type="file"
            ref={fileInputRef}
            style={{ display: "none" }}
          />
        </div>
      </div>
      <ContentTable totalCount={totalCount} setTotalCount={setTotalCount} />
    </div>
  );
};
export default ContentFilesPage;