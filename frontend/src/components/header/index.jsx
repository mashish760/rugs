"use client";
import { AnimatePresence, motion } from "framer-motion";
import { IoMdClose } from "react-icons/io";
import {
  MdAccountCircle,
  MdClose,
  MdExpandMore,
  MdFavorite,
  MdHeadsetMic,
  MdMenu,
  MdSearch,
  MdShoppingCart,
} from "react-icons/md";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import MotionHover from "../common/MotionHover";
import CartDrawer from "../drawer/CartDrawer";
import "./header.css";
import { useAxios } from "../../apis";
import { deviceID } from "../../redux_prog/slices/userSlice";
import { useDispatch, useSelector } from "react-redux";
import { setshow_cart } from "../../redux_prog/slices/cartSlice";

const Header = () => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [mobileDropdownOpen, setMobileDropdownOpen] = useState(null);
  const router = useRouter();
  const pathname = usePathname();

  const prefetchRoute = (href) => {
    if (typeof href === "string" && href.startsWith("/")) {
      router.prefetch(href);
    }
  };

  const cartItems = [
    {
      name: "Polycab Distribution Board",
      image: "/assets/images/products/1.png",
      price: 2500,
      quantity: 1,
    },
    {
      name: "Polycab Distribution Board",
      image: "/assets/images/products/2.png",
      price: 25030,
      quantity: 3,
    },
  ];

  // Open drawer
  const openDrawer = () => {
    setDrawerVisible(true);
    setTimeout(() => setDrawerOpen(true), 10);
  };
  // Close drawer
  const closeDrawer = () => {
    setDrawerOpen(false);
    setTimeout(() => setDrawerVisible(false), 300);
  };

  const get_axios = useAxios({ return_obj: true });
  const [products, setProducts] = useState([]);
  // const [search_var, setsearch_var] = useState('')
  const [query, setQuery] = useState("");
  const redux_state = useSelector(state => state?.user_details?.user_detail);
  const b2b_user = redux_state?.user?.role == "b2b";

  async function get_products(searchValue) {
    const response = await get_axios.refetch(
      `api/v1/product?search=${encodeURIComponent(searchValue)}` +
      "&platform_id=" +
      (redux_state?.user?.id || deviceID)
    );
    setProducts(response?.data?.products || []);
  };

  useEffect(() => {
    const trimmedQuery = query.trim();

    if (trimmedQuery.length < 2) {
      setProducts([]);
      return;
    }

    const timeoutId = setTimeout(() => {
      get_products(trimmedQuery);
    }, 250);

    return () => clearTimeout(timeoutId);
  }, [query, redux_state?.user?.id]);

  const dispatch = useDispatch();

  const navLinks = [
    { label: "Home", href: "/" },

    {
      label: "Categories",
      href: "/categories",
    },

    {
      label: "Brands",
      href: "/brands",
    },

    {
      label: "Products",
      href: "/products",
    },

    {
      label: "About Us",
      href: "/about",
    },

    {
      label: "Contact Us",
      href: "/contact-us",
    },
  ];

  const navIcons = b2b_user ? [{
    icon: <MdAccountCircle className="w-5 h-5" />,
    label: "Account",
  }] : [
    {
      icon: <MdFavorite className="w-5 h-5" />,
      label: "Wishlist",
    },
    { icon: <MdShoppingCart className="w-5 h-5" />, label: "Cart" },
    {
      icon: <MdAccountCircle className="w-5 h-5" />,
      label: "Account",
    },
  ];

  const { total_favs, total_cart } = useSelector((state) => state?.user_details);

  const [clickedIdx, setClickedIdx] = useState(null);
  const handleIconClick = (idx, label) => {
    setClickedIdx(idx);
    setTimeout(() => setClickedIdx(null), 150);
    if (label === "Cart") {
      // setIsCartOpen(true);
      dispatch(setshow_cart(true));
      console.log("Cart clicked");
    }
    if (label === "Wishlist") {
      router.push("/wishlist");
    }
    if (label === "Account") {
      router.push("/profile");
    }
  };

  const dropdownRefs = {
    Categories: useRef(null),
    Brands: useRef(null),
  };
  const [dropdownPos, setDropdownPos] = useState({ left: 0, top: 0 });
  const closeDropdownTimeout = useRef(null);

  useEffect(() => {
    if (openDropdown && dropdownRefs[openDropdown]?.current) {
      const rect = dropdownRefs[openDropdown].current.getBoundingClientRect();
      setDropdownPos({
        left: rect.left,
        top: rect.bottom + window.scrollY,
      });
    }
    // Cleanup timeout on unmount
    return () => {
      if (closeDropdownTimeout.current)
        clearTimeout(closeDropdownTimeout.current);
    };
  }, [openDropdown]);

  useEffect(() => {
    setShowSearch(false);
    setQuery("");
    setProducts([]);
    setOpenDropdown(null);
    setMobileDropdownOpen(null);
    setDrawerOpen(false);
    setDrawerVisible(false);
  }, [pathname]);

  return (
    <>
      {/* Main Header */}

      <header className="sticky top-0 z-[100] bg-[var(--base-color)] text-white p-1 px-4 md:px-12 flex flex-col md:flex-row items-center md:justify-between justify-center gap-4 header-height">
        {/* Mobile Menu Button */}
        <div className="md:hidden absolute left-4 top-1/2 transform -translate-y-1/2 z-20 flex items-center justify-center h-12 w-12">
          <MotionHover
            type="button"
            className="flex items-center justify-center h-12 w-12 cursor-pointer"
            onClick={openDrawer}
            aria-label="Open menu"
          >
            <MdMenu className="w-7 h-7 cursor-pointer" />
          </MotionHover>
        </div>

        {/* Logo (left) - hidden on mobile */}
        <MotionHover
          type="div"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1, ease: [0.4, 0, 0.2, 1] }}
          className="hidden md:flex items-center gap-2 text-white text-xl font-bold"
        >
          <Link href="/" prefetch={false} onMouseEnter={() => prefetchRoute("/")} onClick={() => closeDrawer()}>
            <Image
              src="/assets/images/logo.png"
              alt="logo"
              width={160}
              height={60}
              className="object-contain cursor-pointer"
            />
          </Link>
        </MotionHover>
        <div className="flex items-center justify-between w-full md:hidden pl-14">
          {/* Logo on the left */}
          <MotionHover
            type="div"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1, ease: [0.4, 0, 0.2, 1] }}
            className="flex items-center gap-2 text-white text-xl font-bold"
          >
            <Link href="/" prefetch={false} onMouseEnter={() => prefetchRoute("/")} onClick={() => closeDrawer()}>
              <Image
                src="/assets/images/logo.png"
                alt="logo"
                width={120}
                height={40}
                className="object-contain transition-transform duration-200 hover:scale-110 cursor-pointer"
              />
            </Link>
          </MotionHover>

          <div className="relative w-full">
            {/* Top Bar: Aligned Right */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1, ease: [0.4, 0, 0.2, 1] }}
              className="flex justify-end items-center gap-3 p-2"
            >
              {/* Search Toggle Button */}
              <MotionHover
                type="button"
                onClick={() => setShowSearch(!showSearch)}
                aria-label="Open search"
              >
                <MdSearch className="w-5 h-5 cursor-pointer" />
              </MotionHover>

              {/* Nav Icons */}
              {navIcons.map((item, idx) => (
                <MotionHover
                  type="button"
                  key={idx}
                  aria-label={item.label}
                  className={'relative'}
                  onClick={() => handleIconClick(idx, item.label)}
                >
                  <span className="cursor-pointer">{item.icon}</span>
                  {
                    ((item.label == "Wishlist") && (total_favs > 0)) ?
                      <div className={
                        `bg-[#fff] md:bg-[var(--base-color)] border border-[var(--base-color)] md:border-0 
                        rounded-[50%] w-[15px] h-[15px] absolute top-[-3px] 
                        right-[-3px] text-[var(--base-color)]
                      md:text-[#fff] text-[10px] flex items-center justify-center`
                        }>
                        {total_favs}
                      </div>
                      :
                      ''
                  }
                  {
                    ((item.label == "Cart") && (total_cart > 0)) ?
                      <div className={
                        `bg-[#fff] md:bg-[var(--base-color)] border border-[var(--base-color)] 
                        md:border-0 rounded-[50%] w-[15px] h-[15px] absolute top-[-3px]
                         right-[-3px] text-[var(--base-color)]
                      md:text-[#fff] text-[10px] flex items-center justify-center`}>
                        {total_cart}
                      </div>
                      :
                      ''
                  }
                </MotionHover>
              ))}
            </motion.div>

            {/* Centered Wide Search Component */}
          </div>
          {/* Mobile Search Bar — Outside layout container */}
          {showSearch && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="fixed top-16 left-1/2 -translate-x-1/2 w-[95vw] max-w-2xl z-[100]"
            >
              <div className="relative flex items-center bg-white py-2 px-4 sm:px-6 rounded-full shadow-xl border border-gray-200 w-full">
                <input
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                  }}
                  onKeyDown={(e) => {
                    if ((e.code == 'Enter') && query.trim()) {
                      router.push('/products?search=' + encodeURIComponent(query.trim()));
                      setQuery('');
                    }
                  }}
                  placeholder="Search for products, styles, brands..."
                  className="flex-1 bg-transparent text-sm sm:text-base text-gray-800 placeholder-gray-400 focus:outline-none"
                />
                <MotionHover
                  type="button"
                  onClick={() => setShowSearch(false)}
                  aria-label="Close search"
                  className="ml-2 flex items-center justify-center"
                >
                  <MdClose className="w-5 h-5 sm:w-6 sm:h-6 text-[var(--base-color)] cursor-pointer" />
                </MotionHover>
                {
                  (query && (products?.length > 0)) &&
                  <div className="bg-[#fff] text-[#000] p-2 absolute left-0 z-[1502] top-[40px] w-full shadow-xl rounded-md border border-[#ccc]">
                    <div>
                      PRODUCTS
                    </div>
                    <div className="w-full h-[300px] overflow-y-auto">
                      {
                        products?.map((el, ind) => {
                          return (
                            <Link
                              onClick={() => {
                                setQuery('');
                              }}
                              href={'/products/' + el?.slug}
                              prefetch={false}
                              key={ind}
                              className="cursor-pointer border-t border-[#ddd] pt-3 mt-3 w-full flex gap-3 text-[14px]">
                              <Image
                                src={el?.thumbnail_src || el?.thumbnail_url}
                                // src={'https://truebymart.s3.ap-south-1.amazonaws.com/uploads/placeholder.svg'}
                                alt='filter'
                                width={500}
                                height={500}
                                className='h-[70px] object-cover w-[50px]'
                              />
                              <div>
                                {el?.title}<br />
                                <span className="text-[#a56327]">
                                  {el?.base_price}
                                </span>
                              </div>
                            </Link>
                          )
                        })
                      }
                    </div>
                  </div>
                }
              </div>
            </motion.div>
          )}
        </div>

        <div className="hidden md:flex z-[100] relative w-full max-w-xl mx-8 items-center justify-center">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.25 }}
            className="relative flex items-center z-[100] bg-white px-4 py-2 rounded-full shadow-lg border border-gray-200 max-w-lg w-full"
          >
            {/* {products?.length} */}
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if ((e.code == 'Enter') && query.trim()) {
                  router.push('/products?search=' + encodeURIComponent(query.trim()));
                  setQuery('');
                }
              }}
              placeholder="Search for products, styles, brands..."
              className="flex-1 bg-transparent text-sm text-gray-800 placeholder-gray-400 focus:outline-none pr-8"
            />
            {query ? (
              <MdClose
                className="absolute  right-3 top-1/2 transform -translate-y-1/2 text-gray-500 text-lg cursor-pointer"
                onClick={() => setQuery("")}
              />
            ) : (
              <MdSearch className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 text-lg" />
            )}
            {
              (query && (products?.length > 0)) &&
              <div className="bg-[#fff] text-[#000] p-2 absolute left-0 z-[1502] top-[38px] w-full shadow-xl rounded-md border border-[#ccc]">
                <div>
                  PRODUCTS
                </div>
                <div className="w-full h-[300px] overflow-y-auto">
                  {
                    (products)?.map((el, ind) => {
                      return (
                        <Link
                          onClick={() => {
                            setQuery('');
                          }}
                          href={'/products/' + el?.slug}
                          prefetch={false}
                          key={ind}
                          className="cursor-pointer border-t border-[#ddd] pt-3 mt-3 w-full flex gap-3 text-[14px]">
                          <Image
                            src={el?.thumbnail_src || el?.thumbnail_url}
                            // src={'https://truebymart.s3.ap-south-1.amazonaws.com/uploads/placeholder.svg'}
                            alt='filter'
                            width={500}
                            height={500}
                            className='h-[70px] object-cover w-[50px]'
                          />
                          <div>
                            {el?.title}<br />
                            <span className="text-[#a56327]">
                              {el?.base_price}
                            </span>
                          </div>
                        </Link>
                      )
                    })
                  }
                </div>
              </div>
            }
          </motion.div>

        </div>

        {/* Contact Info */}
        <div className="hidden md:flex items-center gap-2 pr-4 text-sm md:text-base">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1, ease: [0.4, 0, 0.2, 1] }}
            className="flex items-center gap-2 text-sm"
          >
            <MdHeadsetMic className="w-5 h-5" />
            <div>
              <div className="font-semibold">+91 - 9218014940</div>
              {/* <div className="text-xs">24/7 Support Center</div> */}
            </div>
          </motion.div>
        </div>

        {/* Drawer for mobile/tablet */}
        <AnimatePresence>
          {drawerVisible && (
            <div className="fixed inset-0 z-30 flex">
              {/* Overlay */}
              <div
                className="fixed inset-0 bg-black bg-opacity-40"
                onClick={closeDrawer}
              />
              {/* Drawer */}
              <motion.div
                initial={{ x: "-100%", opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: "-100%", opacity: 0 }}
                transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
                className="relative bg-[var(--base-color)] w-64 max-w-[80vw] h-full p-6 flex flex-col gap-6 z-40"
              >
                <MotionHover
                  type="button"
                  className="absolute z-10 top-4 right-4 cursor-pointer text-white"
                  onClick={closeDrawer}
                  aria-label="Close menu"
                >
                  <IoMdClose className="w-6 h-6 cursor-pointer" />
                </MotionHover>
                {/* Logo */}
                <MotionHover
                  type="div"
                  className="flex items-center text-white text-xl font-bold mb-4"
                >
                  <Link href="/" prefetch={false} onMouseEnter={() => prefetchRoute("/")} onClick={() => closeDrawer()}>
                    <Image
                      src="/assets/images/logo.png"
                      alt="logo"
                      width={120}
                      height={40}
                      className="object-contain cursor-pointer"
                    />
                  </Link>
                </MotionHover>

                {/* NavLinks */}
                <ul className="flex flex-col text-base font-medium mb-4">
                  {navLinks.map((link) => {
                    const isOpen = mobileDropdownOpen === link.label;

                    return (
                      <MotionHover
                        key={link.label}
                        className="pl-2 cursor-pointer"
                      >
                        {link.href ? (
                          <Link
                            href={link.href}
                            prefetch={false}
                            onMouseEnter={() => prefetchRoute(link.href)}
                            onClick={(e) => {
                              closeDrawer();
                              // e.stopPropagation()
                            }}
                            className="flex items-center justify-between gap-1 bg-[var(--base-color)] text-white px-2 py-1.5 rounded-md"
                          >
                            <span>{link.label}</span>
                            {link.dropdown && (
                              <span
                                onClick={(e) => {
                                  e.preventDefault();
                                  setMobileDropdownOpen(
                                    isOpen ? null : link.label
                                  );
                                }}
                              >
                                <MdExpandMore
                                  className={`transition-transform duration-200 ${isOpen ? "rotate-180" : ""
                                    }`}
                                />
                              </span>
                            )}
                          </Link>
                        ) : (
                          <div
                            className="flex items-center justify-between gap-1 bg-[var(--base-color)] text-white px-2 py-1.5 rounded-md"
                            onClick={() =>
                              link.dropdown
                                ? setMobileDropdownOpen(
                                  isOpen ? null : link.label
                                )
                                : null
                            }
                          >
                            <span>{link.label}</span>
                            {link.dropdown && (
                              <MdExpandMore
                                className={`transition-transform duration-200 ${isOpen ? "rotate-180" : ""
                                  }`}
                              />
                            )}
                          </div>
                        )}

                        {/* Dropdown content */}
                        {link.dropdown && isOpen && (
                          <div className="bg-[var(--base-color)] text-white rounded mt-2 ml-3 px-3 py-2">
                            {link.dropdownContent?.type === "div" ? (
                              <div className="p-0 bg-transparent text-inherit">
                                {link.dropdownContent.props.children}
                              </div>
                            ) : (
                              link.dropdownContent
                            )}
                          </div>
                        )}
                      </MotionHover>
                    );
                  })}
                </ul>

                {/* Contact Info */}
                <div className="flex items-center gap-2 text-sm">
                  <MdHeadsetMic className="w-5 h-5" />
                  <div>
                    <div className="font-semibold">+91 - 9218014940</div>
                    {/* <div className="text-xs">24/7 Support Center</div> */}
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </header>
      {/* Navigation Bar (desktop only) */}
      <nav className="bg-white text-black w-full shadow flex-col md:flex-row items-center justify-between px-14 py-1 hidden md:flex sticky top-[57px] z-[90] header-height">
        <motion.ul
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
          className="flex flex-wrap items-center gap-4 md:gap-8 text-base relative z-10"
        >
          {navLinks.map((link, idx) => (
            <li
              key={link.label}
              ref={
                link.dropdown && dropdownRefs[link.label]
                  ? dropdownRefs[link.label]
                  : null
              }
              className={` text-black after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-0 after:bg-gray-400 after:transition-all after:duration-300 hover:after:w-full hover:after:bg-[var(--base-color)]  flex items-center gap-1 cursor-pointer relative ${link.dropdown ? "relative" : ""
                }`}
              style={{
                zIndex:
                  link.dropdown && openDropdown === link.label ? 50 : "auto",
              }}
              onClick={() => {
                if (link.dropdown) {
                  setOpenDropdown((prev) =>
                    prev === link.label ? null : link.label
                  );
                }
              }}
            >

              {link.href ? (
                <Link
                  href={link.href}
                  prefetch={false}
                  onMouseEnter={() => prefetchRoute(link.href)}
                  className="flex items-center gap-1  transition-transform duration-200 hover:scale-110"
                >
                  {link.label}
                  {link.dropdown && (
                    <span className="text-xs">
                      <MdExpandMore />
                    </span>
                  )}
                </Link>
              ) : (
                <span className="flex items-center gap-1  transition-transform duration-200 hover:scale-110">
                  {link.label}
                  {link.dropdown && (
                    <span className="text-xs">
                      <MdExpandMore />
                    </span>
                  )}
                </span>
              )}


              {link.dropdown && openDropdown === link.label && (
                <div
                  className="absolute left-0 top-full mt-2 z-50 border border-gray-300 rounded-md bg-white shadow-md"
                  style={{ minWidth: 200, zIndex: 50 }}
                >
                  {link.dropdownContent}
                </div>
              )}
            </li>
          ))}
        </motion.ul>
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1, ease: [0.4, 0, 0.2, 1] }}
          className="flex items-center gap-4 mt-2 md:mt-0"
        >
          {navIcons.map((item, idx) => (
            <MotionHover
              type="button"
              key={idx}
              color="var(--base-color)"
              className="rounded-full p-2 relative"
              aria-label={item.label}
              onClick={(e) => {
                e.preventDefault();
                handleIconClick(idx, item.label)
              }}
              style={{
                transition: "transform 0.1s, background 0.1s",
              }}
            >
              <span className="cursor-pointer">{item.icon}</span>
              {
                ((item.label == "Wishlist") && (total_favs > 0)) ?
                  <div className={`
                  bg-[#fff] md:bg-[var(--base-color)] border border-[var(--base-color)] md:border-0 
                  rounded-[50%] w-[15px] h-[15px] absolute top-[-2px] 
                  right-[-2px] text-[var(--base-color)] md:text-[#fff] text-[10px] flex items-center justify-center`}>
                    {total_favs}
                  </div>
                  :
                  ''
              }
              {
                ((item.label == "Cart") && (total_cart > 0)) ?
                  <div className={`
                    bg-[#fff] md:bg-[var(--base-color)] border border-[var(--base-color)] md:border-0
                     rounded-[50%] w-[15px] h-[15px] absolute top-[-2px] right-[-2px] text-[var(--base-color)]
                      md:text-[#fff] text-[10px] flex items-center justify-center`}>
                    {total_cart}
                  </div>
                  :
                  ''
              }
            </MotionHover>
          ))}
        </motion.div>
      </nav>

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => dispatch(setshow_cart(false))}
        cartItems={cartItems}
      />
    </>
  );
};

export default Header;
