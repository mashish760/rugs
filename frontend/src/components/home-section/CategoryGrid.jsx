"use client";
import React, { useEffect, useRef, useState } from "react";
import { MdChevronLeft, MdChevronRight } from "react-icons/md";
import Image from "next/image";
import { motion } from "framer-motion";
import { useAxios } from "../../apis/index";
import Link from "next/link";
import { useRouter } from "next/navigation";

const CategoryGrid = ({ useWhileInView = true, homeapi, setselected_cat, selected_cat }) => {
  const scrollRef = useRef(null);
  const route = useRouter();

  const scrollLeft = () => {
    scrollRef.current?.scrollBy({ left: -200, behavior: "smooth" });
  };

  const scrollRight = () => {
    scrollRef.current?.scrollBy({ left: 200, behavior: "smooth" });
  };

  const [categories, setcategories] = useState([]);
  const { data, loading, error } = useAxios({ url: homeapi || "api/v1/category?page=1&limit=1000" });

  useEffect(() => {
    setcategories(data?.data?.categories);
  }, [data]);

  if (loading || error) return <div></div>;

  return (
    <section className="px-4 md:px-14 py-6">
      {/* Header with Arrows */}
      <div className="flex items-center justify-between mb-4">
        {/* <h2 className="text-lg md:text-xl font-semibold"> */}
        <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
          Shop by Categories</h2>
        <div className="space-x-2 hidden md:flex">
          <button
            onClick={scrollLeft}
            className="w-10 h-10 rounded-full cursor-pointer bg-white border-2 border-gray-200 flex items-center justify-center hover:border-gray-300 hover:shadow-md transition-all duration-200 active:scale-95"
            aria-label="Scroll left"
          >
            <MdChevronLeft className="text-xl text-gray-700" />
          </button>
          <button
            onClick={scrollRight}
            className="w-10 h-10 rounded-full cursor-pointer bg-white border-2 border-gray-200 flex items-center justify-center hover:border-gray-300 hover:shadow-md transition-all duration-200 active:scale-95"
            aria-label="Scroll right"
          >
            <MdChevronRight className="text-xl text-gray-700" />
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="p-2 flex gap-4 md:gap-6 overflow-y-hidden overflow-x-auto scroll-smooth scrollbar-hide"
      >
        {categories?.length > 0 &&
          categories.map((category, index) => (
            // <Link
            //   key={cat.id || index}
            //   // href={`/category/${cat.slug || cat.id}`}
            // >
            <motion.div
              onClick={() => {
                // setselected_cat(category?.id);
                route.push("/categories/" + category.slug)
              }}
              key={index}
              initial={{ opacity: 0 }}
              animate={!useWhileInView ? { opacity: 1 } : undefined}
              whileInView={useWhileInView ? { opacity: 1 } : undefined}
              viewport={useWhileInView ? { once: true } : undefined}
              whileHover={{ scale: 1.05 }}
              style={{
                border: (selected_cat == category?.id) ? '2px solid #ccc' : ''
              }}
              transition={{ duration: 0.1, delay: index * 0.05, ease: "easeOut" }}
              className={`cursor-pointer flex-shrink-0 w-[160px] p-3 pb-0 sm:w-[180px] md:w-[200px] relative rounded-lg shadow-sm bg-[#F8F8F8] hover:shadow-lg transition duration-200 overflow-hidden`}
            >
              <div className="text-[16px] font-semibold p-2 pb-0">
                {/* {category.icon} */}
                {category.name}
              </div>
              <div className="text-sm font-semibold p-2 pt-0">
                {/* {category.icon} */}
                {category?.productCount ? category?.productCount + ' items' : ''}
              </div>
              <Image
                src={category.icon || "/assets/images/logo.png"}
                alt={category.name}
                width={200}
                height={140}
                style={{
                  // opacity: (selected_cat == category?.id) ? 1 : 0.3
                }}
                className="object-contain my-3 w-full h-[90px] sm:h-[110px] md:h-[130px]"
              />

            </motion.div>
            // <motion.div
            //   key={index}
            //   initial={{ opacity: 0 }}
            //   whileInView={{ opacity: 1 }}
            //   viewport={{ once: true }}
            //   whileHover={{ scale: 1.05 }}
            //   transition={{
            //     duration: 0.1,
            //     delay: index * 0.05,
            //     ease: "easeOut",
            //   }}
            //   className="flex-shrink-0 w-40 bg-white border border-amber-100 rounded shadow p-4 text-center hover:shadow-md transition cursor-pointer"
            // >
            //   <Link
            //     href={`/categories/${cat.id}`}
            //     className="flex-shrink-0 w-40 bg-white border border-amber-100 rounded shadow p-4 text-center hover:shadow-md transition cursor-pointer"
            //   >
            //     <p className="text-sm font-medium truncate text-left">
            //       {cat.name}
            //     </p>

            //     <div className="h-36 flex items-center justify-center">
            //       <Image
            //         src={cat.icon}
            //         alt={cat.name}
            //         width={100}
            //         height={100}
            //         className="object-contain"
            //       />
            //     </div>
            //   </Link>

            // </motion.div>
            // </Link>
          ))}
      </div>
    </section>
  );
};

export default CategoryGrid;
