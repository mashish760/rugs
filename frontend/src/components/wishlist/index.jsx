"use client";
import { useEffect, useState } from "react";
import VerticalProductGrid from "../product/VerticalProductGrid";
import { useAxios, usePostAxios } from "../../apis";
import { useDispatch, useSelector } from "react-redux";
import { settotal_favs } from "../../redux_prog/slices/userSlice";

const Wishlist = () => {
  // const products = [
  //   {
  //     name: "Polycab Distribution Box",
  //     price: "XXXX",
  //     originalPrice: "XXXX",
  //     rating: 4,
  //     inStock: true,
  //     image: "/assets/images/products/1.png",
  //     brand: "Polycab",
  //   },
  //   {
  //     name: "Polycab Dsistribution Box",
  //     price: "XXXX",
  //     originalPrice: "XXXX",
  //     rating: 4,
  //     inStock: true,
  //     image: "/assets/images/products/1.png",
  //     brand: "Polycab",
  //   },
  //   {
  //     name: "Polycab Dsistribudtion Box",
  //     price: "XXXX",
  //     originalPrice: "XXXX",
  //     rating: 4,
  //     inStock: true,
  //     image: "/assets/images/products/1.png",
  //     brand: "Polycab",
  //   },
  //   {
  //     name: "Polycab c Box",
  //     price: "XXXX",
  //     originalPrice: "XXXX",
  //     rating: 4,
  //     inStock: true,
  //     image: "/assets/images/products/1.png",
  //     brand: "Polycab",
  //   },
  //   {
  //     name: "Polycab ss Box",
  //     price: "XXXX",
  //     originalPrice: "XXXX",
  //     rating: 4,
  //     inStock: true,
  //     image: "/assets/images/products/1.png",
  //     brand: "Polycab",
  //   },
  //   {
  //     name: "Polycab saj Box",
  //     price: "XXXX",
  //     originalPrice: "XXXX",
  //     rating: 4,
  //     inStock: true,
  //     image: "/assets/images/products/1.png",
  //     brand: "Polycab",
  //   },
  // ];

  const [products, setproducts] = useState([]);
  const post_axios = usePostAxios();
  const get_axios = useAxios({ return_obj: true });
  const redux_state = useSelector(state => state?.user_details?.user_detail);
  const { total_favs, total_cart } = useSelector((state) => state?.user_details);
  const dispatch = useDispatch();

  const get_wishlist = () => {
    get_axios.refetch("api/v1/get-wishlist?platform_id=" + redux_state?.user?.id).then((res) => {
      if (res.status) {
        setproducts(res.data);
        dispatch(settotal_favs(res.data?.length))
      }
    }).catch((err) => {

    });
  };

  const remove_wishlist = (id) => {
    post_axios.postData({
      url: "api/v1/remove-wishlist",
      body: {
        "platform_id": redux_state?.user?.id,
        "product_id": id
      }
    }).then((res) => {
      get_wishlist();
    }).catch((err) => {
      console.warn(err);
    })
  };

  useEffect(get_wishlist, []);


  return (
    <section className="container mx-auto px-4 py-8">
      <VerticalProductGrid
        products={products}
        showRemove={true}
        handleRemove={(el) => { remove_wishlist(el?.product_id) }}
        customStyle={"lg:grid-cols-4"}
        useWhileInView={false}
        wishlist={true}
      />
    </section>
  );
};

export default Wishlist;
