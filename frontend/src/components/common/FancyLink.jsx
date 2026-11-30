import Link from "next/link";

const FancyLink = ({ href, children, color, customStyle, prefetch = false }) => (
  <Link href={href} prefetch={prefetch}>
    <span
      className={`${customStyle} relative text-${color} font-avenir after:absolute after:bottom-0 after:left-0 after:h-[1px] after:w-0 after:bg-${color} after:transition-all after:duration-300 hover:after:w-full hover:after:bg-${color} cursor-pointer`}
    >
      {children}
    </span>
  </Link>
);

export default FancyLink;
