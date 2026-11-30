import React from 'react'

const Page = () => {

    const data_arr = [
        {
            title: "Account Rules",
            text: "Covers rules regarding account creation, password security, and who can use the service."
        },
        {
            title: "Permitted Use",
            text: "Outlines what you can and cannot do on the platform (e.g., prohibition of illegal, offensive, or infringing content/activity)."
        },
        {
            title: "Content Rights",
            text: "Defines the rights to the content on the website (text, images, software) and the rights you grant to Truebuy Mart for any content you submit."
        }
    ];


    return (
                <div className='w-full py-[50px] flex flex-col items-center justify-center px-[50px]'>

            <h1 className='text-[var(--base-color)] text-[40px] mb-3'>
                Terms & Conditions
            </h1>
            <div className='w-full mb-4'>
                These are the rules and guidelines that govern your use of the Truebuymart.com website and services.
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