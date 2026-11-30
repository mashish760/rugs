"use client";

import Image from "next/image";
import React from "react";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import Typewriter from "typewriter-effect";
import { useRouter } from "next/navigation";
import { IoChevronBack, IoChevronForward } from "react-icons/io5";

/* ---------------- Custom Arrow Components ---------------- */

function NextArrow({ onClick }) {
  return (
    <button
      onClick={onClick}
      aria-label="Next slide"
      className="
        absolute right-6 top-1/2 -translate-y-1/2 z-20
        w-11 h-11 md:w-12 md:h-12
        rounded-full
        hidden sm:flex items-center justify-center
        cursor-pointer

        bg-white/10 backdrop-blur-md
        border border-white/20
        text-white

        shadow-lg shadow-black/30

        transition-all duration-300 ease-out
        hover:bg-white/20
        hover:scale-110
        hover:shadow-xl hover:shadow-black/40
        active:scale-95

    "
    >
      <IoChevronForward
        size={22}
        className="transition-transform duration-300 group-hover:translate-x-0.5"
      />
    </button>
  );
}

function PrevArrow({ onClick }) {
  return (
    <button
      onClick={onClick}
      aria-label="Next slide"
      className="
        absolute left-6 top-1/2 -translate-y-1/2 z-20
        w-11 h-11 md:w-12 md:h-12
        rounded-full
        hidden sm:flex items-center justify-center
        cursor-pointer

        bg-white/10 backdrop-blur-md
        border border-white/20
        text-white

        shadow-lg shadow-black/30

        transition-all duration-300 ease-out
        hover:bg-white/20
        hover:scale-110
        hover:shadow-xl hover:shadow-black/40
        active:scale-95
    "
    >
      <IoChevronBack
        size={22}
        className="transition-transform duration-300 group-hover:translate-x-0.5"
      />
    </button>
  );
}

/* ---------------- Hero Slider ---------------- */

export default function HeroSlider({ hero_data = [] }) {
  const router = useRouter();

  const settings = {
    dots: true,
    arrows: true,
    infinite: true,
    speed: 600,
    slidesToShow: 1,
    slidesToScroll: 1,
    swipe: true,
    swipeToSlide: true,
    touchMove: true,
    // autoScroll:true,
    draggable: true,
    autoplay: true,
    autoplaySpeed: 5000,
    nextArrow: <NextArrow />,
    prevArrow: <PrevArrow />,
  };

  return (
    <div className="relative w-full overflow-hidden">
      <Slider {...settings}>
        {hero_data.map((el, index) => {
          const r_words = el?.rotating_words;

          return (
            <div
              key={index}
              className="relative cursor-pointer"
              onClick={() => {
                if (!el?.heading && el?.button_url) {
                  router.push(el.button_url);
                }
              }}
            >
              {/* Background Image */}
              <Image
                src={el?.banner_media_ids?.[0]?.file}
                alt={el?.banner_media_ids?.[0]?.name || "Banner"}
                width={1600}
                height={900}
                priority
                className="w-full h-auto max-h-[100vh] object-cover"
              />

              {/* Content Overlay */}
              {el?.heading && (
                <div className="absolute inset-0 z-10 flex items-center">
                  <div className="px-6 md:px-16 max-w-3xl text-white space-y-4">
                    <h2 className="text-2xl md:text-5xl font-semibold leading-tight">
                      {el.heading}
                      <br />
                      {r_words && (
                        <Typewriter
                          onInit={(typewriter) => {
                            const baseColor = "var(--base-color)";
                            const words = JSON.parse(r_words || "[]");

                            const styled = (w) =>
                              `<strong><span style="color:${baseColor}">${w}</span></strong>`;

                            const loop = () => {
                              const validWords = Array.isArray(words)
                                ? words.filter(
                                    (word) =>
                                      typeof word === "string" &&
                                      word.trim() !== "",
                                  )
                                : [];
                              validWords.forEach((word) => {
                                typewriter
                                  .typeString(styled(word))
                                  .pauseFor(1200)
                                  .deleteAll();
                              });
                              typewriter.start();
                            };

                            loop();
                          }}
                          options={{
                            loop: true,
                            delay: 70,
                            deleteSpeed: 40,
                            cursor: "_",
                            html: true,
                          }}
                        />
                      )}
                    </h2>

                    {el?.description && (
                      <div
                        className="text-sm md:text-base text-gray-200 max-w-xl"
                        dangerouslySetInnerHTML={{
                          __html: el.description,
                        }}
                      />
                    )}

                    {el?.button_text && el?.button_url && (
                      <button
                        onClick={() => router.push(el.button_url)}
                        className="mt-4 bg-[var(--base-color)]
                                                           hover:bg-[var(--base-color-hover)]
                                                           px-6 py-3 rounded-md text-white
                                                           transition"
                      >
                        {el.button_text}
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </Slider>
    </div>
  );
}
