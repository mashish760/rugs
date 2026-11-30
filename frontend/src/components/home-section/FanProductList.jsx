"use client";
import { useEffect, useState } from "react";
import HorizontalProductCarousel from "../product/HorizontalProductCarousel";
import { useAxios } from "../../apis";
import { useSelector } from "react-redux";
import { deviceID } from "../../redux_prog/slices/userSlice";

const FanProducts = [
  {
    name: "Crompton Dynaray LED",
    rating: 4,
    image: "/assets/images/products/fan.png",
  },
  {
    name: "Crompton Laser Ray",
    rating: 3,
    image: "/assets/images/products/fan.png",
  },
  {
    name: "Crompton Dynaray LED",
    rating: 4,
    image: "/assets/images/products/fan.png",
  },
  {
    name: "Crompton Cosmos LED",
    rating: 5,
    image: "/assets/images/products/fan.png",
  },
  {
    name: "Crompton Cosmos LED",
    rating: 5,
    image: "/assets/images/products/4.png",
  },
  {
    name: "Crompton Cosmos LED",
    rating: 5,
    image: "/assets/images/products/fan.png",
  },
  {
    name: "Crompton Cosmos LED",
    rating: 5,
    image: "/assets/images/products/4.png",
  },
  {
    name: "Crompton Cosmos LED",
    rating: 5,
    image: "/assets/images/products/4.png",
  },
];

export default function FanProductList() {
  const [p_list, setp_list] = useState({ products: [] });
  const redux_state = useSelector(state => state?.user_details?.user_detail);

  const get_Axios = useAxios({ return_obj: true });

  const get_featured_list = () => {
    get_Axios.refetch("api/v1/product?featured=true" + "&platform_id=" + (redux_state?.user?.id || deviceID)).then((res) => {
      setp_list(res.data);
    }).catch((err) => {
      console.warn(err);
    })
  };

  useEffect(get_featured_list, []);

  return (
    <div>
      {(p_list?.products?.length > 0) && <HorizontalProductCarousel title="Featured Products" products={p_list?.products} />}
    </div>
  );
}
