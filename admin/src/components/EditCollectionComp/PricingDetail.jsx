const PricingDetail = () => {
  return (
    <div>
      <div className="bg-primary rounded-sm pt-5 px-5 flex flex-col gap-4">
        <h6 className="text-blackPri ">Pricing</h6>
        <div className="overflow-x-auto scrollbar-none">
          {Array(6)
            .fill("")
            .map((_, index) => {
              return (
                <div
                  className=" grid grid-cols-12 gap-2  border-b-[1px] py-3"
                  key={index}
                >
                  <div className="flex flex-col col-span-1  justify-center">
                    <p className=" text-blackPri text-[14px] ">{index + 1}.</p>
                  </div>
                  <div className="flex flex-col col-span-2  justify-center">
                    <img
                      className="w-[40px] h-[40px] object-contain"
                      src={
                        "https://s3-alpha-sig.figma.com/img/10db/331b/23b1b2839ff7efba9a51fd1dfb07e8b7?Expires=1740960000&Key-Pair-Id=APKAQ4GOSFWCW27IBOMQ&Signature=hCN8hkI3q4hAZNr7FyghhxmDNkMMEsWmqhizGLPIqNxPZxkRGzD1b9CrJonsy6yoGysEGJyfTdXYcRiy5Jvw4rUqlHcnA9wj4kUrnS3TXItK6i7-tVxDfFdbccYcziJU-jr8VQ0OKmkSWfft6Ixc6B8eSLjoTYjtaUVyjJiOUxthyy4CtI6NEMS8M2aYt3RiNt1R3FHSaNlBaLXvRGzZ-SnWfvpgEabSIXDc-~XpTTEajsVN128bQ-7tX7bZ6j2Vm1rlScs8pEaD8uD8-Y~YpkaZiO9Jj9NkOhjWqEs9ANj3FHDeHOzB4bvjcGWcv3N6BBkmlgKg9DIQgd1Qp9hlJw__"
                      }
                      alt="product"
                    />
                  </div>
                  <div className="flex flex-col col-span-6  justify-center">
                    {" "}
                    <p className=" text-grey600 text-[14px] ">
                      The Collection Snowboard: Liquid
                    </p>
                  </div>
                  <div className="flex flex-col col-span-3  justify-center">
                    <button
                      className="other-buttons w-fit flex items-center bg-green px-8 py-[4px] rounded-full hover:bg-grey600 cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();
                      }}
                    >
                      <p className="text-base">Active</p>
                    </button>
                  </div>
                </div>
              );
            })}
        </div>
      </div>
      <div className="bg-[#EBEBEB] py-6 px-5 flex justify-between flex-row items-center  rounded-b-[8px] shadow-md">
        <p className="text-[14px]">Archived products</p>
        <button className="text-[#3178FD]  w-fit text-[14px]" type="button">
          Show archived products
        </button>
      </div>
    </div>
  );
};
export default PricingDetail;
