import Image from "next/image";
import React from "react";
import check_icon from "../../public/assets/images/check.png";
import cross_icon from "../../public/assets/images/remove.png";
import grey_check_icon from "../../public/assets/images/check-mark.png";

export default function Timeline({ order_status, tracking_details, return_flag }) {

    const return_status_arr = return_flag ? [
        "RETURN - OUT FOR PICKUP",
        "RETURN - PICKED UP",
        "RETURN - IN TRANSIT",
        // "RETURN - OUT FOR DELIVERY",
        "RETURN - DELIVERED"
    ] : [];


    const statusOrder = ((order_status?.length == 1) && (order_status[0]['sr-status-label']=='Failed'))?['Failed']:(order_status?.length == 3) ? [
        "Order Placed",
        "Processing",
        "Cancelled",
        "OUT FOR PICKUP",
        "PICKED UP",
        "SHIPPED",
        "IN TRANSIT",
        // "REACHED AT DESTINATION HUB",
        "OUT FOR DELIVERY",
        "DELIVERED"
    ] : ["Order Placed",
        "Processing",
        "OUT FOR PICKUP",
        "PICKED UP",
        "SHIPPED",
        "IN TRANSIT",
        // "REACHED AT DESTINATION HUB",
        "OUT FOR DELIVERY",
        "DELIVERED"];

    const allActivities = [
        ...(tracking_details?.shipment_track_activities || []),
        ...(order_status ? order_status : [])
    ];

    const completedStatuses = new Set(allActivities.map(a => a['sr-status-label']));

    const completedSteps = [...statusOrder, ...return_status_arr].map(status => ({
        status,
        completed: completedStatuses.has(status),
        activity: allActivities.find(a => a['sr-status-label'] == status)
    }))?.slice(0, (order_status?.length == 3) ? 3 : [...statusOrder, ...return_status_arr]?.length);

    console.warn({ completedSteps, allActivities,completedStatuses });

    return (
        <div className="w-full max-h-[56.5vh] overflow-y-auto remove_scrollbar pl-4">
            {
                (completedSteps?.length > 0) &&
                completedSteps?.map((el, index) => {
                    const item = allActivities?.filter((li) => { return li['sr-status-label'] == el.status })[0];
                    return (
                        <div key={index}
                            style={{
                                borderLeft: `3px solid ${(el?.completed && ((el.status == 'Cancelled') || (el.status == 'Failed'))) ? `red` : `#00ba00`}`
                            }}
                            className={`w-full border border-0 p-2 pl-5 relative`}>
                            <Image
                                src={(el?.completed && ((el.status == 'Cancelled') || (el.status == 'Failed'))) ? cross_icon : el?.completed ? check_icon : grey_check_icon}
                                alt="check"
                                height={20}
                                width={20}
                                style={{
                                    position: "absolute",
                                    left: '-12px',
                                    top: "11px",
                                    backgroundColor: "#fff",
                                    borderRadius: "50%"
                                }}
                            />
                            <b className="text-sm">{el.status}</b>
                            {
                                el?.completed &&
                                <div className="text-xs">
                                    <p>Date: {item?.date?.slice(0, 10)}</p>
                                    {/* <p>Date: {Date(item?.date || '').toLocaleString()?.slice(0, 16)}</p> */}
                                    {item?.location && <p>Location: {item?.location}</p>}
                                    {/* <p>Remark: Online Shipment Booked</p> */}
                                </div>
                            }
                        </div>
                    )
                })
            }

        </div>
    );
}
