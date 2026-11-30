"use client";
import React, { useRef, useState, useEffect } from "react";
import { MdChevronLeft, MdChevronRight } from "react-icons/md";
import Image from "next/image";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useAxios } from "../../apis/index";

const Offers = () => {
  const router = useRouter();
  const [offers, setOffers] = useState([]);
  const { data, loading, error } = useAxios({ url: "api/v1/coupon-code?only_eligible=true" });
  const scrollRef = useRef(null);
  const [copiedId, setCopiedId] = useState(null);
  const handleCopyCode = async (code, offerId) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(offerId);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  useEffect(() => {
    console.log("Offers data:", data);

    setOffers(data?.data.couponCodes);
  }, [data]);

  const scrollLeft = () => {
    scrollRef.current?.scrollBy({ left: -300, behavior: "smooth" });
  };

  const scrollRight = () => {
    scrollRef.current?.scrollBy({ left: 300, behavior: "smooth" });
  };

  if (loading || error || !(offers?.length > 0 )) return <div></div>;
  return (
    <section className="px-4 md:px-14 py-6 overflow-y-hidden">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
          {'Offers'}</h2>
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
        className="flex gap-4 overflow-x-auto overflow-y-hidden scroll-smooth scrollbar-hide"
      >
        {offers &&
          (offers.length > 0 )&&
          offers.map((offer, idx) => (
            <motion.div
              key={idx}
              whileHover={{ scale: 1.02 }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4 }}
              className="min-w-[280px] sm:max-w-[400px] bg-white rounded-lg shadow border border-gray-200 overflow-hidden"
            >
              {/* {
    discount: "10% OFF!",
    condition: "When you spend Rs.XX",
    validity: "Valid for 30 days",
    code: "XXXX",
    image: "/assets/images/gift-box.png",
  }, */}
              <div className="flex p-4 min-h-[150px]">
                <div className="flex-1">
                  <h3 className="text-red-600 font-bold text-lg mb-1">
                    {offer?.heading}
                    {/* GET {offer.amount} {offer.type == "Fixed" ? "₹" : "%"} OFF! */}
                  </h3>
                  <div className="text-sm text-black ">{offer.description?.length>60?offer.description?.slice(0, 60) + "...":offer.description}</div>
                  <p className="text-[12px] text-black">
                    {'Available on orders above: Rs ' + offer.min_order_amount}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    {(() => {
                      const remainingDays = Math.ceil(
                        (new Date(offer.end_date) - new Date()) /
                        (1000 * 60 * 60 * 24)
                      );

                      if (remainingDays > 0) {
                        return `Expires in ${remainingDays} days`;
                      } else if (remainingDays === 0) {
                        return "Expires today";
                      } else {
                        return "Expired";
                      }
                    })()}
                  </p>
                </div>
                <div className="w-24 flex justify-end items-center">
                  <Image
                    src={offer.imageUrl}
                    alt="Offer Icon"
                    width={80}
                    height={80}
                    className="object-contain"
                  />
                </div>
              </div>
              <div className="bg-[#f44336] flex justify-between items-center px-4 py-3">
                <span className="text-white text-sm font-semibold">
                  Code: {offer.code}
                </span>
                <button
                  className="bg-white text-xs font-semibold text-[#f44336] px-3 py-1.5 rounded cursor-pointer hover:bg-gray-50 transition-colors"
                  onClick={() => handleCopyCode(offer.code, offer.id)}
                >
                  {copiedId === offer.id ? "Copied!" : "Copy Code"}
                </button>
              </div>
            </motion.div>
          ))}
      </div>
    </section>
  );
};

export default Offers;
