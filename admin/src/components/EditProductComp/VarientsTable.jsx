const VarientsTable = () => {
  const orders = [
    {
      price: `${"\u20B9"}1000`,
    },
    {
      price: `${"\u20B9"}1000`,
    },
    {
      price: `${"\u20B9"}1000`,
    },
  ];
  return (
    <div className="container mx-auto p-4 overflow-x-auto scrollbar-none">
      <table className="w-full ">
        <thead>
          <tr className="bg-base">
            <th className=" p-3 text-left font-bold text-grey400 text-[14px]">
              <input
                type="checkbox"
                id="isChargeTax"
                className="w-4 h-4 border-gray-300 rounded focus:ring-2 focus:ring-gray-500"
              />
            </th>
            <th className=" p-3 text-left font-bold text-grey400 text-[14px]">
              Varient
            </th>
            <th className=" p-3 text-left font-bold text-grey400 text-[14px]">
              Price
            </th>
            <th className=" p-3 text-left font-bold text-grey400 text-[14px]">
              Available
            </th>
          </tr>
        </thead>
        <tbody className="">
          {orders?.map((order, index) => (
            <tr key={index} className="">
              <td className="border-b-[1px] border-base p-3 text-[14px] font-normal">
                <input
                  type="checkbox"
                  id="isChargeTax"
                  className="w-4 h-4 border-gray-300 rounded focus:ring-2 focus:ring-gray-500"
                />
              </td>
              <td className="border-b-[1px] border-base p-3 text-[14px] font-normal">
                <div className="flex flex-row items-center gap-2">
                  <img
                    className="w-[40px] h-[40px] object-contain"
                    src={
                      "https://s3-alpha-sig.figma.com/img/10db/331b/23b1b2839ff7efba9a51fd1dfb07e8b7?Expires=1740960000&Key-Pair-Id=APKAQ4GOSFWCW27IBOMQ&Signature=hCN8hkI3q4hAZNr7FyghhxmDNkMMEsWmqhizGLPIqNxPZxkRGzD1b9CrJonsy6yoGysEGJyfTdXYcRiy5Jvw4rUqlHcnA9wj4kUrnS3TXItK6i7-tVxDfFdbccYcziJU-jr8VQ0OKmkSWfft6Ixc6B8eSLjoTYjtaUVyjJiOUxthyy4CtI6NEMS8M2aYt3RiNt1R3FHSaNlBaLXvRGzZ-SnWfvpgEabSIXDc-~XpTTEajsVN128bQ-7tX7bZ6j2Vm1rlScs8pEaD8uD8-Y~YpkaZiO9Jj9NkOhjWqEs9ANj3FHDeHOzB4bvjcGWcv3N6BBkmlgKg9DIQgd1Qp9hlJw__"
                    }
                    alt="product"
                  />
                  {order?.price}
                </div>
              </td>
              <td className="border-b-[1px] border-base p-3 text-[14px] font-normal">
                <div className="border-grey300 border-[1px]   rounded-[4px] text-center px-6 py-1 w-fit font-bold">
                  {`${"\u20B9"}25000`}
                </div>
              </td>
              <td className="border-b-[1px] border-base p-3 text-[14px] font-normal">
                <div className="bg-grey300 px-6 py-1 w-fit ">
                  {" "}
                  <p className="text-blackPri text-[14px] text-center">
                    Browse
                  </p>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
export default VarientsTable;
