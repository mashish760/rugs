import { Edit } from "@mui/icons-material";

const ProductOrganization = () => {
  return (
    <div className="bg-primary rounded-sm py-5 px-5 flex flex-col gap-4">
      <div className="flex flex-row justify-between items-center">
        <h6 className="text-blackPri ">Product Organization</h6>
        <button
          className="other-buttons  cursor-pointer"
          onClick={(e) => {
            e.stopPropagation();
          }}
        >
          <Edit sx={{ fontSize: "20px" }} />
        </button>
      </div>
      <div className="flex flex-col gap-1">
        <p className="text-blackPri text-[14px] ">Snowboard length</p>
        <p className=" text-grey400 text-[14px] ">
          {"http://18pixels-apps.myshopify.com>products>gift-card"}
        </p>
      </div>
      <button className="text-[#3178FD] text-[20px] w-fit" type="button">
        Gift Card
      </button>{" "}
      <div className="flex flex-col gap-1">
        <p className=" text-grey400 text-[14px] ">
          This is a gift card for the store
        </p>
        <p className=" text-grey400 text-[14px] ">₹10.00 INR</p>
      </div>
    </div>
  );
};
export default ProductOrganization;
