import { Tabs, Tab, TabPanel } from "react-tabs";
import "react-tabs/style/react-tabs.css"; // Default styles
import MotionComp from "../../sharedComponents/MotionComp";
import AmountOffDiscount from "../../components/AmountOffDiscount";
import BogoDiscount from "../../components/BogoDiscount";
import AmountOffProducts from "../../components/AmountOffProducts";
import FreeShipping from "../../components/FreeShipping";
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
    padding: "15px",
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

const DiscountTab = () => (
  <div className="w-full py-6 px-6 flex flex-col">
    {/* Header Section */}
    <div className="w-full flex md:flex-row flex-col justify-between md:items-center mb-6 mt-2 gap-2">
      <MotionComp
        direction="left"
        className="text-textPri font-bold text-[18px]"
      >
        <div className="flex flex-row justify-end items-center gap-0">
          <h1>Coupon Details</h1>
        </div>
      </MotionComp>
    </div>

    {/* Tabs Section */}
    <Tabs>
      {/*<TabList className="flex justify-start border-b-2 pb-4 w-full overflow-auto sm:w-100 sm:overflow-auto" style={customStyles.tabList}>
         <CustomTab className="gray-button">Amount off products</CustomTab>
        <CustomTab className="gray-button"> Buy X get Y</CustomTab>
        <CustomTab className="gray-button"> Amount off order</CustomTab>

        <CustomTab className="gray-button">Free Shipping</CustomTab>
        <CustomTab className="gray-button"> Quantity X order Discount</CustomTab>

      </TabList>*/}

      <TabPanel style={customStyles.panel}>
        <AmountOffDiscount />
      </TabPanel>
      <TabPanel style={customStyles.panel}>
        <BogoDiscount />
      </TabPanel>
      <TabPanel style={customStyles.panel}>
        <AmountOffProducts />
      </TabPanel>
      <TabPanel style={customStyles.panel}>
        <FreeShipping />
      </TabPanel>

      <TabPanel style={customStyles.panel}>Content for Tab 5</TabPanel>
    </Tabs>
  </div>
);

export default DiscountTab;
