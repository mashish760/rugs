import React, { useEffect } from "react";
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import Dashboard from "../../pages/Dashboard";
import Layout from "../Layout";
import ProductEdit from "../../pages/ProductEdit";
import PagesAdmin from "../../pages/PagesAdmin";
import Shipping from "../../pages/Shipping";
import Products from "../../pages/Products";
import AddProduct from "../../pages/AddProduct";
import FailedOrderLogs from "../../pages/FailedOrderLogs";
import EditProduct from "../../pages/EditProduct";
import ReturnDeliverySetting from "../../pages/ReturnDeliverySetting";
import ShippingPartnerMaster from "../../pages/ShippingPartnerMaster";
import ViewFailedorder from "../../pages/ViewFailedorder";
import AllCollections from "../../pages/AllCategories";
import CreateCollection from "../../pages/CreateCollection";
import EditCollection from "../../pages/EditCollection";
import TaxesPage from "../../pages/TaxesPage";
import AllSubCategories from "../../pages/AllSubCategories";
import AddSubCategory from "../../pages/AddSubCategory";
import ProductSpecification from "../../pages/ProductSpecification";
import ProductSpecialityPage from "../../pages/ProductSpecialityPage";
import UpdateSubCategory from "../../pages/AddSubCategory/UpdateSubCategory";
import InventoryComp from "../../pages/InventoryComp";
import B2bList from "../../pages/B2bList";
import B2bListEnquiry from "../../pages/B2bListEnquiry";
import ProductVarients from "../../pages/InventoryComp/ProductVarients";
import ColorComp from "../../pages/ColorComp";
import RolesPermission from "../../pages/RolesPermission";
import SizeComp from "../../pages/SizeComp";
import ViewCustomer from "../../pages/ViewCustomer";
import Attributes from "../../pages/Attributes";
import AddPage from "../../pages/AddPage";
import BrandSetting from "../../pages/BrandSetting";
import AddOrders from "../../pages/AddOrders";
import ReturnOrders from "../../pages/ReturnOrders";
import CreateOrders from "../../pages/CreateOrders";
import AbandonedCheckouts from "../../pages/AbandonedCheckouts";
import ContentMenus from "../../pages/ContentMenus";
import ContentFiles from "../../pages/ContentFiles";
import ColorAttribute from "../../pages/ColorAttribute";
import CustomerSection from "../../pages/CustomerSection";
import Wishlist from "../../pages/Wishlist";
import ShoppingCart from "../../pages/ShoppingCart/ShoppingCart";
import AddCustomer from "../../pages/AddCustomer";
import AddReview from "../../pages/AddReview";
import Refunds from "../../pages/Refunds";
import BlogPost from "../../pages/BlogPost";
import ViewGiftCardComp from "../../pages/ViewGiftCardComp";
import TagsSection from "../../pages/TagsSection";
import CreateGiftCard from "../../pages/CreateGiftCard";
import CreateGiftCardComp from "../../pages/CreateGiftCardComp";
import Staff from "../../pages/Staff";
import Tabmaster from "../../pages/TabMaster";
// import ContentMenus from "../../pages/ContentMenus";
import GiftCard from "../../pages/GiftCard";
import MenuPage from "../../pages/MenuPage";
import AddStaff from "../../pages/AddStaff";
import CreateBlog from "../../pages/CreateBlog";
import Homepage from "../../pages/Homepage";
import Wallet from "../../pages/Wallet";
import CoinManagement from "../../pages/CoinManagement";
import CreateMenu from "../../pages/CreateMenu";
import { Discount } from "@mui/icons-material";
import Permission from "../../pages/Permission";
import MenuCreate from "../../pages/MenuCreate";
import ReviewSection from "../../pages/ReviewSection";
import TagsAttribute from "../../pages/TagsAttribute";
import LevelManagement from "../../pages/LevelManagement";
import LevelWithProduct from "../../pages/LevelManagement/LevelWithProduct";
import DiscountTab from "../../pages/DiscountTab";
import Currency from "../../pages/Currency";
import PaymentMethods from "../../pages/PaymentMethods";
import HsnCode from "../../pages/HsnCode";
import Warehouse from "../../pages/Warehouse";
import DiscountPage from "../../pages/DiscountPage";
import OrderView from "../../pages/OrderView";
import SegmentsCustomer from "../../pages/SegmentsCustomer";
import PurchaseSegment from "../../pages/PurchaseSegment";
import SalesReport from "../../pages/SalesReports";
import CustomerReport from "../../pages/CustomerReport";
import OrderReport from "../../pages/OrderReport";
import ProductPerformanceReport from "../../pages/ProductPerformanceReport";
import ReturnAndRefundReport from "../../pages/ReturnAndRefundReport";
import SubscriptionReport from "../../pages/SubscriptionReport";
import RefundReport from "../../pages/RefundReport";
import SetPriority from "../../components/SetPriority";

import SEOMaster from "../../pages/SEO";
import Brand from "../../pages/Brand";

