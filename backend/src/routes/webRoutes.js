const express = require("express");
const multer = require("multer");
const { uploadFiles,convertToWebP } = require("../config/uploadHelper");

var bodyParser = require("body-parser");
const upload = multer();

const router = express.Router();
router.use(bodyParser.json());
router.use(
  bodyParser.urlencoded({
    extended: true,
  })
);
const groupRoutes = require("express-group-routes");
const AuthController = require("../controllers/Admin/Auth/AuthController");
const BrandController = require("../controllers/Admin/BrandController.js");
const {addressValidation,updateAddressValidation,validateUpdateProduct,validateAdminLogin,validateCategory,colorValidation,attributeValidation,tagValidation,userValidation,validateMedia,validateProduct, featureStoreValidationSchema, featureUpdateValidationSchema, featureDeleteValidationSchema, validate, productsFromCategory, homepageSchema, idSchema, currencyStoreSchema, currencyUpdateSchema, pageStoreSchema, pageUpdateSchema, hotListStoreSchema, hotListUpdateSchema, hsnTaxStoreSchema: productTaxStoreSchema, globalTaxStoreSchema, shippingChargeStoreSchema, shippingChargeupdateSchema, customerReviewStoreSchema, customerReviewUpdateSchema, paymentMethodStoreSchema, paymentMethodUpdateSchema, deliveryPartnerStoreSchema, deliveryPartnerUpdateSchema, walletTransactionStoreSchema, walletTransactionUpdateSchema, couponCodeStoreSchema, couponCodeUpdateSchema, hsnTaxStoreSchema, hsnCodeStoreSchema, hsnCodeUpdateSchema, warehouseStoreSchema, warehouseUpdateSchema, orderStoreSchema, orderConfirmSchema, orderCalculationSchema, returnStoreSchema, orderCancelSchema,orderRejectSchema, refundStoreSchema, seoMetaStoreOrUpdateSchema, storeInventory, trackDeliveryManual, shippingAvailabilitySchema, companyDetailsStoreOrUpdateSchema, returnSettingsStoreOrUpdateSchema, returnRejectionSchema,brandValidation, adminUserValidation, roleValidation, adminUserUpdateValidation, updateProfileSchema, updatePasswordSchema} = require("../middlewares/validations/adminValidation")
const categoryController = require("../controllers/Admin/CategoryController");
const attributeController = require("../controllers/Admin/AttributeController");
const colorController = require("../controllers/Admin/ColorController.js");
const tagController = require("../controllers/Admin/tagController.js");
const levelManagementController = require("../controllers/Admin/levelManagementController.js");
const userAddressController = require("../controllers/Admin/UserAddressController.js");
const userController = require("../controllers/Admin/userController.js");
const productController = require("../controllers/Admin/productController.js");
const mediaController = require("../controllers/Admin/mediaController.js");
const ApiController = require("../controllers/Admin/ApiController.js");
const featureController = require("../controllers/Admin/featureController.js");
const homepageController = require("../controllers/Admin/homepageController.js");
const orderController = require("../controllers/Admin/OrderController.js");
const currencyController = require("../controllers/Admin/currencyController.js");
const pageController = require("../controllers/Admin/pageController.js");
const hotListController = require("../controllers/Admin/hotListController.js");
const taxController = require("../controllers/Admin/taxController.js");
const shippingChargeController = require("../controllers/Admin/shippingChargesController.js");
const customerReviewController = require("../controllers/Admin/customerReviewController.js");
const paymentMethodController = require("../controllers/Admin/paymentMethodController.js");
const deliveryPartnerController = require("../controllers/Admin/deliveryPartnerController.js");
const walletTransactionController = require("../controllers/Admin/walletTransactionController.js");
const couponCodeController = require("../controllers/Admin/couponCodeController.js");
const hsnCodeController = require("../controllers/Admin/hsnCodeController.js");
const warehouseController = require("../controllers/Admin/warehouseController.js");
const returnController = require("../controllers/Admin/returnController.js");
const refundController = require("../controllers/Admin/refundController.js");
const seoMetaController = require("../controllers/Admin/seoMetaController.js");
const inventoryController = require("../controllers/Admin/inventoryController.js");
const companyDetailsController = require("../controllers/Admin/companyDetailsController.js");
const returnSettingsController = require("../controllers/Admin/returnSettingsController.js");
const enquiryController = require("../controllers/Admin/EnquiryController.js");
const adminUserController = require("../controllers/Admin/adminUserController.js");
const rolePermissionController = require("../controllers/Admin/rolesAndPermissionsController.js");
const profileController = require("../controllers/Admin/profileController.js");

const rateLimit = require("express-rate-limit");

const apiLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutes
  max: 500, // limit each IP to 100 requests per windowMs
  message: {
    status: false,
    message:"Too many requests from this IP, please try again after 10 minutes"
  },
});

const adminLoginLimiter = rateLimit({
    windowMs: 5 * 60 * 1000, // 5 minutes
    max: 5, // 5 attempts
    message: {
        status: false,
        message: "Too many login attempts. Try again later."
    },
    skipSuccessfulRequests: true
});

const getuserIdFromToken = require("../middlewares/getuserIdFromToken");
const AuthenticateToken = require("../middlewares/AuthenticateToken");
router.use(express.urlencoded({ extended: true }));

// router.post("/fetch_awb", AuthController.fetchAwb);
router.post("/login", adminLoginLimiter, validateAdminLogin, AuthController.login);

router.use(apiLimiter);

router.post("/send-otp", AuthController.sendPasswordResetOtp);
router.post("/reset-password", AuthController.resetPassword);

router.post("/track-delivery", orderController.trackDelivery);
router.post("/register", AuthController.signupUser);
router.get("/country-list", ApiController.countrylist);
router.get("/state-list/:id", ApiController.stateList);
router.get("/city-list/:id", ApiController.cityList);
router.get("/subscription-list", ApiController.subscriptionList);


router.use(AuthenticateToken);

router.group("/coupon-code", (router) => {
  router.get("/", couponCodeController.list);

  router.post("/create",
    validate(couponCodeStoreSchema),
    couponCodeController.store
  );

  router.post("/update",
    // validate(couponCodeUpdateSchema),
    couponCodeController.update
  );

  router.post("/delete",
    validate(idSchema),
    couponCodeController.delete
  );

  router.post("/toggle-status", couponCodeController.toggleStatus);
});

router.group("/admin-user", router => {
  router.get("/", adminUserController.list);
  router.post("/create", adminUserValidation, adminUserController.store);
  router.post("/update/:id", adminUserUpdateValidation, adminUserController.update);
  router.post("/delete", adminUserController.delete);
});

router.group("/profile", router => {
  router.get("/", profileController.getProfile);
  router.post("/update", validate(updateProfileSchema), profileController.updateProfile);
  router.post("/update-password", validate(updatePasswordSchema), profileController.updatePassword);
});

router.group("/roles", router => {
  router.get("/", rolePermissionController.roleList);
  router.get("/permission-list", rolePermissionController.permissionList);
  router.post("/create", roleValidation, rolePermissionController.store);
  router.post("/update/:id", roleValidation, rolePermissionController.update);
  router.post("/delete", rolePermissionController.delete);
});

router.group("/category", (router) => {
  router.get("/", categoryController.list);
  router.post("/create",validateCategory, categoryController.store);
  router.post("/update/:id",validateCategory, categoryController.update);
  router.get("/delete/:id", categoryController.destroy);
  router.post("/change-status", categoryController.statusUpdate);
  router.get("/view/:id", categoryController.view);
  router.get("/main-category", categoryController.Maincategory);
  router.get("/product-count", categoryController.categoryProductCounts);
  router.post("/update-sequence", categoryController.sequencing);
});

router.group("/attribute", (router) => {
  router.get("/", attributeController.list);
  router.post("/create",attributeValidation, attributeController.store);
  router.post("/update/:id",attributeValidation,attributeController.update);
});

router.group("/color", (router) => {
  router.get("/", colorController.list);
  router.post("/create",colorValidation, colorController.store);
  router.post("/update/:id",colorValidation, colorController.update);
  router.post("/change-status", colorController.statusUpdate);
});

router.group("/tag", (router) => {
  router.get("/", tagController.list);
  router.post("/create",tagValidation, tagController.store);
  router.post("/update/:id",tagValidation, tagController.update);
});

router.group("/user-address", (router) => {
  router.get("/", userAddressController.list);
  router.post("/create",addressValidation, userAddressController.store);
  router.post("/update/:id",updateAddressValidation,userAddressController.update);
  router.get("/delete/:id", userAddressController.destroy);
  router.get("/set-default/:id", userAddressController.statusUpdate);
});

router.group("/user", (router) => {
  router.get("/", userController.list);
  router.get("/view/:userId", userController.view);
  router.post("/create",userValidation, userController.store);
  router.post("/update/:id",userValidation,userController.update);
  router.post("/change-status", userController.statusUpdate);
  router.get("/address-and-balance/:userId", userController.addressAndBalance);
  router.get("/general-report", userController.customerReport);

});

