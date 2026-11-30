"use client"
import { MdEmail, MdLocationPin, MdOutlineLocalPhone } from "react-icons/md";
import { FaFacebookF, FaInstagram, FaLinkedinIn } from "react-icons/fa";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import React from "react";
import FancyLink from "../common/FancyLink";

const Footer = () => {
  return (
    <footer className="bg-[var(--base-color)] text-white px-4 py-10 lg:px-14 md:px-6 overflow-hidden">
      <motion.div
        className="max-full mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-10 text-sm"
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        viewport={{ once: true }}
      >
        {/* Logo and About */}
        {/* <div className="md:col-span-3">
          <Link href="/">
            <Image
              src="/assets/images/logo.png"
              alt="TrueBuy Mart Logo"
              width={150}
              height={50}
              className="mb-4 cursor-pointer"
            />
          </Link>
          <p className="mt-4 leading-relaxed text-white/90">
           Designed for lasting comfort, noise reduction, and underfoot cushioning, this carpet suits busy homes or workspaces. Pair it with the right underlay or tile layout to match your traffic level and subfloor. For any query or feedback, please email us.
          </p>
          <ul className="">
             <li className="flex items-center gap-1 cursor-pointer">
              <MdOutlineLocalPhone className="text-white w-4 h-4" />
              <span className="truncate">+91 1231231231</span>
            </li> 
            <li className="flex items-center gap-1 cursor-pointer">
              <MdEmail className="text-white w-4 h-4" />
              <span className="truncate">info@smorientalrugs.com</span>
            </li>
            </ul>
        </div> */}

        {/* Categories */}
        {/* <div>
          <h3 className="font-semibold mb-3">Categories</h3>
          <ul className="space-y-1 text-white/90">
            {
              (categories?.length > 0) &&
              categories?.map((el, ind) => {
                return (
                  <li key={ind}><FancyLink color="white" href={"/categories/" + el?.id}>{el?.name}</FancyLink></li>
                )
              })
            }
          </ul>
        </div> */}

        {/* Useful Links */}
        {/* <div>
          <h3 className="font-semibold mb-3">Useful Links</h3>
          <ul className="space-y-1 text-white/90">
            <li><FancyLink color="white" href="/">Home</FancyLink></li>
            <li><FancyLink color="white" href="/categories">Categories</FancyLink></li>
            <li><FancyLink color="white" href="/brands">Brands</FancyLink></li>
            <li><FancyLink color="white" href="/products">Products</FancyLink></li>
            <li><FancyLink color="white" href="/about">About Us</FancyLink></li>
            <li><FancyLink color="white" href="/contact-us">Contact Us</FancyLink></li>
          </ul>
        </div> */}

        {/* Quick Pages */}
        {/* <div className="md:col-span-1"> */}
         
          {/* <ul className="space-y-1 text-white/90">
            <li><FancyLink color="white" href="/terms-conditions">Terms & Conditions</FancyLink></li>
            <li><FancyLink color="white" href="/privacy-policy">Privacy Policy</FancyLink></li>
            <li><FancyLink color="white" href="/cancellation-policy">Cancellation Policy</FancyLink></li>
            <li><FancyLink color="white" href="/refund-return-policy">Return & Refund Policy</FancyLink></li>
            <li><FancyLink color="white" href="/shipping-policy">Shipping Policy</FancyLink></li>
            <li><FancyLink color="white" href="/faqs">FAQs</FancyLink></li>
          </ul> */}
        {/* </div> */}

        {/* Contact Info */}
        {/* <div className="text-sm text-white/90 md:col-span-2"> */}
          {/* <h3 className="text-lg font-semibold mb-4 text-white">Contact Us</h3>
          <ul className="space-y-4">
            <li className="flex items-center gap-3 cursor-pointer">
              <MdOutlineLocalPhone className="text-white w-5 h-5" />
              <span className="truncate">+91 1231231231</span>
            </li>
            <li className="flex items-center gap-3 cursor-pointer">
              <MdEmail className="text-white w-5 h-5" />
              <span className="truncate">info@smorientalrugs.com</span>
            </li> */}
            {/* <li className="flex items-start gap-3 cursor-pointer">
              <MdLocationPin className="text-white w-5 h-5 mt-1 shrink-0" />
              <span>
                <b>Showroom Address:</b><br/>
                Plot No. R3/4, Anand Vihar, Main Najafgarh Road, Uttam Nagar<br />
                Metro Pillar - 691, New Delhi - 110059
              </span>
            </li>
            <li className="flex items-start gap-3 cursor-pointer">
              <MdLocationPin className="text-white w-5 h-5 mt-1 shrink-0" />
              <span>
                <b>Showroom Address:</b><br/>
                69/6A, Main Rama Road, Najafgarh Road, Moti Nagar, New Delhi - 110015
              </span>
            </li> */}
            {/* <li className="flex items-start gap-3 cursor-pointer">
              <MdLocationPin className="text-white w-5 h-5 mt-1 shrink-0" />
              <span>
                <b>Office Address:</b><br/>
                Plot No. 2, 1st Floor, West Arihant Nagar, West Punjabi Bagh,<br />
                Punjabi Bagh, New Delhi, Delhi - 110026
              </span>
            </li> */}
            {/* <li className="flex items-start gap-3 cursor-pointer">
              <MdLocationPin className="text-white w-5 h-5 mt-1 shrink-0" />
              <span>
                <b>Warehouse Address:</b><br/>
                70/A30, Najafgarh Road, New Delhi<br />
                New Delhi, Delhi - 110015
              </span>
            </li> */}
          {/* </ul> */}
        {/* </div> */}

      </motion.div>

   

      {/* Bottom Bar */}
      <div className="max-w-full mx-auto flex flex-col sm:flex-row justify-center items-center text-white/90 text-sm gap-4">
       <FancyLink color="white" href="/terms-conditions">Terms & Conditions</FancyLink> | <FancyLink color="white" href="/privacy-policy">Privacy Policy</FancyLink> | <FancyLink color="white" href="/cancellation-policy">Cancellation Policy</FancyLink> | <FancyLink color="white" href="/refund-return-policy">Return & Refund Policy</FancyLink> | <FancyLink color="white" href="/shipping-policy">Shipping Policy</FancyLink>
       
        <div className="flex gap-2 text-xs">
          | <Link className="footer_anchor" href="https://www.facebook.com" target="_blank"><span className="cursor-pointer hover:text-white transition"><FaFacebookF /></span></Link> 
          <Link className="footer_anchor" href="https://www.linkedin.com" target="_blank"><span className="cursor-pointer hover:text-white transition"><FaLinkedinIn /></span></Link>
          <Link className="footer_anchor" href="https://www.instagram.com" target="_blank"><span className="cursor-pointer hover:text-white transition"><FaInstagram /></span></Link> | 
        </div>
         <p className="text-center sm:text-left">
          © 2025 SMORIENTALRUGS. All Rights Reserved.
        </p>
      </div>
    </footer>
  )
};

export default Footer;
