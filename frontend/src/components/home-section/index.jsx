import BrandCarousel from "./BrandCarousel";
import CategoryGrid from "./CategoryGrid";
import HeroSection from "./HeroSection";
import LEDProductList from "./LEDProductList";
import OfferCards from "./OfferCards";
import SpecialOffer from "./TopSelling";
import FanProductList from "./FanProductList";
// import PromoBanner from "./PromoBanner";

export default function HomeSection() {
  return (
    <>
      <HeroSection />
      <BrandCarousel homeapi={'api/v1/homepage/ShopByBrand'}/>
      <CategoryGrid homeapi={'api/v1/homepage/ShopByCategory'}/>
      <LEDProductList />
      <OfferCards />
      <SpecialOffer />
      {/* <PromoBanner /> */}
      <FanProductList />
    </>
  );
}