router.group("/product", (router) => {
  router.get("/", productController.list);
  router.post("/create-bulk", productController.createBulk);
  router.post("/create",validateProduct,productController.store);
  router.post("/update/:id",validateUpdateProduct,productController.update);
  router.get("/view/:id", productController.view);
  router.post("/change-status", productController.statusUpdate);
  router.post("/set-product-priority", productController.setProductPriority);
  router.get("/product-performance-report", productController.productPerformanceReport);
  // router.get("/with-variants", productController.getProductsWithVariants);
});

router.group("/media", (router) => {
  router.get("/", mediaController.list);
  router.post(
    "/create",
    uploadFiles('media', 'file', 12,true), 
    mediaController.store
  );
  router.post("/delete-multiple-image", mediaController.softDeleteMultiple);
  
});

router.group("/feature", (router) => {
  router.post("/create",
    validate(featureStoreValidationSchema),
    featureController.store
  );

    router.post("/update",
    validate(featureUpdateValidationSchema),
    featureController.update
  );

    router.post("/delete",
    validate(featureDeleteValidationSchema),
    featureController.delete
  );

  router.get("/view",
    featureController.view
  );

  router.get("/products-from-category/:categoryId",
    featureController.productsFromCategory
  )
});

router.group("/homepage", (router) => {
  router.post("/create-or-update",
    validate(homepageSchema),
    homepageController.storeOrUpdate
  );

  router.post("/delete/:id", homepageController.deleteHomepage);

  router.get("/view/:name",
    homepageController.view
  );

  router.post("/toggle-status",
    homepageController.toggleStatus
  );
});

router.group("/currency", (router) => {
  router.get("/",
    currencyController.list
  );

  router.post("/create",
    validate(currencyStoreSchema),
    currencyController.store
  );

  router.post("/update",
    validate(currencyUpdateSchema),
    currencyController.update
  );

  router.post("/set-default",
    validate(idSchema),
    currencyController.setDefault
  );

  router.post("/delete",
    validate(idSchema),
    currencyController.delete
  );
});

router.group("/page", (router) => {
  router.get("/",
    pageController.list
  );

  router.post("/create",
    validate(pageStoreSchema),
    pageController.store
  );

  router.post("/update",
    validate(pageUpdateSchema),
    pageController.update
  );

  router.post("/delete",
    validate(idSchema),
    pageController.delete
  );
});

router.group("/hot-list", (router) => {
  router.get("/",
    hotListController.list
  );

  router.post("/create",
    validate(hotListStoreSchema),
    hotListController.store
  );

  router.post("/update",
    validate(hotListUpdateSchema),
    hotListController.update
  );

  router.post("/delete",
    validate(idSchema),
    hotListController.delete
  );
});

router.group("/taxes", (router) => {
  router.group("/global", (router) => {
      router.get("/", taxController.viewGlobalTax);

      router.post("/create-or-update",
        validate(globalTaxStoreSchema),
        taxController.storeOrUpdateGlobalTax
      );
  });
  
  router.group("/hsn", (router) => {
    router.get("/", taxController.viewHsnTax);

    router.post("/create-or-update",
      validate(hsnTaxStoreSchema),
      taxController.storeOrUpdateHsnTax
    );

    router.post("/toggle-status",
      validate(idSchema),
      taxController.toggleStatus
    );
  });
});

router.group("/shipping-charges", (router) => {
  router.get("/", shippingChargeController.list);

  router.post("/create",
    validate(shippingChargeStoreSchema),
    shippingChargeController.store
  );

  router.post("/update",
    validate(shippingChargeupdateSchema),
    shippingChargeController.update
  );

  router.post("/delete",
    validate(idSchema),
    shippingChargeController.delete
  );

});

router.group("/customer-reviews", (router) => {
  router.get("/", customerReviewController.list);

  router.post("/create",
    validate(customerReviewStoreSchema),
    customerReviewController.store
  );

  router.post("/update",
    validate(customerReviewUpdateSchema),
    customerReviewController.update
  );

  router.post("/delete",
    validate(idSchema),
    customerReviewController.delete
  );

});

router.group("/payment-methods", (router) => {
  router.get("/", paymentMethodController.list);

  router.post("/create",
    validate(paymentMethodStoreSchema),
    paymentMethodController.store
  );

  router.post("/update",
    validate(paymentMethodUpdateSchema),
    paymentMethodController.update
  );

  router.post("/delete",
    validate(idSchema),
    paymentMethodController.delete
  );
});

router.group("/delivery-partners", (router) => {
  router.get("/", deliveryPartnerController.list);

  router.post("/create",
    validate(deliveryPartnerStoreSchema),
    deliveryPartnerController.store
  );

  router.post("/update",
    validate(deliveryPartnerUpdateSchema),
    deliveryPartnerController.update
  );

  router.post("/delete",
    validate(idSchema),
    deliveryPartnerController.delete
  );

});

