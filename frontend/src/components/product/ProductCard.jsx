"use client";
import Image from "next/image";
import { motion } from "framer-motion";
import { FaRegStar, FaStar, FaStarHalfAlt, FaTimes } from "react-icons/fa";
import Link from "next/link";
import { MdAdd, MdFavorite, MdRemove } from "react-icons/md";
import { formatINR } from "../../utilities";
import { useEffect, useState } from "react";
import { usePostAxios } from "../../apis";
import {
  deviceID,
  settotal_cart,
  settotal_favs,
} from "../../redux_prog/slices/userSlice";
import { useDispatch, useSelector } from "react-redux";
import P_Sidebar from "./P_Sidebar";
import { toast } from "react-toastify";
import { setshow_cart } from "../../redux_prog/slices/cartSlice";

export const renderStars = (rating, s_size) => {
  const outOf = 5;
  const size = s_size || 12;
  const color = "oklch(79.5% .184 86.047)";

  // Use default rating of 4 if rating is null, undefined, 0, or NaN
  const effectiveRating = !rating || rating === 0 || isNaN(rating) ? 4 : rating;

  const getStar = (index) => {
    const number = index + 1;

    if (effectiveRating >= number) {
      return <FaStar key={index} size={size} color={color} />;
    } else if (effectiveRating >= number - 0.5) {
      return <FaStarHalfAlt key={index} size={size} color={color} />;
    } else {
      return <FaStar key={index} size={size} color={"#ccc"} />;
    }
  };

  return (
    <div style={{ display: "flex", gap: 2 }}>
      {[...Array(outOf)].map((_, index) => getStar(index))}
    </div>
  );
};
// export const renderStars = (rating, s_size) => {
//   const outOf = 5;
//   const size = s_size || 12;
//   const color = "oklch(79.5% .184 86.047)";

//   // Use default rating of 4 if rating is null, undefined, or 0
//   const effectiveRating = (!rating || rating === 0) ? 4 : rating;

//   const getStar = (index) => {
//     const number = index + 1;

//     if (effectiveRating >= number) {
//       return <FaStar key={index} size={size} color={color} />;
//     } else if (effectiveRating >= number - 0.5) {
//       return <FaStarHalfAlt key={index} size={size} color={color} />;
//     } else {
//       return <FaStar key={index} size={size} color={'#ccc'} />;
//     }
//   };

//   return (
//     <div style={{ display: "flex", gap: 2 }}>
//       {[...Array(outOf)].map((_, index) => getStar(index))}
//     </div>
//   );
// };
// export const renderStars = (rating, s_size) => {
//   const outOf = 5;
//   const size = s_size || 12;
//   const color = "oklch(79.5% .184 86.047)";
//   const getStar = (index) => {
//     const number = index + 1;

//     if (rating >= number) {
//       return <FaStar key={index} size={size} color={color} />;
//     } else if (rating >= number - 0.5) {
//       return <FaStarHalfAlt key={index} size={size} color={color} />;
//     } else {
//       return <FaStar key={index} size={size} color={'#ccc'} />;
//     }
//   };

//   return (
//     <div style={{ display: "flex", gap: 2 }}>
//       {[...Array(outOf)].map((_, index) => getStar(index))}
//     </div>
//   );
//   // return Array.from({ length: 5 }, (_, i) => (
//   //   <span key={i} className={i < count ? "text-yellow-500" : "text-gray-300"}>
//   //     ★
//   //   </span>
//   // ));
// };

