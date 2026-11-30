const getEnvironment = () => {
  const hostname = window.location.hostname;
  if (hostname?.startsWith("uat.")) {
    return "uat";
  } else if (hostname?.startsWith("partner.")) {
    return "live";
  } else {
    return "uat";
  }
};
export const LIVE_API_URL = process.env.REACT_APP_LIVE_API_URL;
export const UAT_API_URL = process.env.REACT_APP_UAT_API_URL;
export const API_KEY = process.env.REACT_APP_API_KEY;
export const CRYPTO_PUBLIC_KEY = process.env.REACT_APP_CRYPTO_PUBLIC_KEY;
export const SOCKET_SECRET_ID = process.env.REACT_APP_SOCKET_SECRET_ID;
// console.log("sad", UAT_API_URL);

export const baseUrl = getEnvironment() === "uat" ? UAT_API_URL : LIVE_API_URL;
export const env = getEnvironment();
export const loginApi = `${baseUrl}/admin/login`;
export const uploadImageApi = `${baseUrl}/admin/media/create`;
export const imageListApi = `${baseUrl}/admin/media`;
export const deleteMediaApi = `${baseUrl}/admin/media/delete-multiple-image`;
export const createCategoryApi = `${baseUrl}/admin/category/create`;
export const categoryListApi = `${baseUrl}/admin/category`;
export const changeCatStatusApi = `${baseUrl}/admin/category/change-status`;
export const createAttributeApi = `${baseUrl}/admin/attribute/create`;
export const updateAttributeApi = `${baseUrl}/admin/attribute/update`;
export const attributeListApi = `${baseUrl}/admin/attribute`;
export const createTagApi = `${baseUrl}/admin/tag/create`;
export const tagListApi = `${baseUrl}/admin/tag`;
export const updateTagApi = `${baseUrl}/admin/tag/update`;
export const levelManagementCreateApi = `${baseUrl}/admin/level-management/create`;
export const levelManagementListApi = `${baseUrl}/admin/level-management`;
export const updateLevelManagementApi = `${baseUrl}/admin/level-management/update`;
export const colorListApi = `${baseUrl}/admin/color`;
export const createColorApi = `${baseUrl}/admin/color/create`;
export const updateColorApi = `${baseUrl}/admin/color/update`;
export const createProductApi = `${baseUrl}/admin/product/create`;
export const createProductBulkApi = `${baseUrl}/admin/product/create-bulk`;
export const productListApi = `${baseUrl}/admin/product`;
export const setProductPriorityAPI = `${baseUrl}/admin/product/set-product-priority`;
export const viewProductApi = `${baseUrl}/admin/product/view`;
export const updateProductApi = `${baseUrl}/admin/product/update`;
export const changeProductStatusApi = `${baseUrl}/admin/product/change-status`;
export const orderListApi = `${baseUrl}/admin/orders`;
export const categoryRevenueListApi = `${baseUrl}/order/category-revenue-list`;
export const viewCategoryApi = `${baseUrl}/admin/category/view`;
export const updateCategoryApi = `${baseUrl}/admin/category/update`;
export const mainCategoryListApi = `${baseUrl}/admin/category/main-category`;
export const userListApi = `${baseUrl}/admin/user`;
export const createUserApi = `${baseUrl}/admin/user/create`;
export const updateUserApi = `${baseUrl}/admin/user/update`;
export const sserChangeStatusApi = `${baseUrl}/admin/user/change-status`;
export const createUserAddressApi = `${baseUrl}/admin/user-address/create`;
export const updateAddressApi = `${baseUrl}/admin/user-address/update`;
export const countryListApi = `${baseUrl}/admin/country-list`;
export const stateListApi = `${baseUrl}/admin/state-list`;
export const cityListApi = `${baseUrl}/admin/city-list`;
export const createFeatureApi = `${baseUrl}/admin/feature/create`;
export const updateFeatureApi = `${baseUrl}/admin/feature/update`;
export const deleteFeatureApi = `${baseUrl}/admin/feature/delete`;
export const featureListApi = `${baseUrl}/admin/feature/view`;
export const productsFromCategoryApi = `${baseUrl}/admin/feature/products-from-category`;
export const homeCreateOrUpdateApi = `${baseUrl}/admin/homepage/create-or-update`;
export const homepageViewApi = `${baseUrl}/admin/homepage/view`;
export const homepageChangeStatusApi = `${baseUrl}/admin/homepage/toggle-status`;
export const homepageDeleteApi = `${baseUrl}/admin/homepage/delete`;
export const hotListApi = `${baseUrl}/admin/hot-list`;
export const pageListApi = `${baseUrl}/admin/page`;
export const createPageApi = `${baseUrl}/admin/page/create`;
export const updatePageApi = `${baseUrl}/admin/page/update`;
export const deletePageApi = `${baseUrl}/admin/page/delete`;
export const createCurrencyApi = `${baseUrl}/admin/currency/create`;
export const updateCurrencyApi = `${baseUrl}/admin/currency/update`;
export const currencyListApi = `${baseUrl}/admin/currency`;
export const deleteCurrencyApi = `${baseUrl}/admin/currency/delete`;
export const setDefaultCurrencyApi = `${baseUrl}/admin/currency/set-default`;
export const viewGlobalTaxApi = `${baseUrl}/admin/taxes/global`;
export const globalCreateOrUpdateApi = `${baseUrl}/admin/taxes/global/create-or-update`;
export const productTaxCreateOrUpdateApi = `${baseUrl}/admin/taxes/hsn/create-or-update`;
export const productTaxListApi = `${baseUrl}/admin/taxes/hsn`;
export const productTaxStatusApi = `${baseUrl}/admin/taxes/hsn/toggle-status`;
export const shippingListChargesAPI = `${baseUrl}/admin/shipping-charges`;
export const createShippingChargesAPI = `${baseUrl}/admin/shipping-charges/create`;
export const updateShippingChargesAPI = `${baseUrl}/admin/shipping-charges/update`;
export const deleteShippingChargesAPI = `${baseUrl}/admin/shipping-charges/delete`;
export const createCustomerReviewsAPI = `${baseUrl}/admin/customer-reviews/create`;
export const updateCustomerReviewsAPI = `${baseUrl}/admin/customer-reviews/update`;
export const customerReviewsListAPI = `${baseUrl}/admin/customer-reviews`;
export const customerReviewsDeleteAPI = `${baseUrl}/admin/customer-reviews/delete`;
export const paymentMethodsAPI = `${baseUrl}/admin/payment-methods`;

