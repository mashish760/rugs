import React from 'react'

const Page = () => {

    const data_arr = [
        {
            title: "Data Collection",
            text: "Details what kind of information is collected (e.g., name, address, payment information, purchase history, device/usage data, cookies)."
        },
        {
            title: "Data Usage",
            text: "Explains the purposes for which your data is used (e.g., processing orders, personalizing the shopping experience, improving services, marketing, fraud prevention)."
        },
        {
            title: "Data Sharing",
            text: "Specifies the circumstances under which your information may be shared with third parties, such as delivery and payment partners."
        },
        {
            title: "Security",
            text: "Outlines the security measures Truebuy Mart takes to protect your information (e.g., encryption)."
        },
        {
            title: "Your Choices",
            text: "Provides information on how you can access, update, or delete your information and manage your communication preferences."
        }
    ];


    return (
              <div className='w-full py-[50px] flex flex-col items-center justify-center px-[50px]'>

            <h1 className='text-[var(--base-color)] text-[40px] mb-3'>
                Privacy Policy
            </h1>
            <div className='w-full mb-4'>
                This policy explains how Truebuymart.com collects, uses, shares, and protects your personal information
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