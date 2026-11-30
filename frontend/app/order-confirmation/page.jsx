import OrderConfirmation from "../../src/components/confirmation/OrderConfirmation";
import Footer from "../../src/components/footer";
import Header from "../../src/components/header";
import React from "react";

export const metadata = {
  title: "Order Confirmation - TrueBuy Mart",
  description: "Thank you for your purchase! Your order has been placed successfully. Track your order and view details on TrueBuy Mart.",
};


const OrderConfirmationWrapper = () => {
  return (
    <>
      <OrderConfirmation />
    </>
  );
};

export default OrderConfirmationWrapper;