export const customerviewAPI = `${baseUrl}/admin/user/view`;
export const updatePaymentMethodApi = `${baseUrl}/admin/payment-methods/update`;
export const createPaymentMethodApi = `${baseUrl}/admin/payment-methods/create`;
export const deletePaymentMethodsAPI = `${baseUrl}/admin/payment-methods/delete`;
export const hsnCodeListAPI = `${baseUrl}/admin/hsn-codes`;
export const updateHsnCodeApi = `${baseUrl}/admin/hsn-codes/update`;
export const createHsnCodeApi = `${baseUrl}/admin/hsn-codes/create`;
export const deleteHsnCodesAPI = `${baseUrl}/admin/hsn-codes/delete`;
export const changeHsnCodeStatusApi = `${baseUrl}/admin/hsn-codes/toggle-status`;
export const createWarehouseAPI = `${baseUrl}/admin/warehouses/create`;
export const updateeWarehouseAPI = `${baseUrl}/admin/warehouses/update`;
export const warehouseListAPI = `${baseUrl}/admin/warehouses`;
export const deleteWarehouseAPI = `${baseUrl}/admin/warehouses/delete`;
export const addressAndalBanceAPI = `${baseUrl}/admin/user/address-and-balance`;
export const fetchCalculationAPI = `${baseUrl}/admin/orders/fetch-calculation`;
export const createOrderAPI = `${baseUrl}/admin/orders/create`;
export const orderViewAPI = `${baseUrl}/admin/orders/view`;
export const ordersConfirmAPI = `${baseUrl}/admin/orders/confirm`;
export const cancelOrderAPI = `${baseUrl}/admin/orders/cancel`;
export const rejectOrderAPI = `${baseUrl}/admin/orders/reject`;
export const subscriptionListAPI = `${baseUrl}/admin/subscription-list`;
export const refundsOrderAPI = `${baseUrl}/admin/refunds/create`;
export const refundsOrderListAPI = `${baseUrl}/admin/refunds`;
export const returnConfirmAPI = `${baseUrl}/admin/returns/confirm`;
export const returnOrderAPI = `${baseUrl}/admin/returns/create`;
export const orderInvoiceAPI = `${baseUrl}/admin/orders/invoice`;
export const confirmPickupAPI = `${baseUrl}/admin/orders/confirm-pickup`;
export const checkShippingVailabilityAPI = `${baseUrl}/admin/orders/check-shipping-availability`;
export const trackDeliveryManualAPI = `${baseUrl}/admin/orders/track-delivery-manual`;
export const dashboardAPI = `${baseUrl}/admin/dashboard-data`;
export const seoMetaDataAPI = `${baseUrl}/admin/seo-meta-data`;
export const seoMetaCreateOrUpdateAPI = `${baseUrl}/admin/seo-meta-data/create-or-update`;
export const walletListAPI = `${baseUrl}/admin/wallet`;
export const walletTransactionsAPI = `${baseUrl}/admin/wallet-transactions`;
export const walletTransactionsListAPI = `${baseUrl}/admin/wallet-transactions/transactions`;
export const walletTransactionsCreateAPI = `${baseUrl}/admin/wallet-transactions/create`;
export const getWarehouseAPI = `${baseUrl}/admin/warehouses`;

