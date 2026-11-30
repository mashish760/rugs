"use client";
import { useEffect, useMemo, useState } from "react";
import { FiExternalLink } from "react-icons/fi";
// import Pagination from "../common/Pagination";
import { useAxios } from "../../apis";
import { capitalizeFirstLetter, formatINR } from "../../utilities";
import OrderOptions from "./OrderOptions";
import Not_Found from "../../utilities/Not_Found";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import WriteReview from "../../../app/order-details/WriteReview";
import Reason_Modal from "../../../app/order-details/Reason_Modal";
import Pagination from "../product/Pagination";
import { setloading } from "../../redux_prog/slices/loaderSlice";

const orders = Array(250)
  .fill()
  .map((_, i) => ({
    orderNo: `#00${i + 1}`,
    date: "26/06/2025",
    amount: "Rs. 2,500",
    status: "Completed",
    method: "GPay",
  }));

const MyOrders = () => {
  const router = useRouter();
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  // const [orders, setorders] = useState([]);
  const orders_api = useAxios({ url: "api/v1/order?limit=10&page=" + currentPage });
  const orders = orders_api?.data?.data?.orders || [];
  const totalPages = orders_api?.data?.data?.totalPages || 0;
  const [reason_dialog, setreason_dialog] = useState(false);
  const [return_flag, setreturn_flag] = useState(false);
  const [review_modal, setreview_modal] = useState(false);
  const [order_id, setorder_id] = useState('');
  const [order_details, setorder_details] = useState([]);
  const loading = useSelector(state => state?.loader_data?.loading);
  const [selected_payment, setselected_payment] = useState('');
  // const [totalPages, settotalPages] = useState(0);
  const dispatch = useDispatch();

  useEffect(() => {
    if (!reason_dialog) {
      setreturn_flag(false);
    }
  }, [reason_dialog]);


  // const totalPages = useMemo(
  //   () => Math.ceil(orders.length / perPage),
  //   [perPage]
  // );

  const currentOrders = useMemo(() => {
    const start = (currentPage - 1) * perPage;
    const end = start + perPage;
    return orders?.slice(start, end);
  }, [currentPage, perPage]);

  const handlePerPageChange = (value) => {
    setPerPage(value);
    setCurrentPage(1);
  };
  const handleOnPageChange = (page) => {
    if ((page >= 1) && (page <= totalPages)) {
      orders_api?.refetch();
      setCurrentPage(page);
    }
  };

  // useEffect(() => {
  // console.warn({ wallet_data: wallet_b_api?.data?. });
  // if (orders_api?.data?.status) {
  //   setorders(orders_api?.data?.data?.orders);
  // settotalPages(orders_api?.data?.data?.totalRecords)
  //   }
  // }, [orders_api?.data,currentPage,orders_api?.refetch]);

  const fetch_enq = async () => {
    dispatch(setloading(true));
    await orders_api?.refetch();
    dispatch(setloading(false));
  }

  useEffect(() => {
    fetch_enq();
  }, [currentPage])

  return (
    <section className="bg-[#f9f9f9] rounded-lg p-4">
      <h2 className="text-xl font-bold border-l-4 border-[var(--base-color)] pl-2 mb-4">
        My Orders
      </h2>
      {
        (orders?.length > 0) ?
          <div className="overflow-x-auto bg-white rounded-lg">
            <table className="min-w-full table-auto text-left text-sm">
              <thead className="bg-amber-50 text-gray-700">
                <tr className="border-b border-b-gray-300">
                  <th className="px-4 py-3">Order No.</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Amount</th>
                  {/* <th className="px-4 py-3">Payment Status</th> */}
                  <th className="px-4 py-3">Order Status</th>
                  <th className="px-4 py-3">Payment Method</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {(orders?.length > 0) &&
                  orders?.map((el, index) => {

                    const cancel_arr = ((el?.order_status == "pending") || (el?.order_status == "processing")) ? [
                      {
                        label: 'TRACK ORDER',
                        func: () => {
                          router.replace("/track-order?order_id=" + el?.id);
                        }
                      },
                      {
                        label: 'CANCEL ORDER',
                        func: () => {
                          setreason_dialog(true);
                          setreturn_flag((el?.order_status == "delivered") ? true : false);
                          setorder_id(el?.id);
                          setselected_payment(el?.payment_mode);
                        }
                      }
                    ] : [{
                      label: 'TRACK ORDER',
                      func: () => {
                        router.replace("/track-order?order_id=" + el?.id);
                      }
                    }];

                    const review_arr = (el?.return?.request_status || (el?.order_status == "cancelled")) ?
                      [{
                        label: 'TRACK ORDER',
                        func: () => {
                          router.replace("/track-order?order_id=" + el?.id);
                        }
                      }] :
                      ((el?.order_status == "delivered") && !(el?.return?.request_status)) ?
                        [
                          {
                            label: 'TRACK ORDER',
                            func: () => {
                              router.replace("/track-order?order_id=" + el?.id);
                            }
                          },
                          {
                            label: "RETURN ORDER",
                            func: () => {
                              setreason_dialog(true);
                              setreturn_flag((el?.order_status == "delivered") ? true : false);
                              setorder_id(el?.id);
                              setselected_payment(el?.payment_mode);
                            }
                          },
                          {
                            label: 'WRITE A REVIEW',
                            func: () => {
                              const r_arr = el.reviews?.map((r_el) => {
                                return r_el?.product_ids
                              })?.flat() || [];
                              setreview_modal(true);
                              setorder_id(el.id);
                              setorder_details(el?.order_details
                                //   ?.filter((r_el) => {
                                //   return r_arr?.includes(r_el?.product.id)
                                // })
                              );
                            }
                          }
                        ] :
                        cancel_arr;

                    return (
                      <tr
                        key={index}
                        className="border-b border-b-gray-300 hover:bg-gray-50"
                      >
                        <td className="px-4 py-3 text-gray-600">{el.order_no}</td>
                        <td className="px-4 py-3 text-gray-600">{new Date(el.order_date).toDateString()}</td>
                        <td className="px-4 py-3 text-gray-600">{formatINR(el?.total_amount)}</td>
                        {/* <td className="px-4 py-3 text-gray-600">
                          <span className=" px-3 py-1 rounded-full text-xs font-medium">
                            {capitalizeFirstLetter(el.payment_status)}
                          </span>
                        </td> */}
                        <td className="px-4 py-3 text-gray-600">
                          <span className=" px-3 py-1 rounded-full text-xs font-medium">
                            {capitalizeFirstLetter(el.order_status)}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-gray-500">{capitalizeFirstLetter(el?.payment_mode) + (el.payment_status?.toLowerCase() == "cod" ? '' : " (" + capitalizeFirstLetter(el.payment_status) + ")")}</td>
                        <td className="px-4 py-3">
                          {
                            <OrderOptions
                              options={(el?.order_status == "failed") ? [{
                                label: "VIEW ORDER DETAILS",
                                func: () => {
                                  router?.push('/order-details?id=' + el.id);
                                }
                              }] : [{
                                label: "VIEW ORDER DETAILS",
                                func: () => {
                                  router?.push('/order-details?id=' + el.id);
                                }
                              }, ...review_arr]}
                            />
                          }
                          {/* <FiExternalLink className="text-gray-600 hover:text-black cursor-pointer" /> */}
                        </td>
                      </tr>
                    )
                  })}
              </tbody>
            </table>
          </div>
          :
          <Not_Found heading={'No orders found'} />
      }


      {/* ✅ Use Pagination Component */}
      <Pagination
        c_page={currentPage}
        total_size={totalPages}
        perPage={perPage}
        totalItems={orders.length}
        setc_page={handleOnPageChange}
        onPerPageChange={handlePerPageChange}
      />
      <WriteReview func={() => orders_api.refetch()} modal_open={review_modal} setmodal_open={setreview_modal} order_id={order_id} order_details={order_details} />
      <Reason_Modal func={() => orders_api?.refetch()} modal_open={reason_dialog} setmodal_open={setreason_dialog} return_flag={return_flag} order_id={order_id} selected_payment={selected_payment} />

    </section>
  );
};

export default MyOrders;
