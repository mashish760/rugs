 
import MotionComp from "../../sharedComponents/MotionComp";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import Modal from "react-modal";
import { useSetter } from "../../hooks/setter";
import { subscriptionListAPI } from "../../constant/url";
import dayjs from 'dayjs';
import calendar from 'dayjs/plugin/calendar';
import relativeTime from 'dayjs/plugin/relativeTime';
import SubscriptionHeader from "../../components/SubscriptionTable/SubscriptionHeader";
import SubscriptionTable from "../../components/SubscriptionTable/SubscriptionTable";
import { saveAs } from 'file-saver';
import Papa from 'papaparse';
dayjs.extend(calendar);
dayjs.extend(relativeTime);
Modal.setAppElement("#root");

const SubscriptionReport = () => {
    const navigate = useNavigate();
    const { callSetter } = useSetter();
    const [rows, setRows] = useState([]);
    const [totalCount, setTotalCount] = useState(0);
    const [flagData, setFlagData] = useState([]);
    useEffect(() => {
        fetchProductList(flagData);
    }, [flagData])
    const fetchProductList = async (params = {}) => {
        try {
            const { page = 1, limit = 10, fromDate = undefined, toDate = undefined } = params;

            const response = await callSetter({
                url: subscriptionListAPI,
                bodyData: {
                    page,
                    limit,
                    fromDate,
                    toDate
                },
            });
            setTotalCount(response?.data?.totalRecords || 0);
            if (response?.status) {
                const subscriptions = response?.data?.subscribes?.map((subscription) => {
                    return {
                        id: subscription?.id,
                        email: subscription?.email || 'N/A',
                        createdAt: subscription?.created_at ? dayjs(subscription?.created_at).format('YYYY-MM-DD') : 'N/A',
                    }
                });
                setRows(subscriptions)
            } else {
                setRows([]);
            }
        } catch (err) {
            console.error("Error fetching product data:", err);
            // setError("Error fetching product data. Please try again later.");
        }
    };
    const handleDownload = async () => {
        try {
            const {limit = limit, fromDate = undefined, toDate = undefined } = flagData;
            const response = await callSetter({
                url: subscriptionListAPI,
                bodyData: {
                    page: 1,
                    limit: 100000,
                    fromDate,
                    toDate
                },
            });
            if (response?.status) {
                const subscriptions = response?.data?.subscribes?.map((subscription) => {
                    return {

                        "email": subscription?.email || 'N/A',
                        "Created At": subscription?.created_at ? dayjs(subscription?.created_at).format('YYYY-MM-DD') : 'N/A',
                    }
                });
                const csv = Papa.unparse(subscriptions);
                const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
                saveAs(blob, "subscription-report.csv");
            }
        } catch (error) {
            console.error("Error exporting products:", error);
        }
    };
    return (
        <div className="w-full py-6 px-6 flex flex-col">
            {/* Header Section */}
            <div className="w-full flex md:flex-row flex-col justify-between md:items-center mb-6 mt-2 gap-2">
                <MotionComp direction={"left"} className="text-textPri font-bold text-[18px]">
                    <div className="flex flex-row justify-end align-middle items-center gap-2">
                        <h1 className="text-textPri font-bold text-[18px]"> Return Report</h1>
                    </div>
                </MotionComp>

                {/* Buttons */}
                <div className="flex flex-row justify-end items-center gap-2">
                    <button className="gray-button" onClick={() => navigate("")}>
                        <p className="text-black" onClick={() => { handleDownload() }}>Export</p>
                    </button>
                </div>
            </div>

            <SubscriptionHeader tableHeader={{ totalCount: totalCount }} flagFun={setFlagData} setFlagFun={flagData} />
            <SubscriptionTable
                totalCount={totalCount}
                setTotalCount={setTotalCount}
                rows={rows}
                flagFun={setFlagData}
                setFlagFun={flagData}
            />
        </div>
    );
};

export default SubscriptionReport;