//inventory

export const inventoryProductListAPI = `${baseUrl}/admin/inventory/product-list`;
export const inventoryVariantAPI = `${baseUrl}/admin/inventory/variant-list`;
export const inventoryUpdateAPI = `${baseUrl}/admin/inventory/update`;

//reports section

export const userReportAPI = `${baseUrl}/admin/user/general-report`;
export const productPerformanceReportAPI = `${baseUrl}/admin/product/product-performance-report`;
export const salesReportAPI = `${baseUrl}/admin/orders/sales-report`;
export const returnListAPI = `${baseUrl}/admin/returns`;
export const rejectReturnAPI = `${baseUrl}/admin/returns/reject`;

export const companyDetailsAPI = `${baseUrl}/admin/company-details/create-or-update`;
export const companyDetailsViewAPI = `${baseUrl}/admin/company-details`;
export const returnSettingsAPI = `${baseUrl}/admin/return-settings/create-or-update`;
export const returnSettingsViewAPI = `${baseUrl}/admin/return-settings`;

export const createBrandApi = `${baseUrl}/admin/brand/create`;
export const updateBrandApi = `${baseUrl}/admin/brand/update`;
export const brandListApi = `${baseUrl}/admin/brand`;
export const enquiryListApi = `${baseUrl}/admin/enquiry`;
export const dashboardDataForB2bAPI = `${baseUrl}/admin/dashboard-data-for-b2b`;
export const createCouponCodeApi = `${baseUrl}/admin/coupon-code/create`;
export const updateCouponCodeApi = `${baseUrl}/admin/coupon-code/update`;
export const deleteCouponCodeApi = `${baseUrl}/admin/coupon-code/delete`;
export const couponCodeListApi = `${baseUrl}/admin/coupon-code`;
export const couponStatusApi = `${baseUrl}/admin/coupon-code/toggle-status`;

//Drag Drop
export const updateBrandSequence = `${baseUrl}/admin/brand/update-sequence`;
export const updateCategorySequence = `${baseUrl}/admin/category/update-sequence`;
