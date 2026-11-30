import React from "react";
import { motion } from "framer-motion";

const MotionHover = ({ type = "h6", children, className, ...props }) => {
  const Tag = type;

  return (
    <motion.div
      className={className}
      whileHover={{ scale: 1.1, color: "#333" }}
      {...props}
    >
      <Tag>{children}</Tag>
    </motion.div>
  );
};

export default MotionHover;
