import React from 'react'

const Page = () => {

    const data_arr = [
        {
            title: "Shipping Options",
            text: "Details the various delivery methods available (Standard, Expedited, etc.) and associated costs."
        },
        {
            title: "Delivery Timelines",
            text: "Provides estimated delivery times, which can vary based on the item, location, and chosen shipping speed."
        },
        {
            title: "Tracking",
            text: "Explains how customers can track their orders."
        }
    ];


    return (
        <div className='w-full py-[50px] flex flex-col items-center justify-center px-[50px]'>
            <h1 className='text-[var(--base-color)] text-[40px] mb-3'>
                Shipping Policy
            </h1>
            <div className='w-full mb-4 text-center'>
                The shipping policy covers how products are delivered to you.
            </div>
            {
                data_arr?.map((el, ind) => {
                    return (
                        <div key={ind} className='w-full mb-4'>
                            <div className='text-[18px] font-semibold mb-2'>{el?.title}</div>
                            <div className='text-[14px]'>{el?.text || ''}</div>
                            {
                                (el?.text_arr?.length > 0) &&
                                <ul style={{ listStyleType: "circle" }} className='pl-[30px] text-[14px]' >
                                    {
                                        el?.text_arr?.map((lis, indi) => {
                                            return (
                                                <li key={indi}>{lis}</li>
                                            )
                                        })
                                    }
                                </ul>
                            }
                        </div>
                    )
                })
            }
        </div>
    )
}

export default Page