function AuthenticatedRoutes() {
  const navigate = useNavigate();
  const isAuthenticated =
    JSON.parse(localStorage.getItem("isAuthenticated")) || false;
  useEffect(() => {
    localStorage.setItem("isAuthenticated", JSON.stringify(isAuthenticated));
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <Layout>
      <Routes>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/" element={<Dashboard />} />
        <Route path="/color" element={<ColorAttribute />} />
        <Route path="/tab-master" element={<Tabmaster />} />
        <Route path="/failed-order" element={<FailedOrderLogs />} />
        <Route path="/discount-detail" element={<DiscountTab />} />
        <Route path="/shipping" element={<Shipping />} />
        <Route path="/create-blog" element={<CreateBlog />} />
        <Route path="/taxes" element={<TaxesPage />} />
        <Route path="/add-page" element={<AddPage />} />
        <Route path="/product-speciality" element={<ProductSpecialityPage />} />
        <Route path="/refunds" element={<Refunds />} />
        <Route path="/wallet" element={<Wallet />} />
        <Route path="/pages" element={<PagesAdmin />} />
        <Route path="/blog" element={<BlogPost />} />

        <Route
          path="/add-product-speciality"
          element={<ProductSpecification />}
        />
        <Route
          path="/edit-product-speciality"
          element={<ProductSpecification />}
        />
        <Route path="/brand/company-setting" element={<BrandSetting />} />
        <Route path="/products" element={<Products />} />
        <Route path="/coin-management" element={<CoinManagement />} />
        <Route path="/discount" element={<DiscountPage />} />
        <Route path="/gift-card-comp" element={<CreateGiftCardComp />} />
        <Route path="/gifts" element={<GiftCard />} />
        <Route path="/add-reviews" element={<AddReview />} />
        <Route path="/staff" element={<Staff />} />
        <Route path="/view-gift-card" element={<ViewGiftCardComp />} />
        <Route path="/reviews" element={<ReviewSection />} />
        <Route path="/wishlist" element={<Wishlist />} />
        <Route path="/add-product" element={<AddProduct />} />
        <Route path="/gift-card-products" element={<CreateGiftCard />} />
        <Route path="/home-page" element={<Homepage />} />
        <Route path="/tags" element={<TagsAttribute />} />
        <Route path="/level-management" element={<LevelManagement />} />
        <Route
          path="/level-product-management"
          element={<LevelWithProduct />}
        />
        <Route path="/shipping-partner" element={<ShippingPartnerMaster />} />
        <Route path="/edit-product/:id" element={<ProductEdit />} />
        <Route path="/menus" element={<MenuPage />} />
        <Route path="/category" element={<AllCollections />} />
        <Route path="/customerSection" element={<CustomerSection />} />
        <Route path="/abandoned-checkouts" element={<AbandonedCheckouts />} />
        <Route path="/inventory" element={<InventoryComp />} />
        <Route path="/b2b-list" element={<B2bListEnquiry />} />
        <Route path="/b2b-users" element={<B2bList />} />
        <Route path="/inventory/:id" element={<ProductVarients />} />
        <Route path="/menu" element={<ContentMenus />} />
        <Route path="/add-staff" element={<AddStaff />} />
        <Route path="/menus" element={<ContentMenus />} />
        <Route path="/purchase" element={<PurchaseSegment />} />
        <Route path="/customer-details/:id" element={<ViewCustomer />} />
        <Route path="/view-order/:id" element={<OrderView />} />
        <Route path="/create-menu" element={<MenuCreate />} />
        <Route path="/roles-permission" element={<RolesPermission />} />
        <Route path="/view-failed-order" element={<ViewFailedorder />} />
        <Route path="/permission" element={<Permission />} />
        {/* <Route path="/color" element={<ColorComp />} /> */}
        <Route path="/customer" element={<CustomerSection />} />
        <Route path="/create-orders" element={<CreateOrders />} />
        <Route path="/size" element={<SizeComp />} />
        <Route path="/attributes" element={<Attributes />} />
        <Route path="cart" element={<ShoppingCart />} />
        <Route path="/files" element={<ContentFiles />} />
        <Route path="/segments" element={<SegmentsCustomer />} />
        <Route path="/currency" element={<Currency />} />
        <Route path="/payment-method" element={<PaymentMethods />} />
        <Route path="/orders" element={<AddOrders />} />
        <Route path="/Return" element={<ReturnOrders />} />
        <Route
          path="/return-refund-setting"
          element={<ReturnDeliverySetting />}
        />
        <Route path="/create-category" element={<CreateCollection />} />
        <Route path="/edit-category/:id" element={<EditCollection />} />
        <Route path="/sub-category" element={<AllSubCategories />} />
        <Route path="/add-customer" element={<AddCustomer />} />
        <Route path="/edit-customer" element={<AddCustomer />} />
        <Route path="/add-sub-category" element={<AddSubCategory />} />
        <Route path="/update-category/:id" element={<UpdateSubCategory />} />
        <Route path="/hsn-code" element={<HsnCode />} />
        <Route path="/warehouse" element={<Warehouse />} />
        <Route path="/sales-report" element={<SalesReport />} />
        <Route path="/customer-report" element={<CustomerReport />} />
        <Route path="/order-report" element={<OrderReport />} />
        <Route
          path="/product-performance-report"
          element={<ProductPerformanceReport />}
        />
        <Route path="/return-report" element={<ReturnAndRefundReport />} />
        <Route path="/subscription-report" element={<SubscriptionReport />} />
        <Route path="/refund-report" element={<RefundReport />} />
        <Route path="/seo-master" element={<SEOMaster />} />
        <Route path="/set-priority" element={<SetPriority />} />
        <Route path="/brand" element={<Brand />} />
      </Routes>
    </Layout>
  );
}

export default AuthenticatedRoutes;
