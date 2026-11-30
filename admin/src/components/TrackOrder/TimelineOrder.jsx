import React from "react";
import check_icon from "../../assets/Images/check-mark.png";
import grey_check_icon from "../../assets/Images/check.png";

const Timeline = ({ steps, orderStatus }) => {
    let statusOrder = [
        "Order Placed",
        "Processing",
        "OUT FOR PICKUP",
        "PICKED UP",
        "SHIPPED",
        "IN TRANSIT",
        "OUT FOR DELIVERY",
        "DELIVERED"
    ];
    if(steps?.trackType=="Return")
    {
       statusOrder = [
        "OUT FOR PICKUP",
        "PICKED UP",
        "IN TRANSIT",
        "OUT FOR DELIVERY",
        "DELIVERED"
    ];
    }

    const allActivities = [
        ...(steps?.shipment_track_activities || []),
        ...(orderStatus ? orderStatus : [])
    ];
    const hasCancelled = allActivities.some(a => a['sr-status-label'] === "Cancelled");
    const hasProcessing = allActivities.some(a => a['sr-status-label'] === "Processing");

    let finalStatusOrder;

    if (hasCancelled && !hasProcessing) {
        finalStatusOrder = [
            "Order Placed",
            "Cancelled",
            ...statusOrder.slice(1),
        ];
    } else if (hasCancelled && hasProcessing) {
        finalStatusOrder = [
            "Order Placed",
            "Processing",
            "Cancelled",
            ...statusOrder.slice(1),
        ];
    } else {
        finalStatusOrder = statusOrder;
    }

    const completedStatuses = new Set(allActivities.map(a => a['sr-status-label']));

    const completedSteps = finalStatusOrder.map(status => ({
        status,
        completed: completedStatuses.has(status),
        activity: allActivities.find(a => a['sr-status-label'] === status)
    }));
    return (
        <div className="w-full max-h-[450px] overflow-y-auto remove_scrollbar pl-4">
            {(() => {
                const stepsToRender = [];
                for (const [index, step] of completedSteps.entries()) {
                    if (step.status === 'Cancelled') {
                        stepsToRender.push(
                            <div
                                key={index}
                                className="w-full border-dotted border-0 border-l-[3px] border-l-[#78fe78] py-2 pl-5 relative"
                            >
                                <img
                                    src={step.completed ? grey_check_icon : check_icon}
                                    alt="check"
                                    height={20}
                                    width={20}
                                    className="absolute -left-[12px] top-[18px] bg-white rounded-full"
                                />
                                <h5 className="text-md mb-2 mt-2 font-bold text-red">{step.status}</h5>
                                {step.completed && step.activity && (
                                    <div className="text-sm text-red">
                                        <p className="text-red">{step.activity.date}</p>
                                        <p className="text-red">{step.activity.location}</p>
                                        <p className="text-red">{step.activity.activity}</p>
                                    </div>
                                )}
                            </div>
                        );
                        break; // Exit the loop after rendering the cancelled step
                    }
                    stepsToRender.push(
                        <div
                            key={index}
                            className="w-full border-dotted border-0 border-l-[3px] border-l-[#78fe78] py-2 pl-5 relative"
                        >
                            <img
                                src={step.completed ? grey_check_icon : check_icon}
                                alt="check"
                                height={20}
                                width={20}
                                className="absolute -left-[12px] top-[18px] bg-white rounded-full"
                            />
                            <h5 className="text-md mb-2 mt-2 font-bold">{step.status}</h5>
                            {step.completed && step.activity && (
                                <div className="text-sm">
                                    <p>{step.activity.date}</p>
                                    <p>{step.activity.location}</p>
                                    <p>{step.activity.activity}</p>
                                </div>
                            )}
                        </div>
                    );
                }
                return stepsToRender;
            })()}
        </div>
    );
};

export default Timeline;
