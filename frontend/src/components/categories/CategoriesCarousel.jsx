"use client";
import { motion } from "framer-motion";
import Image from "next/image";
import { useAxios } from "../../../src/apis/index";
import { useRouter } from "next/navigation";

const CategoryCarousel = ({ useWhileInView = true, cat_data, setselected_cat, selected_cat }) => {
  const router = useRouter();

  return (
    <section className="px-4 md:px-14 py-6 flex justify-center">
      <div className="flex overflow-x-auto no-scrollbar gap-4 sm:gap-6 md:gap-8 p-2 sm:p-4 items-stretch w-full">
        {
          (cat_data?.data?.categories?.length > 0) &&
          cat_data?.data?.categories?.map((category, index) => (
            <motion.div
              onClick={() => {
                router.push("/categories/" + category?.slug)
                // setselected_cat(category?.id);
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
              <div className="text-sm font-semibold p-2">
                {/* {category.icon || category?.file} */}
                {category.name}
              </div>
              <Image
                src={category.icon || category?.file || "/assets/images/logo.png"}
                alt={category.name}
                width={200}
                height={140}
                style={{
                  // opacity: (selected_cat == category?.id) ? 1 : 0.7
                }}
                className="object-contain my-3 w-full h-[90px] sm:h-[110px] md:h-[130px]"
              />

            </motion.div>
          ))}
      </div>
    </section>
  );
};

export default CategoryCarousel;
