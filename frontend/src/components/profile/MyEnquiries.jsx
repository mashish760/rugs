"use client";
import { useEffect, useMemo, useState } from "react";
import { FiExternalLink } from "react-icons/fi";
// import Pagination from "../common/Pagination";
import { useAxios } from "../../apis";
import { formatINR } from "../../utilities";
import OrderOptions from "./OrderOptions";
import { FaEye } from "react-icons/fa6";
import Enquiry_table from "./Enquiry_table";
import Pagination from "../product/Pagination";
import Not_Found from "../../utilities/Not_Found";
import { setloading } from "../../redux_prog/slices/loaderSlice";
import { useDispatch } from "react-redux";

const orders = Array(250)
    .fill()
    .map((_, i) => ({
        orderNo: `#00${i + 1}`,
        date: "26/06/2025",
        amount: "Rs. 2,500",
        status: "Completed",
        method: "GPay",
    }));

const MyEnquiries = () => {
    const [currentPage, setCurrentPage] = useState(1);
    const [perPage, setPerPage] = useState(10);
    // const [orders, setorders] = useState([]);
    const dispatch = useDispatch();
    const orders_api = useAxios({ url: "api/v1/enquiry?page_size=10&page=" + currentPage });
    const orders = orders_api?.data?.data?.enquiries || [];
    const totalPages = orders_api?.data?.data?.totalPages || 0;
    const [enquiry_data, setenquiry_data] = useState({});
    const [isOpen, setisOpen] = useState(false);

    // const totalPages = useMemo(
    //     () => Math.ceil(orders.length / perPage),
    //     [perPage]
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
        if (page >= 1 && page <= totalPages) setCurrentPage(page);
    };

    // useEffect(() => {
    // console.warn({ wallet_data: wallet_b_api?.data?. });
    // if (orders_api?.data?.status) {
    // setorders(orders_api?.data?.data);
    //     }
    // }, [orders_api?.data]);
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
                My Enquiries
            </h2>

            <div className="overflow-x-auto bg-white rounded-lg">
                {(orders?.length > 0) ?
                    <table className="min-w-full table-auto text-left text-sm">
                        <thead className="bg-amber-50 text-gray-700">
                            <tr className="border-b border-b-gray-300">
                                <th className="px-4 py-3">Enquiry No.</th>
                                <th className="px-4 py-3">Date</th>
                                <th className="px-4 py-3"></th>
                            </tr>
                        </thead>
                        <tbody>
                            {
                                orders?.map((el, index) => {
                                    return (
                                        <tr
                                            key={index}
                                            className="border-b border-b-gray-300 hover:bg-gray-50"
                                        >
                                            <td className="px-4 py-3 text-gray-600">{index + 1}</td>
                                            <td className="px-4 py-3 text-gray-600">{new Date(el.created_at).toDateString()}</td>
                                            <td className="px-4 py-3">
                                                <FaEye onClick={() => {
                                                    setenquiry_data({
                                                        data: el?.enquiry_details,
                                                        number: el?.id
                                                    });
                                                    setisOpen(true);
                                                }} className="cursor-pointer" />
                                            </td>
                                        </tr>
                                    )
                                })
                            }
                        </tbody>
                    </table>
                    :
                    <Not_Found heading={'No enquiries found'} />
                }
            </div>


            {/* ✅ Use Pagination Component */}
            {
                (totalPages > 1) ?
                    <Pagination
                        c_page={currentPage}
                        total_size={totalPages}
                        perPage={perPage}
                        totalItems={orders.length}
                        setc_page={handleOnPageChange}
                        onPerPageChange={handlePerPageChange}
                    />
                    :
                    <></>
            }


            <Enquiry_table
                isOpen={isOpen}
                setisOpen={setisOpen}
                data={enquiry_data?.data}
                enquiry_no={enquiry_data?.number}
            />
        </section>
    );
};

export default MyEnquiries;
