"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import ProductCard from "../product/ProductCard";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAxios } from "../../apis/index";
import HorizontalProductCarousel from "../product/HorizontalProductCarousel";
import { deviceID } from "../../redux_prog/slices/userSlice";
import { useSelector } from "react-redux";

export default function SpecialOfferPage() {
  const [countdown, setCountdown] = useState({
    hours: 4,
    minutes: 4,
    seconds: 38
  });

  const [cart, setCart] = useState({});
  const [products, setProducts] = useState([]);
  const redux_state = useSelector(state => state?.user_details?.user_detail);
  const { data, loading, error } = useAxios({ url: "api/v1/top-selling-products" + (redux_state?.token ? '' : ('?platform_id=' + deviceID)) });

  useEffect(() => {
    setProducts(data?.data);
  }, [data]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        const total = prev.hours * 3600 + prev.minutes * 60 + prev.seconds - 1;
        const h = Math.floor(total / 3600);
        const m = Math.floor((total % 3600) / 60);
        const s = total % 60;
        return total <= 0
          ? { hours: 0, minutes: 0, seconds: 0 }
          : { hours: h, minutes: m, seconds: s };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const format = (n) => n.toString().padStart(2, "0");

  // Cart actions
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

  if (loading || error) return <div></div>;

  const SpecialOffer = () => (
    <motion.div
      initial={{ opacity: 1, y: 0 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-6 bg-gray-50 rounded-xl shadow-md text-center max-w-md w-full"
    >
      <h2 className="text-xl font-semibold mb-4">Special Offer</h2>
      <Link href="/products/special-offer" prefetch={false}>
        <Image
          width={112}
          height={112}
          src="/assets/images/electronics/1.png"
          alt="Wire"
          className="w-28 h-28 mx-auto mb-2 cursor-pointer"
        />
        <h3 className="font-bold mt-2">Finolex FRLS Wire</h3>
        <p className="text-sm text-gray-500">Rs.XXXX</p>
        <div className="flex justify-center mt-1 space-x-1 text-yellow-500 text-sm">
          {"★★★★☆"}
        </div>

        <div className="relative w-full mt-4">
          <div className="bg-red-500 h-2 rounded-full w-4/5 mx-auto"></div>
          <div className="text-[10px] flex justify-between mt-1 px-2">
            <span>Sold: X items</span>
            <span>Hurry up offer ends in</span>
          </div>
        </div>
      </Link>

      <div className="flex justify-center gap-2 mt-4 text-sm">
        {[
          format(countdown.hours),
          format(countdown.minutes),
          format(countdown.seconds),
        ].map((val, i) => (
          <div
            key={i}
            className="border rounded-md px-3 py-1 bg-white shadow text-black"
          >
            {val}
          </div>
        ))}
      </div>
    </motion.div>
  );

  return (
    <>
      {products && (products.length > 0) && (
        <HorizontalProductCarousel title="Top Selling Items" products={products} />
      )}
      {/* {products && products.length > 0 && (
        <section className="bg-white p-8 py-14">
          <h1 className="text-xl font-bold mb-6">Top Selling Items</h1>

          <div className="w-full flex flex-col md:flex-row gap-6">
        
            <div className="w-full flex justify-between gap-2">
              {products.slice(0, 4).map((product, index) => (
                  <ProductCard
                    key={index}
                    index={index}
                    product={product}
                    quantity={cart[index] || 0}
                    onAdd={() => handleAddToCart(index)}
                    onIncrease={() => handleIncrease(index)}
                    onDecrease={() => handleDecrease(index)}
                    className="w-full max-w-xs"
                  />
              ))}
            </div>
          </div>
        </section>
      )} */}
    </>
  );
}
