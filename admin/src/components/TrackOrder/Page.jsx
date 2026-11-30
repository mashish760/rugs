import React from 'react';
import Timeline from './TimelineOrder';

const TrackOrder = ({ trackOrder, orderStatus }) => {
    return (

        <div className='w-full bg-[#EFECE7]'>
            <div className='w-full'>
                <div className='w-[100%] p-4'>
                    {trackOrder?.shipment_track?.[0]?.courier_name &&
                        <div>
                            <p>Delivered by:</p>
                            <b>{trackOrder?.shipment_track?.[0]?.courier_name || "N/A"}</b>
                        </div>}
                    <div
                        style={{
                            boxShadow: 'rgba(0, 0, 0, 0.24) 0px 3px 8px'
                        }}
                        className='w-full rounded bg-white p-3 mt-3'
                    >
                        <div className='border-b pb-2'>
                            <span className='text-lg font-bold'>Order {trackOrder?.trackType == "Return" && trackOrder?.trackType} Tracking</span>
                            &nbsp;
                            <span className='text-xs'>
                                Current Status:
                                <span className='text-sm font-bold text-[brown]'>
                                    {trackOrder?.shipment_track?.[0]?.current_status || trackOrder}
                                </span>
                            </span>
                        </div>
                        <div className='w-full pt-2'>
                            <Timeline steps={trackOrder} orderStatus={orderStatus} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TrackOrder;