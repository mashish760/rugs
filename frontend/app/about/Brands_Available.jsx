import React from 'react'
import BrandCarousel from '../../src/components/home-section/BrandCarousel'

const Brands_Available = () => {
    return (
        <div className='w-full flex flex-col justify-center items-center py-[50px] px-5'>
            {/* <div className="text-center">
                <h2 className="text-orange-500 font-semibold mb-2 flex items-center justify-center gap-2">
                    <span className="text-orange-500">⚡</span>
                    Brands Available
                </h2>
            </div> */}
            <h2 className="text-2xl md:text-3xl font-bold text-center w-full text-gray-900">
                {'Shop by Brands'}
            </h2>
            <div className='text-center w-full'>

                <BrandCarousel head_center={true} />
                {/* We are a proud authorised distributor and dealer of more than 25 leading electrical brands, ensuring quality & reliability in every purchase. */}
            </div>
        </div>
    )
}

export default Brands_Available