const ProductCard = ({
  product,
  index,
  showRemove = false,
  useWhileInView = true,
  setselected_product,
  onRemove,
  wishlist,
  custom_class,
  setenquiry_modal,
}) => {
  const { show_cart } = useSelector((state) => state?.cart_data);

  const redux_State = useSelector((state) => state?.user_details?.user_detail);
  const b2b_user = redux_State?.user?.role == "b2b";

  const [is_open, setis_open] = useState(false);
  const { total_favs, total_cart } = useSelector(
    (state) => state?.user_details,
  );
  const [is_fav, setis_fav] = useState(false);
  const [quantity, setquantity] = useState(0);
  const post_axios = usePostAxios();
  // const [selected_product, setselected_product] = useState({});
  const onIncrease = () => {
    setquantity(quantity + 1);
  };

  const onDecrease = () => {
    setquantity(quantity - 1);
  };

  // const onRemove = () => {
  //   setquantity(0);
  //   if(remove_func){
  //     remove_func(product);
  //   }
  // };

  const dispatch = useDispatch();

  useEffect(() => {
    if (product?.cart_quantity > 0) {
      if (!product?.is_variant) {
        setquantity(product?.cart_quantity);
      }
    }
    setis_fav(product?.wishlist || false);
  }, [product?.cart_quantity, product?.wishlist]);

  const { postData, data, loading, error } = usePostAxios();

  const add_cart_api = (qty) => {
    if (product?.is_variant) {
      if (setselected_product) {
        setselected_product(product);
      }
    } else {
      if (setselected_product) {
        setselected_product({});
      }
      const u_id_obj = JSON.stringify(redux_State?.user?.id)?.includes("device")
        ? {}
        : { user_id: redux_State?.user?.id };
      postData({
        url: "api/v1/cart/add",
        body: {
          ...u_id_obj,
          platform_id: redux_State?.user?.id,
          // "user_id": redux_State?.user?.id,
          product_id: product?.id || product?.product_id,
          // varient_id,
          quantity: qty,
        },
      })
        .then((res) => {
          if (res.data?.status) {
            setquantity(qty);
            if (!(quantity > 0) || show_cart) {
              dispatch(setshow_cart(true));

              dispatch(settotal_cart(total_cart + 1));
            } else if (qty == 0) {
              dispatch(settotal_cart(total_cart - 1));
            } // onIncrease();
            // toast.success("User logged in sucessfully!");
            // dispatch(setuser_detail({
            //   ...res.data.data,
            //   token: "Bearer " + res.data.data.token
            // }));
            // router.push("/");
          }
        })
        .catch((err) => {
          console.warn(err);
        });
    }
  };

  // const renderStars = (rating) => {
  //   const outOf = 5;
  //   const size = 12;
  //   const color = "yellow";
  //   const getStar = (index) => {
  //     const number = index + 1;

  //     if (rating >= number) {
  //       return <FaStar key={index} size={size} color={color} />;
  //     } else if (rating >= number - 0.5) {
  //       return <FaStarHalfAlt key={index} size={size} color={color} />;
  //     } else {
  //       return <FaStar key={index} size={size} color={'#ccc'} />;
  //     }
  //   };

  //   return (
  //     <div style={{ display: "flex", gap: 2 }}>
  //       {[...Array(outOf)].map((_, index) => getStar(index))}
  //     </div>
  //   );
  //   // return Array.from({ length: 5 }, (_, i) => (
  //   //   <span key={i} className={i < count ? "text-yellow-500" : "text-gray-300"}>
  //   //     ★
  //   //   </span>
  //   // ));
  // };

  const fav_func = () => {
    if (redux_State?.token) {
      post_axios
        .postData({
          url: "api/v1/add-wishlist",
          body: {
            platform_id: redux_State?.user?.id,
            product_id: product.id || product?.product_id,
          },
        })
        .then((res) => {
          toast.success("Product added to wishlist!");
          setis_fav(true);
          dispatch(settotal_favs(total_favs + 1));
          // sessionStorage.setItem('wishlist', 'true');
        })
        .catch((err) => {
          console.warn(err);
        });
    } else {
      toast.error("Please login first!");
    }
  };

  const set_fav = () => {
    if (is_fav) {
      post_axios
        .postData({
          url: "api/v1/remove-wishlist",
          body: {
            platform_id: redux_State?.user?.id,
            product_id: product?.id || product?.product_id,
          },
        })
        .then((res) => {
          setis_fav(false);
          toast.success("Product removed from wishlist!");
          // sessionStorage.setItem('wishlist', 'false');
          dispatch(settotal_favs(total_favs - 1));
          // window.location.reload();
        })
        .catch((err) => {
          console.warn(err);
        });
    } else {
      fav_func();
    }
  };

  return (
    // <motion.div
    //   initial={{ opacity: 0 }}
    //   animate={!useWhileInView ? { opacity: 1 } : undefined}
    //   whileInView={useWhileInView ? { opacity: 1 } : undefined}
    //   viewport={useWhileInView ? { once: true } : undefined}
    //   whileHover={{ scale: 1.05 }}
    //   transition={{
    //     duration: 0.1,
    //     delay: index * 0.05,
    //     ease: "easeOut",
    //   }}
    //   className={"hover:border-2 hover:border-gray-200 relative flex-shrink-0 w-40 sm:w-64 rounded-md border border-gray-100 p-4 text-center hover:shadow transition bg-white " + (custom_class)}
    // >
    //   {/* Close Icon positioned absolutely */}
    //   {showRemove && (
    //     <button
    //       onClick={() => {
    //         if (onRemove) {
    //           onRemove(product)
    //         }
    //       }}
    //       className="absolute top-2 right-2 border rounded-full p-1 text-gray-400 hover:text-[var(--base-color-hover)] cursor-pointer"
    //     >
    //       <FaTimes size={12} />
    //     </button>
    //   )}

    //   <Link href={`/products/${(product.slug || product?.product_id)}`}>
    //     <div className="w-full h-34 sm:h-48 flex items-center justify-center mb-2 cursor-pointer">
    //       <Image
    //         src={product?.thumbnail_url || product?.image || product?.media[0]?.file || product?.media?.file || "/assets/images/logo.png"}
    //         alt={product.title || product?.name}
    //         width={120}
    //         height={120}
    //         className="object-contain max-h-[130px] sm:max-h-[200px] "
    //       />
    //     </div>

    //     <h3 className="text-[12px] sm:text-sm font-semibold truncate">{product.title}</h3>
    //     {
    //       b2b_user ?
    //         <></>
    //         :
    //         <div className="flex justify-center items-center gap-2 text-[9px] sm:text-sm my-1">
    //           <span className="text-black font-semibold">{formatINR(product?.base_price || product?.price)}</span>
    //           <span className="text-gray-400 line-through">{formatINR(product?.compare_price)}</span>
    //         </div>
    //     }

    //     <div className="flex items-center justify-center gap-3 mb-2">
    //       <div className="text-sm flex items-center gap-1">
    //         {wishlist ? <></> : renderStars(product?.avg_rating)}
    //         {product?.total_reviews ? " (" + product?.total_reviews + ")" : ''}
    //       </div>
    //       <p className={((product?.total_quantity || product?.quantity) > 0) ? "text-[green] text-xs" : "text-[var(--base-color)] text-xs"}>{((product?.total_quantity || product?.quantity) > 0) ? 'In Stock' : 'Out of Stock'}</p>
    //     </div>
    //   </Link>

    <motion.div
      initial={{ opacity: 0 }}
      animate={!useWhileInView ? { opacity: 1 } : undefined}
      whileInView={useWhileInView ? { opacity: 1 } : undefined}
      viewport={useWhileInView ? { once: true } : undefined}
      whileHover={{ scale: 1.05 }}
      transition={{
        duration: 0.1,
        delay: index * 0.05,
        ease: "easeOut",
      }}
      className={
        "group hover:border-2 hover:border-gray-200 relative flex-shrink-0 w-40 sm:w-64 rounded-md border border-gray-100 p-4 text-center hover:shadow transition bg-white " +
        custom_class
      }
    >
      {/* Close Icon positioned absolutely */}
      {showRemove && (
        <button
          onClick={() => {
            if (onRemove) {
              onRemove(product);
            }
          }}
          className="absolute top-2 right-2 border rounded-full p-1 text-gray-400 hover:text-[var(--base-color-hover)] cursor-pointer"
        >
          <FaTimes size={12} />
        </button>
      )}

      <Link
        href={`/products/${product.slug || product?.product_id}`}
        prefetch={false}
      >
        <div className="w-full h-34 sm:h-48 flex items-center justify-center mb-2 cursor-pointer">
          <Image
            src={
              product?.thumbnail_url ||
              product?.image ||
              product?.media[0]?.file ||
              product?.media?.file ||
              "/assets/images/logo.png"
            }
            alt={product.title || product?.name}
            width={120}
            height={120}
            className="object-contain max-h-[130px] sm:max-h-[200px] "
          />
        </div>

        {/* Product Title with hover effect from parent group */}
        <h3 className="text-[12px] sm:text-sm font-semibold group-hover:whitespace-normal group-hover:break-words whitespace-nowrap overflow-hidden text-ellipsis">
          {product.title}
        </h3>

        {!b2b_user && (
          <div className="flex justify-center items-center gap-2 text-[9px] sm:text-sm my-1">
            <span className="text-black font-semibold">
              {formatINR(product?.base_price || product?.price)}
            </span>
            <span className="text-gray-400 line-through">
              {formatINR(product?.compare_price)}
            </span>
          </div>
        )}

        <div className="flex items-center justify-center gap-3 mb-2">
          <div className="text-sm flex items-center gap-1">
            {!wishlist && renderStars(product?.avg_rating)}
            {product?.total_reviews ? " (" + product?.total_reviews + ")" : ""}
          </div>
          <p
            className={
              (product?.total_quantity || product?.quantity) > 0
                ? "text-[green] text-xs"
                : "text-[var(--base-color)] text-xs"
            }
          >
            {(product?.total_quantity || product?.quantity) > 0
              ? "In Stock"
              : "Out of Stock"}
          </p>
        </div>
      </Link>
      {b2b_user ? (
        <div className="w-full justify-center items-center flex gap-2">
          <button
            onClick={() => {
              setselected_product(product);
              setenquiry_modal(true);
            }}
            className="bg-[var(--base-color)]  hover:bg-[var(--base-color-hover)] text-white px-2 sm:px-4 py-1 text-[10px] sm:text-sm rounded cursor-pointer"
          >
            Enquire Now
          </button>
        </div>
      ) : (
        <div className="w-full justify-center items-center flex gap-2">
          {(product?.total_quantity || product?.quantity) > 0 ? (
            quantity == 0 ? (
              <button
                onClick={() => add_cart_api(1)}
                className="bg-[var(--base-color)]  hover:bg-[var(--base-color-hover)] text-white px-2 sm:px-4 py-1 text-[10px] sm:text-sm rounded cursor-pointer"
              >
                Add to Cart
              </button>
            ) : (
              <div className="flex items-center justify-center gap-4 bg-gray-50 px-2 sm:px-3 py-2 sm:py-2 rounded">
                <button
                  onClick={() => add_cart_api(quantity - 1)}
                  // onClick={onDecrease}
                  className="text-[var(--base-color)] text-sm sm:text-lg font-bold cursor-pointer"
                >
                  <MdRemove />
                </button>
                <span className="text-sm">{quantity}</span>
                <button
                  onClick={() => add_cart_api(quantity + 1)}
                  // onClick={onIncrease}
                  className="text-[var(--base-color)] text-sm sm:text-lg font-bold cursor-pointer"
                >
                  <MdAdd />
                </button>
              </div>
            )
          ) : (
            ""
          )}
          {!wishlist && (
            <button
              onClick={set_fav}
              style={{ color: is_fav ? "var(--base-color)" : "" }}
              className="ml-4 text-gray-400 hover:text-[var(--base-color)] text-xl cursor-pointer"
            >
              <MdFavorite />
            </button>
          )}
        </div>
      )}
    </motion.div>
  );
};

export default ProductCard;
