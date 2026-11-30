import CardImg from "../../assets/Images/loginSalesCard.png";
import CardImg2 from "../../assets/Images/loginCard2.png";
import MotionComp from "../../sharedComponents/MotionComp";

const MiddleCard = () => {
  return (
    <div>
      <MotionComp direction={"right"} type="div">
        <div className="bg-white shadow-lg rounded-lg flex flex-row justify-between items-center max-w-md pl-5 py-3">
          <div className="w-1/2">
            <h6 className="text-blackPri text-[22px] font-bold leading-tight">
              Unlock data-
            </h6>
            <h6 className="text-blackPri text-[22px] font-bold leading-tight">
              driven decisions
            </h6>
            <p className="text-blackSec text-[12px] my-4">
              Access real-time analytics and power your growth, stay ahead with
              smart analytics—sign in and start exploring!
            </p>
            <div className="flex w-full justify-center mt-3">
              <button className="rounded-full bg-black text-[14px] hover:bg-gray-700 text-white text-center px-4 py-2">
                Learn more
              </button>
            </div>
          </div>
          <div className="w-1/2">
            <img
              src={CardImg}
              alt="card img"
              className="w-full h-full object-contain"
            />
          </div>
        </div>
      </MotionComp>
      <MotionComp direction={"top"} type="div">
        <div className="max-w-md flex flex-row justify-between">
          <div className="w-1/2" />
          <div
            className="w-1/2 "
            style={{
              marginTop: -50,
              marginRight: -13,
            }}
          >
            <img
              src={CardImg2}
              alt="card img2"
              className="w-full h-full object-contain"
            />
          </div>
        </div>
      </MotionComp>
    </div>
  );
};
export default MiddleCard;
