import Image from 'next/image'
import React from 'react'
import { MdSearch } from 'react-icons/md'
import not_found_icon from "../../public/assets/images/no-results.png"

const Not_Found = ({ heading, sub_heading }) => {
    return (
        <div className="w-full bg-white rounded-2xl shadow-lg shadow-gray-200/50 border border-gray-200 p-12 text-center">
            <div className="max-w-md mx-auto">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Image
                        src={not_found_icon}
                        width={1000}
                        height={1000}
                        className='w-20 h-20'
                        alt=""
                    />
                </div>
                {
                    heading ?
                        <h3 className="text-xl font-bold text-gray-900 mb-2">
                            {heading}
                        </h3>
                        :
                        ''
                }
                {
                    sub_heading ?
                        <p className="text-gray-600 text-sm">
                            {sub_heading}
                        </p>
                        :
                        ''
                }
            </div>
        </div>
    )
}

export default Not_Found