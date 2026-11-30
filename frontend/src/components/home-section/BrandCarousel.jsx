"use client";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAxios } from "../../apis/index";
import { MdChevronLeft, MdChevronRight, MdArrowForward } from "react-icons/md";

const BrandCarousel = ({ useWhileInView = true, homeapi,head_center,selected_cat }) => {
  const router = useRouter();
  const [brands, setBrands] = useState([]);
  const [scrollPosition, setScrollPosition] = useState(0);
  const { data, loading, error } = useAxios({ url: homeapi || "api/v1/brands?page=1&limit=1000" });

  useEffect(() => {
    setBrands(data?.data.brands);
  }, [data]);

  const scrollContainer = (direction) => {
    const container = document.getElementById("brand-scroll-container");
    if (container) {
      const scrollAmount = 300;
      const newPosition =
        direction === "left"
          ? container.scrollLeft - scrollAmount
          : container.scrollLeft + scrollAmount;
      container.scrollTo({ left: newPosition, behavior: "smooth" });
      setScrollPosition(newPosition);
    }
  };

  if (loading) {
    return (
      <section className="px-4 md:px-16 py-12 bg-gradient-to-br from-gray-50 to-white">
        <div className="max-w-[1600px] mx-auto">
          <div className="h-8 w-48 bg-gray-200 rounded-lg animate-pulse mb-6"></div>
          <div className="flex gap-4 overflow-hidden">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="flex-shrink-0 w-[280px] h-[320px] bg-gray-200 rounded-2xl animate-pulse"
              ></div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (error) return <div></div>;

  return (
    <section className="w-full px-4 md:px-16 py-12 overflow-hidden">
      <div className="w-full mx-auto">
        {/* Header Section */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
              {head_center?'':'Shop by Brands'}
            </h2>

          </div>

          {/* Navigation Buttons - Desktop */}
          {
            (brands?.length > 4) &&
            <div className="hidden md:flex gap-2">
              <button
                onClick={() => scrollContainer("left")}
                className="w-10 h-10 rounded-full bg-white cursor-pointer border-2 border-gray-200 flex items-center justify-center hover:border-gray-300 hover:shadow-md transition-all duration-200 active:scale-95"
                aria-label="Scroll left"
              >
                <MdChevronLeft className="text-xl text-gray-700" />
              </button>
              <button
                onClick={() => scrollContainer("right")}
                className="w-10 h-10 rounded-full bg-white cursor-pointer border-2 border-gray-200 flex items-center justify-center hover:border-gray-300 hover:shadow-md transition-all duration-200 active:scale-95"
                aria-label="Scroll right"
              >
                <MdChevronRight className="text-xl text-gray-700" />
              </button>
            </div>
          }
        </div>

        {/* Carousel Container */}
        <div
          className="relative group"
        >
          <div
            id="brand-scroll-container"
            className="flex overflow-x-auto no-scrollbar gap-4 md:gap-6 pb-4 scroll-smooth"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            {/* {brands &&
              (brands.length > 0) &&
              brands.map((brand, index) => (
                <motion.div
                  key={brand.id || index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={!useWhileInView ? { opacity: 1, y: 0 } : undefined}
                  whileInView={useWhileInView ? { opacity: 1, y: 0 } : undefined}
                  viewport={useWhileInView ? { once: true } : undefined}
                  transition={{
                    duration: 0.4,
                    delay: index * 0.08,
                    ease: "easeOut",
                  }}
                  className="flex-shrink-0 w-[240px] sm:w-[260px] md:w-[280px] group/card"
                >
                  <Link
                    href={`/brands/${brand.id}`}
                    className="block h-full"
                  >
                    <div className="relative h-full bg-white rounded-2xl shadow-lg border-2 border-gray-100 overflow-hidden transition-all duration-300 hover:shadow-2xl hover:border-gray-200 hover:-translate-y-1">
                 
                      <div className="relative h-[200px] bg-gradient-to-br from-gray-100 to-gray-50 overflow-hidden">
                        <Image
                          src={brand?.brandImage?.file}
                          alt={brand.name}
                          width={280}
                          height={200}
                          className="object-cover w-full h-full transition-transform duration-500 group-hover/card:scale-110"
                        />
                   
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent opacity-0 group-hover/card:opacity-100 transition-opacity duration-300"></div>

                      </div>

                      <div className="p-5">
                        <h3 className="text-lg font-bold text-gray-900 mb-3 line-clamp-1">
                          {brand.name}
                        </h3>

                        <div className="flex items-center justify-between">
                          <span className="text-sm font-semibold text-red-600 group-hover/card:text-red-600 transition-colors">
                            Explore Collection
                          </span>
                          <div className="w-9 h-9 rounded-full bg-red-600 flex items-center justify-center group-hover/card:bg-red-700 transition-all duration-300 group-hover/card:scale-110 shadow-md">
                            <MdArrowForward className="text-white text-lg" />
                          </div>
                        </div>
                      </div>

                      <div className="absolute inset-0 -translate-x-full group-hover/card:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none"></div>
                    </div>
                  </Link>
                </motion.div>
              ))} */}
            {brands &&
              brands.length > 0 &&
              brands.map((brand, index) => (
                <motion.div
                  onClick={() => {
                    // setselected_cat(category?.id);
                    router.push("/brands/" + brand.slug)
                  }}
                  key={index}
                  initial={{ opacity: 0 }}
                  animate={!useWhileInView ? { opacity: 1 } : undefined}
                  whileInView={useWhileInView ? { opacity: 1 } : undefined}
                  viewport={useWhileInView ? { once: true } : undefined}
                  whileHover={{ scale: 1.05 }}
                  style={{
                border: (selected_cat == brand?.id) ? '2px solid #ccc' : ''

                  }}
                  transition={{ duration: 0.1, delay: index * 0.05, ease: "easeOut" }}
                  className={`cursor-pointer flex-shrink-0 w-[160px] pb-0 sm:w-[180px] md:w-[200px] relative rounded-lg shadow-sm bg-white hover:shadow-lg transition duration-200 overflow-hidden`}
                >
                  <Image
                    src={brand.brandImage?.file || brand.icon || "/assets/images/logo.png"}
                    alt={brand.name}
                    width={200}
                    height={140}
                    // style={{
                    //   // opacity: (selected_cat == brand?.id) ? 1 : 0.7
                    // }}
                    className="object-contain w-full h-full"
                  />
                  {/* <div className="text-sm font-semibold p-2 text-red-500">
                    {brand.name}
                  </div> */}
                </motion.div>
              ))}
          </div>

          {/* Gradient Fades */}
          {/*
          <div className="hidden md:block absolute left-0 top-0 bottom-0 w-20 bg-gradient-to-r from-gray-50 to-transparent pointer-events-none"></div>
          <div className="hidden md:block absolute right-0 top-0 bottom-0 w-20 bg-gradient-to-l from-white to-transparent pointer-events-none"></div> 
          */}
          
        </div>

        {/* Mobile Scroll Indicator */}
        <div className="md:hidden flex justify-center gap-2 mt-4">
          {brands && brands.length > 0 && (
            <p className="text-xs text-gray-500 flex items-center gap-1">
              <MdChevronLeft className="text-sm" />
              Swipe to explore
              <MdChevronRight className="text-sm" />
            </p>
          )}
        </div>
      </div>
    </section>
  );
};

export default BrandCarousel;