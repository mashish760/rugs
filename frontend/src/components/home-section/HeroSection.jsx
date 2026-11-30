"use client";
import { useAxios } from "../../apis/index";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Typewriter from "typewriter-effect";
import mute_icon from "../../../public/assets/images/mute.png";
import unmute_icon from "../../../public/assets/images/unmute.png";
import HeroSlider from "./HeroSlider";

const HeroSection = () => {
  const router = useRouter();
  const [hero_data, sethero_data] = useState({})
  const { data, loading, error } = useAxios({ url: "api/v1/homepage/Hero" });

  useEffect(() => {
    sethero_data(data?.data);
  }, [data]);


  const r_words = hero_data?.rotating_words;
  // const r_words = hero_data?.rotating_words ? JSON.parse(JSON.parse(hero_data?.rotating_words)):[]


  if (loading || error) return <div></div>;

  console.log("test------",hero_data)
  return (
    <section
      className="relative bg-fixed bg-center bg-no-repeat bg-cover text-white  flex items-center"
    >
      {
        ((hero_data?.length > 0) && (hero_data[0]?.banner_style == 'Video')) &&
        <>
          <div
            style={{
              position: "absolute",
              bottom: "20px",
              right: "20px",
              zIndex: 1001,
              cursor: "pointer",
              padding: "8px",
              border: "1px solid #fff",
              borderRadius: "50%"
            }}
          >
            {
              mute &&
              <Image
                src={mute_icon}
                onClick={() => {
                  setmute(!mute);
                }}
                style={{
                  height: "20px",
                  width: "20px",

                }}
                alt="mute"
              />
            }
            {
              !mute &&
              <Image
                onClick={() => {
                  setmute(!mute);
                }}
                src={unmute_icon}
                style={{
                  height: "20px",
                  width: "20px",
                }}
                alt="unmute"
              />
            }
          </div>

          <div className="absolute inset-x-0 top-0 z-10 h-[92vh] w-full overflow-hidden">
            <video
              autoPlay={true}
              loop={true}
              muted={mute}
              playsInline={true}
              className="w-full h-full object-cover object-center"
              // src="/assets/video/DBRAMANTEVIDEOLowRes.mp4"
              src={hero_data?.banner_media_ids[0]?.file}
              poster="/images/hero-fallback.jpg"
              style={{
                objectFit: 'cover',
                objectPosition: 'center center',
                height: '120%',
                width: '100%',
                marginTop: "-40px"
              }}
            >
              Your browser does not support the video tag.
            </video>
          </div>
        </>
      }
      {
        ((hero_data?.length > 0) && (hero_data[0]?.banner_style == 'Image')) &&
        <HeroSlider hero_data={hero_data} />
      }
      {/* {
        hero_data?.banner_style == 'Image' &&
        <HeroSlider hero_data={hero_data} />
      } */}



    </section>
  );
};

export default HeroSection;
