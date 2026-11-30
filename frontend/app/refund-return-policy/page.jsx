import React from 'react'

const Page = () => {

    const data_arr = [
        {
            title: "Return Window",
            text: "All eligible products must be requested for return within 7 days from the date the product was delivered to the customer."
        },
        {
            title: "Eligibility",
            text: "Products are only eligible for return and resolution under the following conditions: Manufacturer Defect or Damage: Replacement or Repair only (subject to the specific product warranty). Product is Different from Description: Replacement (if stock is available) or Full Refund. Note: We do not offer a 'No Questions Asked' return policy. Opened, used, or non-defective items are generally non-returnable."
        },
        {
            title: "Condition of Item",
            text: "The product must be returned in its original condition, including all original accessories, tags, packaging, and user manuals."
        },
        {
            title: "Refund Process",
            text: "If a Full Refund is the agreed-upon resolution:"
        },
        {
            title: "Refund Amount",
            text: "The full amount paid for the product will be refunded. Original shipping charges (if any) are generally non-refundable unless the return is due to a verifiable error on our part."
        },
        {
            title: "Processing Time",
            text: "The refund will be initiated within 5 business days after the returned product has been received and successfully inspected by our quality control team."
        },
        {
            title: "Credit Timeline",
            text: "Once initiated, the refunded amount will be credited back to your original payment method within an additional 5 to 10 working days, depending on your bank's processing time."
        }
    ];


    return (
        <div className='w-full py-[50px] flex flex-col items-center justify-center px-[50px]'>

            <h1 className='text-[var(--base-color)] text-[40px] mb-3'>
                Refund & Return Policy
            </h1>
            <div className='w-full mb-4'>
                This policy governs the process for returning products and receiving a refund or replacement.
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