router.group("/wallet-transactions", (router) => {
  router.get("/", walletTransactionController.list);

  router.post("/create",
    validate(walletTransactionStoreSchema),
    walletTransactionController.store
  );

  router.post("/update",
    validate(walletTransactionUpdateSchema),
    walletTransactionController.update
  );

  router.get("/transactions/:userId",
    walletTransactionController.transactions
  );

  router.post("/delete",
    validate(idSchema),
    walletTransactionController.delete
  );

});

router.group("/hsn-codes", (router) => {
  router.get("/",
    hsnCodeController.list
  );

  router.post("/create",
    validate(hsnCodeStoreSchema),
    hsnCodeController.store
  );

  router.post("/update",
    validate(hsnCodeUpdateSchema),
    hsnCodeController.update
  );

  router.post("/delete",
    validate(idSchema),
    hsnCodeController.delete
  );

  router.post("/toggle-status",
    validate(idSchema),
    hsnCodeController.toggleStatus
  );
});

router.group("/orders", (router) => {
  router.get("/", orderController.list);

  router.post("/create",
    validate(orderStoreSchema),
    orderController.store
  );
  
  router.get("/view/:id", orderController.view);

  router.post("/confirm",
    validate(orderConfirmSchema),
    orderController.confirm
  );

  router.post("/fetch-calculation",
    validate(orderCalculationSchema),
    orderController.fetchPrices
  );

  router.post("/cancel",
    validate(orderCancelSchema),
    orderController.cancel
  );

  router.post("/reject",
    validate(orderRejectSchema),
    orderController.reject
  );

  router.post("/confirm-pickup",
    validate(idSchema),
    orderController.confirmPickup
  );

  router.post("/track-delivery-manual",
    validate(trackDeliveryManual),
    orderController.trackDeliveryManual
  );

  router.post("/check-shipping-availability",
    validate(shippingAvailabilitySchema),
    orderController.checkShippingServiceAvailability
  );

  router.post("/invoice",
    validate(idSchema),
    orderController.createInvoice
  );

  router.get("/sales-report", orderController.salesReport);

});

router.group("/warehouses", (router) => {
  router.get("/", warehouseController.list);

  router.post("/create",
    validate(warehouseStoreSchema),
    warehouseController.store
  );

  router.post("/update",
    validate(warehouseUpdateSchema),
    warehouseController.update
  );

  router.post("/delete",
    validate(idSchema),
    warehouseController.delete
  );
});

router.group("/returns", (router) => {
  router.get("/", returnController.list);

  router.post("/create",
    validate(returnStoreSchema),
    returnController.store
  );

  router.post("/confirm",
    validate(idSchema),
    returnController.confirm
  );

  router.post("/reject",
    validate(returnRejectionSchema),
    returnController.reject
  );
});

router.group("/refunds", (router) => {
  router.get("/", refundController.list);

  router.post("/create",
    validate(refundStoreSchema),
    refundController.store
  );
});

router.group("/seo-meta-data", (router) => {
  router.get("/", seoMetaController.view);

  router.post("/create-or-update",
    validate(seoMetaStoreOrUpdateSchema),
    seoMetaController.storeOrupdate
  );
});

router.group("/inventory", (router) => {
  router.get("/product-list", inventoryController.productList);
  router.get("/variant-list/:id", inventoryController.variantList);
  router.post("/update",
    validate(storeInventory),
    inventoryController.store
  );
});

router.get("/dashboard-data", orderController.dashboardData);
router.get("/dashboard-data-for-b2b", orderController.dashboardDataForB2b);

router.group("/company-details", (router) => {
  router.get("/", companyDetailsController.view);

  router.post("/create-or-update",
    validate(companyDetailsStoreOrUpdateSchema),
    companyDetailsController.storeOrupdate
  );
});

router.group("/return-settings", (router) => {
  router.get("/", returnSettingsController.view);

  router.post("/create-or-update",
    validate(returnSettingsStoreOrUpdateSchema),
    returnSettingsController.storeOrupdate
  );
});

// router.group("/test", (router) => {
//   router.post("/authApi", orderController.getAuthTokenForShipment);
// });

router.group("/level-management", (router) => {
  router.get("/", levelManagementController.list);
  router.post("/create",tagValidation, levelManagementController.store);
  router.post("/update/:id",tagValidation, levelManagementController.update);
});

router.group("/brand", (router) => {
  router.get("/", BrandController.list);
  router.post("/create",brandValidation, BrandController.store);
  router.post("/update/:id",brandValidation, BrandController.update);
  router.post("/update-sequence", BrandController.sequencing);
});

router.group("/enquiry", (router) => {
  router.get("/", enquiryController.list);
});

module.exports = router;