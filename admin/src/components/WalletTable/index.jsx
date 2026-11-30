 
import React, { useCallback, useState, useEffect, useMemo, useRef } from "react";
import { useTheme } from "../../provider/ThemeProvider";
import LoadingButton from "../../sharedComponents/LoadingButton";
import { debounce } from "lodash";
import SearchIcon from "@mui/icons-material/Search";
import { Pagination, PaginationItem } from "@mui/material";
import { walletTransactionsListAPI } from "../../constant/url";
import { useSetter } from "../../hooks/setter";

const WalletTable = ({ walletsData = [] ,fetchWalletListFun}) => {
  const { theme } = useTheme();
  const { callSetter } = useSetter();
  
  // State management
  const [searchTerm, setSearchTerm] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTab, setSelectedTab] = useState("All");
  const [loading, setLoading] = useState(false);
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(0);
  const [expandedRow, setExpandedRow] = useState(null);
  const [childPage, setChildPage] = useState({});
  const [walletTranceData, setWalletTranceData] = useState([]);
  
  const lastCallParams = useRef({
    walletId: null,
    search: "",
    tab: "All"
  });
  useEffect(() => {
    if (fetchWalletListFun) {
      fetchWalletListFun({search:searchQuery});
    }
  }, [searchQuery]);

  function formatISODate(isoString) {
    const date = new Date(isoString);
    const pad = num => num.toString().padStart(2, '0');
    
    return `${date.getFullYear()}-${pad(date.getMonth()+1)}-${pad(date.getDate())} ` +
           `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
  }

  // Debounced search
  const debouncedSearch = useMemo(() => 
    debounce((query) => {
      setPage(0);
      setSearchQuery(query);
    }, 500),
  []);

  useEffect(() => {
    return () => debouncedSearch.cancel();
  }, [debouncedSearch]);

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    debouncedSearch(e.target.value);
  };

  // Row click handler
  const handleRowClick = useCallback((rowId) => {
    setExpandedRow(prev => prev === rowId ? null : rowId);
    setChildPage(prev => ({
      ...prev,
      [rowId]: prev[rowId] || { page: 0, pageSize: 5 }
    }));
  }, []);

  // Fetch wallet transactions
  
  const fetchWalletList = useCallback(async (walletId) => {
    if (!walletId) return;
    
    const currentParams = {
      walletId,
      search: searchQuery,
      tab: selectedTab
    };

    if (JSON.stringify(currentParams) === JSON.stringify(lastCallParams.current)) {
      return;
    }

    lastCallParams.current = currentParams;

    try {
      setLoading(true);
      const response = await callSetter({
        url: `${walletTransactionsListAPI}/${walletId}`,
        bodyData: {
          page: 1,
          limit: 10,
          search: searchQuery,
          flag: selectedTab === "All" ? "" : selectedTab.toLowerCase(),
          status: ""
        },
      });

      setWalletTranceData(response?.status 
        ? response.data?.transactions.map(wallet => ({
            id: wallet?.id || '',
            txnId: `TXDB-${wallet?.id || ''}`,
            amount: wallet?.amount || 'N/A',
            balance: wallet?.balance || '0.00',
            type: wallet?.type || 'N/A',
            date: wallet?.created_at ? formatISODate(wallet.created_at) : 'N/A'
          }))
        : []
      );
    } catch (err) {
      console.error("Error fetching wallet transactions:", err);
      setWalletTranceData([]);
    } finally {
      setLoading(false);
    }
  }, [callSetter, searchQuery, selectedTab]);

  useEffect(() => {
    if (expandedRow) {
      fetchWalletList(expandedRow);
    }
  }, [expandedRow, fetchWalletList]);

  const paginatedRows = useMemo(() => {
    return walletsData.slice(page * pageSize, (page + 1) * pageSize);
  }, [walletsData, page, pageSize]);

  const handleChildPageChange = useCallback((rowId, newPage, newPageSize) => {
    setChildPage(prev => ({
      ...prev,
      [rowId]: {
        page: newPage,
        pageSize: newPageSize ?? prev[rowId]?.pageSize ?? 5
      }
    }));
  }, []);

  return (
    <div className="bg-primary rounded-xl p-4 w-full">
      {/* Search and Filter Section */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-4 gap-4">
        <div className="w-full md:w-auto"></div>
        <div className="w-full md:w-1/3">
          <div className="relative">
            <button
              type="button"
              disabled
              className="absolute inset-y-0 left-3 flex items-center text-gray-500"
            >
              <SearchIcon sx={{ fontSize: "18px" }} />
            </button>
            <input
              type="search"
              id="search"
              maxLength={50}
              value={searchTerm}
              onChange={handleSearchChange}
              placeholder="Try Searching"
              className="w-full text-grey600 pl-10 pr-4 py-2 border-grey200 border rounded-lg placeholder-gray-500 focus:outline-none focus:ring-0 focus:ring-lightBlue"
            />
          </div>
        </div>
      </div>

      {/* Wallet Table */}
      <div className="space-y-3 w-full">
        {/* Table Header */}
        <div className="bg-gray-100 rounded-t-lg overflow-hidden w-full">
          <div className="grid grid-cols-6 gap-4 p-4 font-semibold text-blackPri">
            <div className="text-[14px] min-w-[150px]">User Name</div>
            <div className="text-[14px] min-w-[200px]">Deposits</div>
            <div className="text-[14px] min-w-[270px]">Refunds</div>
            <div className="text-[14px] min-w-[200px]">Withdrawals</div>
            <div className="text-[14px] min-w-[200px]">Deductions</div>
            <div className="text-[14px] min-w-[200px]">Balance</div>
          </div>
        </div>

        {/* Table Body */}
        {paginatedRows.map((row) => (
          <div key={row.id} className="bg-white rounded-lg overflow-hidden border w-full">
            {/* Main Row */}
            <div 
              className="grid grid-cols-6 gap-4 p-4 cursor-pointer hover:bg-gray-50"
              onClick={() => handleRowClick(row.id)}
            >
              <div className="text-blackPri text-[14px] w-[100px] overflow-hidden whitespace-nowrap text-ellipsis min-w-[40px]">{row.userName}</div>
              <div className="text-blackPri text-[14px] min-w-[200px]">{row.deposits}</div>
              <div className="text-blackPri text-[14px] min-w-[270px]">{row.refunds}</div>
              <div className="text-blackPri text-[14px] min-w-[200px]">{row.withdrawals}</div>
              <div className="text-blackPri text-[14px] min-w-[200px]">{row.deductions}</div>
              <div className="text-blackPri text-[14px] min-w-[200px]">{row.balance}</div>
            </div>

            {/* Expanded Transaction Details */}
            {expandedRow === row.id && (
              <div className="bg-gray-50 border-t p-4">
                <p className="text-sm font-semibold mb-2">Transaction Details</p>
                
                {loading ? (
                  <div className="flex justify-center items-center h-32">
                    <LoadingButton type="hash" size={30} />
                  </div>
                ) : walletTranceData.length > 0 ? (
                  <>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm text-left border">
                        <thead>
                          <tr className="bg-gray-100 border-b">
                            <th className="py-2 px-4">Txn ID</th>
                            <th className="py-2 px-4">Type</th>
                            <th className="py-2 px-4">Amount</th>
                            <th className="py-2 px-4">Balance</th>
                            <th className="py-2 px-4">Date</th>
                          </tr>
                        </thead>
                        <tbody>
                          {walletTranceData
                            .slice(
                              (childPage[row.id]?.page || 0) * (childPage[row.id]?.pageSize || 5),
                              ((childPage[row.id]?.page || 0) + 1) * (childPage[row.id]?.pageSize || 5)
                            )
                            .map((txn) => (
                              <tr key={txn.id} className="border-b">
                                <td className="py-2 px-4">{txn.txnId}</td>
                                <td className="py-2 px-4">{txn.type}</td>
                                <td className="py-2 px-4">{txn.amount}</td>
                                <td className="py-2 px-4">{txn.balance}</td>
                                <td className="py-2 px-4">{txn.date}</td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>

                    {walletTranceData.length > 5 && (
                      <div className="flex justify-center mt-4">
                        <Pagination
                          count={Math.ceil(walletTranceData.length / (childPage[row.id]?.pageSize || 5))}
                          page={(childPage[row.id]?.page || 0) + 1}
                          onChange={(event, newPage) => handleChildPageChange(row.id, newPage - 1)}
                          shape="rounded"
                          color="primary"
                          showFirstButton
                          showLastButton
                          renderItem={(item) => (
                            <PaginationItem
                              {...item}
                              sx={{
                                "&.Mui-selected": {
                                  backgroundColor: "#3b82f6",
                                  color: "white",
                                  "&:hover": {
                                    backgroundColor: "#2563eb",
                                  },
                                },
                              }}
                            />
                          )}
                        />
                      </div>
                    )}
                  </>
                ) : (
                  <div className="text-center py-4 text-gray-500">
                    No transaction data available
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Main Pagination */}
      {walletsData.length > pageSize && (
        <div className="flex justify-center mt-4">
          <Pagination
            count={Math.ceil(walletsData.length / pageSize)}
            page={page + 1}
            onChange={(event, newPage) => setPage(newPage - 1)}
            shape="rounded"
            color="primary"
            showFirstButton
            showLastButton
            renderItem={(item) => (
              <PaginationItem
                {...item}
                sx={{
                  "&.Mui-selected": {
                    backgroundColor: "#3b82f6",
                    color: "white",
                    "&:hover": {
                      backgroundColor: "#2563eb",
                    },
                  },
                }}
              />
            )}
          />
        </div>
      )}

      {/* Global Loading Overlay */}
      {loading && (
        <div className="fixed inset-0 bg-black bg-opacity-10 flex justify-center items-center z-50">
          <LoadingButton type="hash" size={30} />
        </div>
      )}
    </div>
  );
};

export default WalletTable;