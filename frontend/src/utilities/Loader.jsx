"use client";
import React from 'react'
import { useSelector } from 'react-redux';
import logo from "../../public/assets/images/loading_gif.gif";
// import logo from "@/public/assets/images/logo.png"
import Image from 'next/image';

function ThreeDotLoader({
    size = 8,
    gap = 6,
    color = 'currentColor',
    speed = 750,
    ariaLabel = 'Loading',
    className = '',
}) {
    const style = {
        '--dot-size': `${size}px`,
        '--dot-gap': `${gap}px`,
        '--dot-color': color,
        '--dot-speed': `${speed}ms`,
    };

    return (
        React.createElement('div', {
            role: 'status',
            'aria-label': ariaLabel,
            className: `three-dot-loader inline-flex items-center ${className}`,
            style: style
        },
            React.createElement('span', { className: 'dot', 'aria-hidden': 'true' }),
            React.createElement('span', { className: 'dot', 'aria-hidden': 'true' }),
            React.createElement('span', { className: 'dot', 'aria-hidden': 'true' }),
            React.createElement('style', {
                dangerouslySetInnerHTML: {
                    __html: `
        .three-dot-loader {
          display: inline-flex;
          align-items: center;
          gap: var(--dot-gap);
          color: var(--dot-color);
        }
        .three-dot-loader .dot {
          width: var(--dot-size);
          height: var(--dot-size);
          background-color: currentColor;
          border-radius: 9999px;
          display: inline-block;
          transform: translateY(0);
          animation: three-dot-bounce var(--dot-speed) ease-in-out infinite;
        }
        .three-dot-loader .dot:nth-child(1) {
          animation-delay: calc(var(--dot-speed) * -0.32);
        }
        .three-dot-loader .dot:nth-child(2) {
          animation-delay: calc(var(--dot-speed) * -0.16);
        }
        .three-dot-loader .dot:nth-child(3) {
          animation-delay: 0ms;
        }
        @keyframes three-dot-bounce {
          0% { transform: translateY(0); opacity: 0.6; }
          30% { transform: translateY(-60%); opacity: 1; }
          60% { transform: translateY(0); opacity: 0.8; }
          100% { transform: translateY(0); opacity: 0.6; }
        }
      ` }
            })
        )
    );
};

const Loader = () => {
    const loading = useSelector(state => state?.loader_data?.loading);

    return loading ? (
        <div
            //  style={{ backgroundColor: "rgba(0,0,0,0.1)" }}
            className="fixed z-[1002] bg-white flex flex-col gap-4 justify-center items-center h-screen w-full left-0 top-0 light-0 ">
            <Image
                src={logo}
                alt='hjsdfsdf'
                width={1000}
                height={1000}
                className='w-[80px] h-auto'
            />
            <ThreeDotLoader />
            {/* <div className="w-7 h-7 border-4 border-black-500 border-dashed rounded-full animate-spin"></div> */}
        </div>
    ) : <></>;
}
export default Loader