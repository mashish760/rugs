"use client";
import { useEffect, useState } from "react";
import HorizontalProductCarousel from "../product/HorizontalProductCarousel";
import { useAxios } from "../../apis";
import { deviceID } from "../../redux_prog/slices/userSlice";
import { useSelector } from "react-redux";

const ledProducts = [
  {
    name: "Crompton Dynaray LED",
    rating: 4,
    image: "/assets/images/products/1.png",
  },
  {
    name: "Crompton Laser Ray",
    rating: 3,
    image: "/assets/images/products/2.png",
  },
  {
    name: "Crompton Dynaray LED",
    rating: 4,
    image: "/assets/images/products/3.png",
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
  {
    name: "Crompton Cosmos LED",
    rating: 5,
    image: "/assets/images/products/4.png",
  },
];

export default function LEDProductList() {
  const [p_list, setp_list] = useState({ products: [] });
  const redux_state = useSelector(state => state?.user_details?.user_detail);

  const get_Axios = useAxios({ return_obj: true });

  const get_featured_list = () => {
    get_Axios.refetch("api/v1/product?trending=true" + "&platform_id=" + (redux_state?.user?.id || deviceID)).then((res) => {
      setp_list(res.data);
    }).catch((err) => {
      console.warn(err);
    })
  };

  useEffect(get_featured_list, []);

  return (
    <div>
      {(p_list?.products?.length > 0) && <HorizontalProductCarousel title="Trending Products" products={p_list?.products} />}
    </div>
  );
}
