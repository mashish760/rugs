import { Tabs, TabList, Tab, TabPanel } from "react-tabs";
import "react-tabs/style/react-tabs.css"; // Default styles
import MotionComp from "../../sharedComponents/MotionComp";
import CtaSection from "../../components/CtaSection";
import GridSection from "../../components/GridSection";
import CarouselSection from "../../components/CarouselSection";
import HeroSection from "../../components/HeroSection";
import SelectProduct from "../../components/SelectProduct";
import ShopByBrand from "../../components/ShopByBrand";
import BannerImageSection from "../../components/BannerImageSection";
import ContentWithLogos from "../../components/ContentWithLogos";
// Custom styles for horizontal tabs
const customStyles = {
  tabList: {},
  tab: {
    cursor: "pointer",
    // background : '#E8E8E8' ,
    borderRadius: "1.5rem",
    borderBottom: "2px solid transparent",
    marginRight: "10px",
    transition: "border-bottom 0.3s ease",
  },
  activeTab: {
    fontWeight: "bold",
    background: "black",
    color: "white",
  },
  panel: {
    paddingTop: "15px",
    textAlign: "Start",
  },
};

// Custom Tab Component
const CustomTab = ({ children, selected, ...otherProps }) => (
  <Tab
    style={{
      ...customStyles.tab,
      ...(selected ? customStyles.activeTab : {}),
    }}
    {...otherProps}
  >
    {children}
  </Tab>
);

CustomTab.tabsRole = "Tab"; // Required for react-tabs

const App = () => (
  <div className="w-full py-6 px-6 flex flex-col">
    {/* Header Section */}
    <div className="w-full flex md:flex-row flex-col justify-between md:items-center mb-6 mt-2 gap-2">
      <MotionComp
        direction="left"
        className="text-textPri font-bold text-[18px]"
      >
        <div className="flex flex-row justify-end align-middle items-center gap-2">
          <h1>Home Page</h1>
        </div>
      </MotionComp>
    </div>

    {/* Tabs Section */}
    <Tabs>
      <TabList
        className="flex justify-start border-b-2 pb-4 w-full overflow-auto sm:w-100 sm:overflow-auto"
        style={customStyles.tabList}
      >
        {/* <CustomTab className="gray-button">Tabs</CustomTab> */}
        <CustomTab className="gray-button">Hero Section</CustomTab>
        {/* <CustomTab className="gray-button"> Content wth Logos</CustomTab> */}

        {/* <CustomTab className="gray-button">Featured Products</CustomTab> */}
        <CustomTab className="gray-button"> Top Selling Items</CustomTab>
        {/* <CustomTab className="gray-button"> Trending Products</CustomTab> */}
        <CustomTab className="gray-button"> Shop By Brand</CustomTab>
        <CustomTab className="gray-button">Shop By Category</CustomTab>
        {/* <CustomTab className="gray-button"> Shop By Brand</CustomTab> */}
      </TabList>
      {/* <TabPanel style={customStyles.panel}><TabsSectionHome /></TabPanel> */}

      <TabPanel style={customStyles.panel}>
        <HeroSection />
      </TabPanel>
      {/* <TabPanel style={customStyles.panel}>
        <CarouselSection />
      </TabPanel> */}
      {/* <TabPanel style={customStyles.panel}>
        <CarouselSection />
      </TabPanel> */}
      <TabPanel style={customStyles.panel}>
        <SelectProduct />
      </TabPanel>

      {/* <TabPanel style={customStyles.panel}> */}
      {/* <CtaSection /> */}

      {/* </TabPanel> */}
      {/* <TabPanel style={customStyles.panel}>
        <GridSection />
      </TabPanel> */}
      <TabPanel style={customStyles.panel}>
        <ShopByBrand type={"brand"} />
      </TabPanel>
      <TabPanel style={customStyles.panel}>
        <ShopByBrand type={"category"} />
      </TabPanel>
    </Tabs>
  </div>
);

export default App;
