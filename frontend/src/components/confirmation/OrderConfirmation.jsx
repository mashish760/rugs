"use client";
import { useEffect } from "react";
import Order_Details_Comp from "../../../app/order-details/Order_Details_Comp";
import { deviceID, settotal_cart } from "../../redux_prog/slices/userSlice";
import { useDispatch } from "react-redux";

const OrderConfirmation = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(settotal_cart(0));
  }, [])

  return <Order_Details_Comp confirmation={true} />
};

export default OrderConfirmation;
