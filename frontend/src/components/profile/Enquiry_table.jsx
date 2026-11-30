"use client";
import { useEffect, useMemo, useState } from "react";
import { FiExternalLink } from "react-icons/fi";
import Pagination from "../common/Pagination";
import { useAxios } from "../../apis";
import { formatINR } from "../../utilities";
import OrderOptions from "./OrderOptions";
import { FaEye } from "react-icons/fa6";
import DialogBox from "../../../src/utilities/DialogBox";

const orders = Array(250)
    .fill()
    .map((_, i) => ({
        orderNo: `#00${i + 1}`,
        date: "26/06/2025",
        amount: "Rs. 2,500",
        status: "Completed",
        method: "GPay",
    }));

const Enquiry_table = ({ data, isOpen, setisOpen, enquiry_no }) => {

    return (
        <DialogBox
            zIndex={3003}
            open={isOpen}
            fullScreen
            handleClose={() => setisOpen(false)}
            label={`Enquiry Number - ${enquiry_no}`}
        >
            <section className="bg-[#f9f9f9] rounded-lg p-4 w-full">
                <div className="overflow-x-auto bg-white rounded-lg">
                    <table className="min-w-full table-auto text-left text-sm">
                        <thead className="bg-amber-50 text-gray-700">
                            <tr className="border-b border-b-gray-300">
                                <th className="px-4 py-3">Product</th>
                                <th className="px-4 py-3">Quantity</th>
                                <th className="px-4 py-3">Description</th>
                            </tr>
                        </thead>
                        <tbody>
                            {(data?.length > 0) &&
                                data?.map((el, index) => {
                                    return (
                                        <tr
                                            key={index}
                                            className="border-b border-b-gray-300 hover:bg-gray-50"
                                        >
                                            <td className="px-4 py-3 text-gray-600">
                                                <div className="flex items-center gap-3">
                                                    <img src={el?.Product.thumbnail_image}
                                                        className="w-[80px] h-[80px] object-contain h-auto"
                                                     
                                                    />
                                                    {el?.Product?.title}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-gray-600">{el?.quantity}</td>
                                            <td className="px-4 py-3">
                                                {el?.description}
                                            </td>
                                        </tr>
                                    )
                                })}
                        </tbody>
                    </table>
                </div>
            </section>
        </DialogBox>
    );
};

export default Enquiry_table;
