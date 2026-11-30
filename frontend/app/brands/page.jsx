"use client";

import { useEffect , useState } from "react";
import Head from "next/head";
import Brands from "../../src/components/brands";
import Breadcrumb from "../../src/components/breadcrumb";
import Footer from "../../src/components/footer";
import Header from "../../src/components/header";
// import BrandCarousel from "../../src/components/home-section/BrandCarousel";
import Brand_Slider from "./Brand_Slider";
import Brands_Comp from "./Brands_Comp";
import { useAxios } from "../../src/apis";

const BrandsWrapper = () => {

  return (
    <>
      <Head>
        <title>Brands - SM Oriental Rugs</title>
        <meta name="description" content="Explore top brands for your electrical needs" />
      </Head>
      <Brands_Comp/>
    </>
  );
};

export default BrandsWrapper;
