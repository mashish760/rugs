"use client";
import { motion } from "framer-motion";

const MotionHover = ({
    type: Tag = "h6",
    color = "#fff",
    children,
    className,
    ...props
}) => {
    return (
        <motion.div
            whileHover={{ scale: 1.1, color: color }}
            className={className}
            {...props}
        >
            <Tag className="inline-block">{children}</Tag>
        </motion.div>
    );
};

export default MotionHover;
