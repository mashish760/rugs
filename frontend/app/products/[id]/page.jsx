import axios from "axios";
import Breadcrumb from "../../../src/components/breadcrumb";
import Footer from "../../../src/components/footer";
import Header from "../../../src/components/header";
import ProductDetail from "../../../src/components/product/ProductDetail";
import React from "react";
import { BASE_URL } from "../../../src/apis";

// export const metadata = {
//   title: "Buy [Product Name] - TrueBuy Mart",
//   description: "Get the best deals on [Product Name] from top brands. Detailed specs, customer reviews, and fast shipping available at TrueBuy Mart.",
// };
// const callApiData=async(val)=>{
//   const res = await axios.get(process.env.BASE_URL + "api/v1/product/" + val?.id+"?platform_id="+1, { cache: "no-store" });
//   console.log({res})
// }

export async function generateMetadata({ params }) {
  // const val = await params;
  // await callApiData(val)
  //const res = await axios.get(process.env.BASE_URL + "api/v1/product/" + val?.id+"?platform_id="+1, { cache: "no-store" });
  // console.warn({ val });
  return {
    title: "Buy [Product Name] - TrueBuy Mart",
    description: "Get the best deals on [Product Name] from top brands. Detailed specs, customer reviews, and fast shipping available at TrueBuy Mart.",
  };
};



const SingleProductWrapper = () => {

  return (
    <>
      {/*  */}
      <ProductDetail />
    </>
  );
};

export default SingleProductWrapper;
