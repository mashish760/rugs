"use client";
import React, { useRef, useState } from "react";
import { MdChevronLeft, MdChevronRight } from "react-icons/md";
import ProductCard from "../product/ProductCard";
import Enquiry_Form from "./Enquiry_Form";

const HorizontalProductCarousel = ({
  title = "Products",
  products = [],
  useWhileInView,
}) => {
  const [cart, setCart] = useState({});
  const scrollRef = useRef(null);
  const [is_open, setis_open] = useState(false);
  const [selected_product, setselected_product] = useState({});
  const [enquiry_modal, setenquiry_modal] = useState(false);

  const handleAddToCart = (index) => {
    setCart((prev) => ({ ...prev, [index]: 1 }));
  };

  const handleIncrease = (index) => {
    setCart((prev) => ({ ...prev, [index]: prev[index] + 1 }));
  };

  const handleDecrease = (index) => {
    setCart((prev) => {
      const newQty = prev[index] - 1;
      if (newQty <= 0) {
        const updated = { ...prev };
        delete updated[index];
        return updated;
      }
      return { ...prev, [index]: newQty };
    });
  };

  const scrollLeft = () => {
    scrollRef.current?.scrollBy({ left: -300, behavior: "smooth" });
  };

  const scrollRight = () => {
    scrollRef.current?.scrollBy({ left: 300, behavior: "smooth" });
  };

  return (
    <section className="px-4 md:px-14 py-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
                  {title}</h2>
                <div className="space-x-2 hidden md:flex">
                  <button
                    onClick={scrollLeft}
                    className="w-10 h-10 cursor-pointer rounded-full bg-white border-2 border-gray-200 flex items-center justify-center hover:border-gray-300 hover:shadow-md transition-all duration-200 active:scale-95"
                    aria-label="Scroll left"
                  >
                    <MdChevronLeft className="text-xl text-gray-700" />
                  </button>
                  <button
                    onClick={scrollRight}
                    className="w-10 h-10 cursor-pointer rounded-full bg-white border-2 border-gray-200 flex items-center justify-center hover:border-gray-300 hover:shadow-md transition-all duration-200 active:scale-95"
                    aria-label="Scroll right"
                  >
                    <MdChevronRight className="text-xl text-gray-700" />
                  </button>
                </div>
      </div>

      <div
        ref={scrollRef}
        className="p-2 flex gap-4 overflow-x-auto overflow-y-hidden scroll-smooth scrollbar-hide"
      >
        {products.map((product, index) => (
          <ProductCard
            key={index}
            index={index}
            
            product={product}
            quantity={cart[index] || 0}
            onAdd={() => handleAddToCart(index)}
            onIncrease={() => handleIncrease(index)}
            setselected_product={setselected_product}
            onDecrease={() => handleDecrease(index)}
            setenquiry_modal={setenquiry_modal}
            useWhileInView={useWhileInView}
          />
        ))}
      </div>
      {
        selected_product?.id &&
        <Enquiry_Form
          product_id={selected_product?.id}
          enquiry_modal={enquiry_modal}
          onClose={() => {
            setselected_product({});
            setenquiry_modal(false);
          }}
          product_name={selected_product?.title}
          product_image={selected_product?.thumbnail_url || selected_product?.image || selected_product?.media[0]?.file}
        />
      }
    </section>
  );
};

export default HorizontalProductCarousel;
