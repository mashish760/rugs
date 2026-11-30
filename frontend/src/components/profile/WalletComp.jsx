"use client";

import React, { useState, useMemo, useEffect } from "react";
import Pagination from "../common/Pagination";
import {
  FaRupeeSign,
  FaShoppingBag,
  FaWallet
} from "react-icons/fa";
import { useAxios, usePostAxios } from "../../apis";
const refunds = Array(250)
  .fill()
  .map((_, i) => ({
    orderNo: `#00${i + 1}`,
    status: "Resolved",
    reason:
      "Forem ipsum dolor sit amet, consectetur adipiscing elit. Nunc vulputate libero et velit interdum, ac aliquet odio mattis.",
    date: "25/06/25",
  }));

const WalletComp = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const wallet_b_api = useAxios({ url: "api/v1/wallet-balance" });
  const wallet_trans_api = useAxios({ url: "api/v1/wallet-transactions" });
  const [wallet_data, setwallet_data] = useState({});
  const [wallet_transactions, setwallet_transactions] = useState({ transactions: [] });

  const totalPages = Math.ceil(wallet_transactions?.transactions?.length / perPage);


  const handlePerPageChange = (value) => {
    setPerPage(value);
    setCurrentPage(1);
  };

  const handleOnPageChange = (page) => {
    if (page >= 1 && page <= totalPages) setCurrentPage(page);
  };


  useEffect(() => {
    // console.warn({ wallet_data: wallet_b_api?.data?. });
    if (wallet_b_api?.data?.status) {
      setwallet_data(wallet_b_api?.data?.data);
    }
    if (wallet_trans_api?.data?.status) {
      setwallet_transactions(wallet_trans_api?.data?.data);
    }

  }, [wallet_b_api.data, wallet_trans_api?.data]);


  return (
    <section className=" rounded-lg">
      {/* Title */}
      <h2 className="text-xl font-bold border-l-4 border-[var(--base-color)] pl-2 mb-4">
        Wallet/Loyalty Point
      </h2>

      {/* Tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-2  gap-4">
        <div className="bg-white p-4 rounded shadow flex items-center gap-4">
          <FaWallet className="text-[var(--base-color)] text-2xl" />
          <div>
            <p className="text-xs text-gray-500">Current Balance</p>
            <p className="font-bold text-lg">{parseFloat(wallet_data?.balance)?.toFixed(2)} INR</p>
          </div>
        </div>
        <div className="bg-white p-4 rounded shadow flex items-center gap-4">
          <FaRupeeSign className="text-[var(--base-color)] text-2xl" />
          <div>
            <p className="text-xs text-gray-500">Amount Used</p>
            <p className="font-bold text-lg">{parseFloat(wallet_transactions?.usedAmount)?.toFixed(2)} INR</p>
          </div>
        </div>
        {/* <div className="bg-white p-4 rounded shadow flex items-center gap-4">
          <FaShoppingBag className="text-[var(--base-color)] text-2xl" />
          <div>
            <p className="text-xs text-gray-500">Total Orders</p>
            <p className="font-bold text-lg">0</p>
          </div>
        </div> */}
      </div>

      {/* Table */}
      {
        (wallet_transactions?.transactions?.length > 0) &&
        <div className="overflow-x-auto bg-white rounded-lg mt-2">
          <table className="min-w-full table-auto text-left text-sm">
            <thead className="bg-amber-50 text-gray-700">
              <tr className="border-b border-b-gray-300">
                <th className="px-4 py-3">TXN NO.</th>
                <th className="px-4 py-3">TYPE</th>
                <th className="px-4 py-3">AMOUNT</th>
                <th className="px-4 py-3">DATE</th>
              </tr>
            </thead>
            <tbody>
              {
                wallet_transactions?.transactions?.slice(
                  (currentPage > 1 ? (perPage * (currentPage - 1)) : 0),
                  ((currentPage > 1 ? (perPage * (currentPage - 1)) : 0) + perPage)
                )?.map((item, index) => (
                  <tr
                    key={index}
                    className="border-b border-b-gray-300 hover:bg-gray-50"
                  >
                    <td className="px-4 py-3  text-gray-600"> {"TXN_" + item.id}</td>
                    <td className="px-4 py-3  text-gray-600">
                      <span className="bg-green-100 text-green-600 px-3 py-1 rounded-full text-xs font-medium">
                        {item.type}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{item.amount}</td>
                    <td className="px-4 py-3  text-gray-600">{item.date}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      }

      {/* Pagination Component */}
      {/* {JSON.stringify({currentPage,totalPages,perPage})} */}

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        perPage={perPage}
        totalItems={wallet_transactions?.transactions?.length}
        onPageChange={handleOnPageChange}
        onPerPageChange={handlePerPageChange}
      />
    </section>
  );
};

export default WalletComp;
