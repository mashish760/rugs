"use client";
import React, { useEffect, useState } from "react";
import ProductCard from "./ProductCard";
import P_Sidebar from "./P_Sidebar";
import Not_Found from "../../utilities/Not_Found";
import Enquiry_Form from "./Enquiry_Form";
import { useSelector } from "react-redux";

const VerticalProductGrid = ({
  products = [],
  handleRemove,
  showRemove,
  customStyle,
  useWhileInView,
  wishlist
}) => {
  // console.warn(products);
  const [is_open, setis_open] = useState(false);
  const [selected_product, setselected_product] = useState({});
  const [enquiry_modal, setenquiry_modal] = useState(false);
  const redux_State = useSelector(state => state?.user_details?.user_detail);
  const b2b_user = (redux_State?.user?.role == "b2b");

  const [cart, setCart] = useState({});

  const handleAddToCart = (index) => {
    setCart((prev) => ({ ...prev, [index]: 1 }));
  };

  const handleIncrease = (index) => {
    setCart((prev) => ({ ...prev, [index]: prev[index] + 1 }));
  };

  const handleDecrease = (index) => {
    const newQty = cart[index] - 1;
    if (newQty <= 0) {
      const updated = { ...cart };
      delete updated[index];
      setCart(updated);
    } else {
      setCart((prev) => ({ ...prev, [index]: newQty }));
    }
  };

  useEffect(() => {
    if (selected_product?.id && !b2b_user) {
      setis_open(true);
    }
  }, [selected_product]);


  return (
    <>
      {/* Product Grid */}
      {((!products) || (products.length == 0) )? (
        <div className="w-full h-[80vh]">
        <Not_Found heading={'No products found'} />
        </div>
      ) : (
        <div
          className={`grid grid-cols-2 xs:grid-cols-2 sm:items-center sm:grid-cols-2 md:grid-cols-2 [@media(min-width:1440px)]:grid-cols-4 ${customStyle} gap-5 sm:gap-6 justify-items-center`}
        >
          {products.map((product, index) => (
            <ProductCard
              key={index}
              index={index}
              custom_class={'w-full'}
              product={{
                ...product,
                wishlist: wishlist || product?.wishlist
              }}
              wishlist={wishlist || false}
              quantity={cart[index] || 0}
              setselected_product={setselected_product}
              onAdd={() => handleAddToCart(index)}
              onIncrease={() => handleIncrease(index)}
              onDecrease={() => handleDecrease(index)}
              onRemove={(el) => {
                handleRemove(el);
              }}
              showRemove={showRemove}
              setenquiry_modal={setenquiry_modal}
              useWhileInView={useWhileInView}
            />
          ))}
          {
            (!b2b_user) &&
            <P_Sidebar is_open={is_open} onClose={() => {
              setselected_product({});
              setis_open(false);
            }} product={selected_product} />
          }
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
        </div>
      )}
    </>
  );
};

export default VerticalProductGrid;
