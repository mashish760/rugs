import MotionComp from "../../sharedComponents/MotionComp";
import PanoramaFishEyeIcon from '@mui/icons-material/PanoramaFishEye';
import Brightness1Icon from '@mui/icons-material/Brightness1';

const SubmenuComp = (props) => {
  const { selectedMenu, handleSubmenuChange, val, drawerShrink } = props;
  return (
    <div className={`w-full ${drawerShrink ? "bg-base" : ""}`}>
      {drawerShrink ? (
        <div className="w-full bg-primary px-5 py-2 ">
          <MotionComp
            direction={"left"}
            className="text-grey600 font-bold text-[14px]"
          >
            {val?.menu}
          </MotionComp>
        </div>
      ) : null}

      {val?.submenu?.length > 0 && (
        <div
          className={`flex flex-col gap-2   ${
            drawerShrink ? "pt-3 pb-5 px-4" : ""
          }`}
        >
          {val?.submenu?.map((i) => {
            const isSelected =
              val?.id === selectedMenu?.menuId &&
              selectedMenu?.submenuId === i?.id;
            return (
              <div
                key={i?.id}
                className={`${
                  drawerShrink ? "pl-0" : "pl-4"
                }  flex flex-row  items-center cursor-pointer  ${
                  isSelected ? "text-textPri" : "text-grey600"
                } text-[14px] gap-2 w-full`}
                onClick={(e) => {
                  e.stopPropagation();
                  handleSubmenuChange({
                    menuId: val?.id,
                    submenuId: i?.id,
                    link: i?.link,
                  });
                }}
              >
              {isSelected ? (
  <Brightness1Icon
    className="text-black"
    sx={{
      fontSize: 10,
      width: 7,
      height: 10,
      
    }}
  />
) : (
  <PanoramaFishEyeIcon
    className="text-grey600"
    sx={{
      fontSize: 10,
      width: 7,
      height: 10,
     
    }}
  />
)}

                <p>{i?.submenuLabel}</p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default SubmenuComp;
