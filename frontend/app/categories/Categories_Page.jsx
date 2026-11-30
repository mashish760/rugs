"use client";
import { useEffect, useState } from "react";
import Breadcrumb from "../../src/components/breadcrumb";
import Categories from "../../src/components/categories";
import Footer from "../../src/components/footer";
import Header from "../../src/components/header";
import BrandCarousel from "../../src/components/home-section/BrandCarousel";
import CategoryCarousel from './../../src/components/categories/CategoriesCarousel';
import { useAxios } from "../../src/apis";
import { useParams, useSearchParams } from "next/navigation";
import { Loader_Comp } from "../../src/utilities";
import CategoryGrid from "../../src/components/home-section/CategoryGrid";

const Categories_Page = () => {
    const params = useParams();
    const searchParams = useSearchParams();
    const path_id = window?.location?.pathname?.split("/")[2];
    const id = params?.slug || searchParams?.get('slug');
    const breadcrumbItems = [{ label: "Categories", href: "/categories" }];
    const { data, loading, error } = useAxios({ url: "api/v1/category?page=1&limit=1000" })
    const [selected_cat, setselected_cat] = useState('');

    useEffect(() => {
        if (path_id) {
            setselected_cat(data?.data?.categories?.filter((el) => {
                return el?.slug == path_id
            })[0]?.id)
        }
        else {
            setselected_cat(id || data?.data?.categories[0]?.id);
        }
    }, [data, id, path_id]);

    if (loading || error) {
        return <Loader_Comp />
    }

    return (
        <>
            <Breadcrumb items={breadcrumbItems} />
            <CategoryGrid cat_data={data} setselected_cat={setselected_cat} selected_cat={selected_cat} useWhileInView={false} />
            <Categories selected_cat={selected_cat} />
        </>
    );
};

export default Categories_Page;
