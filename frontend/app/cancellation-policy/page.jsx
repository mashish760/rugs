import React from 'react'

const Page = () => {

    const data_arr = [
        {
            title: "Customer Cancellation",
            text: <ul>
                <li>• Orders can only be cancelled by the customer before the product is dispatched (i.e., before the shipping tracking number is generated).</li>
                <li>• Once the item has been dispatched, the order cannot be cancelled. The customer may then refuse delivery or follow the process outlined in the Return & Refund Policy (Section 4.2).</li>
            </ul>
        },
        {
            title: "Truebuy Mart Cancellation",
            text: <div>
                <div>Truebuy Mart reserves the right to cancel an order due to reasons including, but not limited to:</div>
                <ul>
                    <li>•	Product unavailability (out of stock).</li>
                    <li>•	Suspicion of fraudulent transactions.</li>
                    <li>•	Violation of the Terms of Use.</li>
                </ul>
            </div>
        },
        {
            title: "Refund for Cancellation",
            text: <div>
                <div>In case of a successful cancellation (either by the customer before dispatch or by Truebuy Mart):</div>
                <ul>
                    <li>•	A full refund will be processed promptly.</li>
                    <li>•	<b>Processing Time:</b> The refund will be initiated within 3 business days from the time of cancellation confirmation.</li>
                    <li>•	<b>Credit Timeline:</b> Once initiated, the refunded amount will be credited back to your original payment method within 5 to 10 working days, depending on your bank's processing time.</li>
                </ul>
            </div>
        }
    ];


    return (
        <div className='w-full py-[50px] flex flex-col items-center justify-center px-[50px]'>

            <h1 className='text-[var(--base-color)] text-[40px] mb-3'>
                Cancellation Policy
            </h1>
            <div className='w-full mb-4 '>
                The cancellation policy describes the rules for cancelling an order.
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

export default Page;