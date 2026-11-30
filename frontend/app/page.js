import Footer from "../src/components/footer";
import Header from "../src/components/header";
import HomeSection from "../src/components/home-section";

export const metadata = {
  title: "SMORIENTALRUGS",
  description: "SM Oriental Rugs - Carpets",
};

export default function Home() {
  return (
    <div className="relative bg-transparent ">
      <HomeSection />
    </div>
  );
}
