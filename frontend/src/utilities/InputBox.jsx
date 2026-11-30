"use client";
import React from 'react';

import { useState } from "react";
// import { FaRegEye, FaRegEyeSlash } from "react-ic";
// import eye_on from "@/public/assets/Images/view.png";
// import eye_off from "@/public/assets/Images/hide.png";
import Image from 'next/image';

function FloatingInput({
    onKeyPress,
    type = "text",
    value = '',
    onChange,
    placeholder = "Enter here..",
    style_obj = {},
    onFocus,
    onFocusOut,
    error
}) {
    const [isFocused, setIsFocused] = useState(false);

    const isActive = isFocused || value;

    return (
        <div className="relative w-full">
            <input
                onKeyDown={onKeyPress}
                type={type}
                value={value}
                onFocus={() => {
                    setIsFocused(true);
                    if (onFocus) {
                        onFocus();
                    }
                }}
                onBlur={() => {
                    setIsFocused(false)

                    if (onFocusOut) {
                        onFocusOut();
                    }
                }}
                onChange={(e) => onChange?.(e)}
                className={`peer w-full px-2 py-3 border border-[${(error ? 'red' : '#ccc')}] rounded-sm 
                   focus:outline-none focus:ring-0.5 focus:ring-gray-100
                   font-avenir text-[16px] text-primary bg-[transparent]`}
                style={style_obj}
            />
            <label
                className={`
          absolute left-3 top-1/2 transform -translate-y-1/2
          transition-all duration-200 uppercase text-[13px]  
          text-gray-400 pointer-events-none
          ${isActive ? ' hidden' : ''}
        `}
            //   ${isActive ? ' top-[-0px] px-1 text-sm text-gray-500' : ''}

            >
                {placeholder}
            </label>
        </div>
    );
}


const InputBox = ({
    onKeyPress,
    error,
    label,
    suffix,
    prefix,
    value,
    onChange,
    type,
    placeholder,
    style,
    cont_style,
    onFocus,
    onFocusOut
}) => {
    const style_obj = style || {};
    const cont_style_obj = cont_style || {};
    const [password_on, setpassword_on] = useState(false);

    return (
        <div style={{
            width: "100%",
            position: "relative",
            paddingBottom: "15px",
            ...cont_style_obj
        }}>
            {prefix || null}

            {/* Floating Label Wrapper */}
            <div className="relative w-full">

                {/* Floating Label */}
                <div
                    className={`
                        absolute left-3 bg-white z-[1] transition-all duration-200 
                        pointer-events-none 
                        text-gray-400 
                        ${value ? "-top-2 text-xs" : "top-3 text-base"}
                         group-focus-within:-top-2 group-focus-within:text-xs
                    `}
                >
                    {placeholder}
                </div>

                <FloatingInput
                    onKeyPress={onKeyPress || null}
                    type={(password_on ? "text" : type) || "text"}
                    value={value || ""}
                    placeholder={""} 
                    className="group flex-grow px-6 py-[10px] border-[#2C3318] 
                        rounded-sm focus:outline-none focus:ring-0 font-avenir 
                        text-[16px] text-primary w-full"
                    style_obj={style_obj}
                    onChange={onChange}
                    onFocus={onFocus || null}
                    onFocusOut={onFocusOut || null}
                    error={error || null}
                />
            </div>

            {suffix && (
                <div style={{ position: "absolute", right: "0px", top: "18%" }}>
                    {suffix}
                </div>
            )}

            {type == "password" && (
                <div
                    style={{
                        position: "absolute",
                        right: "10px",
                        top: "37%",
                        cursor: "pointer"
                    }}
                    onClick={() => setpassword_on(!password_on)}
                >
                </div>
            )}

            {error && (
                <div
                    style={{
                        position: "absolute",
                        left: "0px",
                        bottom: "-7px"
                    }}
                    className="mt-2 text-xs text-[red]"
                >
                    {error}
                </div>
            )}
        </div>
    );
};

export default InputBox