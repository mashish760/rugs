"use client";
import { useEffect, useState } from "react";
import Head from "next/head";
import { motion } from "framer-motion";
import Brands from "../../../src/components/brands";
import Breadcrumb from "../../../src/components/breadcrumb";
import BrandCarousel from "../../../src/components/home-section/BrandCarousel";
import { useParams, useSearchParams } from 'next/navigation';
import { MdLocalOffer, MdVerified, MdTrendingUp, MdStars } from "react-icons/md";
import Brand_Slider from "../Brand_Slider";
import Brands_Comp from "../Brands_Comp";

const BrandsWrapper = () => {
  return (
    <>
      <Head>
        <title>Premium Brands - SM Oriental Rugs</title>
        <meta name="description" content="Explore premium brands at SM Oriental Rugs. Discover authentic products, exclusive deals, and top-rated brands for all your needs." />
        <meta name="keywords" content="brands,  premium brands, authentic products,SM Oriental Rugs" />
      </Head>

      <Brands_Comp />

    </>
  );
};

export default BrandsWrapper;