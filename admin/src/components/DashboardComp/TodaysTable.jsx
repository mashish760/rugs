import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const TodaysTable = ({ productList = [], returnedOrders = [] }) => {
  const [selectedTab, setSelectedTab] = useState("OP");
  const [orders, setOrders] = useState([]);
  const navigate = useNavigate();


  useEffect(() => {
    if (selectedTab === "OP") {
      setOrders(productList);
    } else {
      setOrders(returnedOrders);
    }
  }, [selectedTab, productList, returnedOrders]);
  function capitalizeFirstWord(str) {
    if (!str) return '';
    return str[0].toUpperCase() + str.slice(1);
  }
  return (
    <div
      className={`bg-primary rounded-[4px] px-5 py-5 w-full my-5 flex flex-col gap-4`}
      style={{
        boxShadow: `0 0 8px rgba(128, 128, 128, 0.3)`,
      }}
    >
      <div className="flex flex-row md:w-[40%] w-full">
        {[
          { key: "OP", label: "Today's Order Placed" },
          { key: "OR", label: "Today's Returned Orders" },
        ]?.map((i) => (
          <div
            key={i?.key}
            className={`${selectedTab === i?.key ? "border-b-blackPri border-b-[1px]" : ""
              } flex justify-center items-center py-2 cursor-pointer w-1/2`}
            onClick={() => setSelectedTab(i?.key)}
          >
            <p
              className={`font-lato font-bold text-[14px] ${selectedTab === i?.key ? "text-blackPri" : "text-grey400"
                } text-center`}
            >
              {i?.label}
            </p>
          </div>
        ))}
      </div>
      <div className="container mx-auto p-4 overflow-x-auto scrollbar-none">
        {orders.length === 0 ? (
          <div className="w-full text-center py-8 text-grey400">
            No data found
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="bg-base">
                <th className="p-3 text-left font-bold text-grey400 text-[14px]">
                  Order ID
                </th>
                <th className="p-3 text-left font-bold text-grey400 text-[14px]">
                  Customer Name
                </th>
                <th className="p-3 text-left font-bold text-grey400 text-[14px]">
                  Price
                </th>
                <th className="p-3 text-left font-bold text-grey400 text-[14px]">
                  Status
                </th>
                {/* <th className="p-3 text-left font-bold text-grey400 text-[14px]">
                  Created At
                </th> */}
              </tr>
            </thead>
            <tbody>
              {orders.map((order, index, params) => (
                <tr key={index}>
                  <td className="border-b-[1px] border-base p-3 text-[14px] font-normal">
                    <a
                      href={`/view-order/${order?.id}`}
                      className="text-blackPri text-[12px] hover:underline cursor-pointer"
                      onClick={(e) => {
                        // console.warn(order)
                        // e.preventDefault();
                        // navigate(`/view-order/${params?.row?.id}`);
                      }}
                    >
                      {order?.orderNo}
                    </a>
                  </td>

                  <td className="border-b-[1px] border-base p-3 text-[14px] font-normal">
                    <div className="flex flex-row items-center gap-2">
                      {order.customer}
                    </div>
                  </td>
                  <td className="border-b-[1px] border-base p-3 text-[14px] font-normal">
                    {order.price}
                  </td>
                  <td className="border-b-[1px] border-base p-3 text-[14px] font-normal flex items-center">
                    <div
                      className={`${order.status === 'processing'
                        ? 'bg-[#007bff]'
                        : order.status === 'pending'
                          ? 'bg-[#ffc107]'
                          : order.status === 'cancelled'
                            ? 'bg-[#dc3545]'
                            : 'bg-[#dc3545]'
                        } border-[1px] border-grey400 px-2 py-1 rounded-md text-white`}
                    >
                      {capitalizeFirstWord(order.status)}          </div>

                  </td>
                  {/* <td className="border-b-[1px] border-base p-3 text-[14px] font-normal">
                    {order.created_at}
                  </td> */}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
{/* <div
          className={`${params.value == 'processing' ? 'bg-[#007bff]' :
              params.value == 'pending' ? 'bg-[#ffc107]' :params.value == 'cancelled'?'bg-[#dc3545]':'#28a745'
                
            } px-2 py-1 rounded text-center`}></div> */}

export default TodaysTable;