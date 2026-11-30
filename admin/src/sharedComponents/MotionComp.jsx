import React from "react";
import { motion } from "framer-motion";
import { DefaultVariantsObj } from "../constant";

const MotionComp = ({
  type = "h6",
  children,
  className,
  variants = DefaultVariantsObj["one"],
  direction = null,
  ...props
}) => {
  const Tag = type;
  const getDirectionVariant = (direction) => {
    const distance = 40; // distance for animation
    switch (direction) {
      case "top":
        return {
          hidden: { opacity: 0, y: -distance },
          visible: {
            opacity: 1,
            y: 0,
            transition: { duration: 1, ease: "easeOut" },
          },
        };
      case "bottom":
        return {
          hidden: { opacity: 0, y: distance },
          visible: {
            opacity: 1,
            y: 0,
            transition: { duration: 1, ease: "easeOut" },
          },
        };
      case "left":
        return {
          hidden: { opacity: 0, x: -distance },
          visible: {
            opacity: 1,
            x: 0,
            transition: { duration: 1, ease: "easeOut" },
          },
        };
      case "right":
        return {
          hidden: { opacity: 0, x: distance },
          visible: {
            opacity: 1,
            x: 0,
            transition: { duration: 1, ease: "easeOut" },
          },
        };
      default:
        return DefaultVariantsObj["one"];
    }
  };
  return (
    <motion.div
      whileInView={"visible"}
      initial={"hidden"}
      viewport={{ once: false, amount: 0.2 }}
      variants={direction ? getDirectionVariant(direction) : variants}
      className={className}
      {...props}
    >
      <Tag>{children}</Tag>
    </motion.div>
  );
};

export default MotionComp;
