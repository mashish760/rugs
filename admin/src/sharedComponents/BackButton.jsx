import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import MotionHover from "./MotionHover";
import { useNavigate } from "react-router-dom";

const BackButton = () => {
  const navigate = useNavigate();
  return (
    <MotionHover className="cursor-pointer ">
      <button
        onClick={(e) => {
          e.stopPropagation();
          navigate(-1);
        }}
        className="other-buttons h-[30px] w-[40px] flex justify-center items-center bg-[#e1e1e1] hover:shadow-md rounded-full p-3 shadow-sm"
      >
        <ArrowBackIcon sx={{ fontSize: "25px" , color:"#676767" }}   />
      </button>
    </MotionHover>
  );
};
export default BackButton;
