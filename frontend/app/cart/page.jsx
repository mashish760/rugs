import Breadcrumb from "../../src/components/breadcrumb";
import Cart from "../../src/components/cart";
import Footer from "../../src/components/footer";
import Header from "../../src/components/header";
import React from "react";

export const metadata = {
  title: "Cart - TrueBuy Mart",
  description: "Review the items in your cart before checkout. Secure your favorite products now on TrueBuy Mart.",
};


const CartWrapper = () => {
  const breadcrumbItems = [{ label: "Cart", href: "/cart" }];
  return (
    <>
      <Breadcrumb items={breadcrumbItems} />
      <Cart />
    </>
  );
};

export default CartWrapper;
