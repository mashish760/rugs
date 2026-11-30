"use client";
import { motion } from "framer-motion";
import { useAxios } from '../../src/apis';
import React, { useEffect, useState } from 'react'
import Image from "next/image";
import { useRouter } from "next/navigation";

const Brand_Slider = ({ useWhileInView = true, selected_cat, setselected_cat }) => {
    const [brands, setBrands] = useState([]);
    const { data, loading, error } = useAxios({ url: "api/v1/brands?page=1&limit=1000" });
    const router = useRouter();

    useEffect(() => {
        setBrands(data?.data.brands);
    }, [data]);

    return (<>
        {(brands &&
            brands.length > 0) ?
            <section className="w-full px-4 md:px-14 py-6 flex justify-center">
                <div className="flex overflow-x-auto no-scrollbar gap-4 sm:gap-6 md:gap-8 p-2 sm:p-4 items-stretch w-full">
                    {/* <div className="flex  px-4 pt-8 bg-gradient-to-br from-gray-50 to-gray-100/50 lg:px-16 max-w-[1600px] mx-auto"> */}

                    {
                        brands.map((el, index) => (
                            <motion.div
                                onClick={() => {
                                    router.push("/brands/" + el?.slug);
                                    setselected_cat(el?.slug);
                                }}
                                key={index}
                                initial={{ opacity: 0 }}
                                animate={!useWhileInView ? { opacity: 1 } : undefined}
                                whileInView={useWhileInView ? { opacity: 1 } : undefined}
                                viewport={useWhileInView ? { once: true } : undefined}
                                whileHover={{ scale: 1.05 }}
                                style={{
                                    border: (selected_cat == el?.id) ? '2px solid #ccc' : ''

                                }}
                                transition={{ duration: 0.1, delay: index * 0.05, ease: "easeOut" }}
                  className={`cursor-pointer flex-shrink-0 w-[160px] pb-0 sm:w-[180px] md:w-[200px] relative rounded-lg shadow-sm bg-white hover:shadow-lg transition duration-200 overflow-hidden`}
                                // className={`cursor-pointer flex-shrink-0 w-[160px] sm:w-[180px] md:w-[200px] relative rounded-lg shadow-sm bg-white hover:shadow-lg transition duration-200 overflow-hidden`}
                            >
                                <Image
                                    src={el?.brandImage?.file}
                                    alt={el?.name}
                                    width={1500}
                                    height={1400}
                                    style={{
                                        // opacity: (selected_cat == el?.id) ? 1 : 0.7
                                    }}
                                    className="w-full h-full object-contain"
                                />
                                {/* <div className="text-sm font-semibold text-red-500 mt-2">
                                    {el?.name}
                                </div> */}
                            </motion.div>
                        ))
                    }
                </div>
            </section>
            :
            <></>
        }
    </>
    )
}

export default Brand_Slider