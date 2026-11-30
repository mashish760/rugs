"use client";

import { useEffect, useState } from "react";
import Head from "next/head";
import Brands from "../../src/components/brands";
import Breadcrumb from "../../src/components/breadcrumb";
import Footer from "../../src/components/footer";
import Header from "../../src/components/header";
// import BrandCarousel from "../../src/components/home-section/BrandCarousel";
import Brand_Slider from "./Brand_Slider";
import { useAxios } from "../../src/apis";
import { useParams, useSearchParams } from "next/navigation";
import BrandCarousel from "../../src/components/home-section/BrandCarousel";

const Brands_Comp = () => {
  const breadcrumbItems = [{ label: "Brands", href: "/brands" }];
  const { data, loading, error } = useAxios({ url: "api/v1/brands?page=1&limit=1000" });
  const [selected_cat, setselected_cat] = useState('');
  const params = useParams();
  const searchParams = useSearchParams();
    const path_id = window?.location?.pathname?.split("/")[2];
  const id = params?.slug || searchParams?.get('slug');

  // useEffect(() => {
    // setselected_cat(id || data?.data?.brands[0]?.id);
 useEffect(() => {
        if (path_id) {
            setselected_cat(data?.data?.brands?.filter((el) => {
                return el?.slug == path_id
            })[0]?.id)
        }
        else {
            setselected_cat(id || data?.data?.brands[0]?.id);
        }
    }, [data?.data?.brands, id, path_id]);
  // }, [data,id,path_id]);

  return (
    <>
      <Breadcrumb items={breadcrumbItems} />
      <BrandCarousel useWhileInView={false} setselected_cat={setselected_cat} selected_cat={selected_cat} />
      <Brands selected_cat={selected_cat} />
    </>
  );
};

export default Brands_Comp;
