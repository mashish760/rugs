import Header from "../../src/components/header";
import Checkout from "../../src/components/checkout";
import React from "react";
import Breadcrumb from "../../src/components/breadcrumb";
import Footer from "../../src/components/footer";

export const metadata = {
  title: "Checkout - TrueBuy Mart",
  description: "Complete your purchase safely and quickly. Enter shipping, billing, and payment details to place your order on TrueBuy Mart.",
};


const CheckoutWrapper = () => {
  const breadcrumbItems = [{ label: "Checkout", href: "/checkout" }];
  return (
    <>
      <Breadcrumb items={breadcrumbItems} />
      <Checkout />
    </>
  );
};

export default CheckoutWrapper;
