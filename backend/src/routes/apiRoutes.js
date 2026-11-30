const express = require("express");

var bodyParser = require("body-parser");
const multer = require("multer");
const upload = multer();
const { uploadFiles,convertToWebP } = require("../config/uploadHelper");

const router = express.Router();
router.use(bodyParser.json());
router.use(
  bodyParser.urlencoded({ extended: true })
);

const groupRoutes = require("express-group-routes");
const { validatePassword,validateContact,signupValidation,validateLogin, orderCancelSchema, validate, returnStoreSchema, trackDeliveryManual, idSchema, validateLoginWithPassword, validateResetPassword} = require("../middlewares/validations/adminValidation")
const { addressValidation,profileValidation,validateSuggestion, orderCalculationSchema, customerReviewStoreSchema, shippingAvailabilitySchema, validateRegister, phoneOrEmailUpdateSchema} = require("../middlewares/validations/frontendValidation.js")
const AuthController = require("../controllers/Frontend/Auth/AuthController");
const CategoryController = require("../controllers/Frontend/CategoryController");
const ProductController = require("../controllers/Frontend/ProductController");
const userAddressController = require("../controllers/Frontend/UserAddressController.js");
const userCartController = require("../controllers/Frontend/CartController.js");
const orderController = require("../controllers/Frontend/OrderController.js");
const enquiryController = require("../controllers/Frontend/EnquiryController.js");   
const homeController = require("../controllers/Frontend/HomeController.js");
const contactController = require("../controllers/Frontend/contactUsController.js");
const supportController = require("../controllers/Frontend/SupprotController.js");
const ReviewController = require("../controllers/Frontend/ReviewController.js");
const BrandController = require("../controllers/Admin/BrandController.js");
const { userAuthTOken: UserAuthToken, userOptionalToken  } = require("../middlewares/userToken");
const settingController = require("../controllers/Admin/SettingController.js");
const couponCodeController = require("../controllers/Admin/couponCodeController.js");
const rolesAndPermissionsController = require("../controllers/Admin/rolesAndPermissionsController.js");
const { allowedRefundSources } = require("../controllers/Admin/returnSettingsController.js");
const rateLimit = require("express-rate-limit");

const apiLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutes
  max: 200, // limit each IP to 100 requests per windowMs
  message: {status: false,
    msg:"Too many requests from this IP, please try again after 10 minutes"
  },
});

const otpLimiter = rateLimit({
    windowMs: 5 * 60 * 1000, // 5 minutes
    max: 10, // limit each IP to 10 requests per windowMs
    keyGenerator: (req) => {
        return req.body.phone || req.body.email;
    },
    message: {
      status: false,
      msg:"Too many requests from this IP, please try again after 5 minutes"
    },
});

router.post("/register", apiLimiter, validateRegister, AuthController.signupUser);
router.post("/login", apiLimiter, validateLogin, AuthController.loginWithOtp);
router.post("/login-with-password", apiLimiter, validateLoginWithPassword, AuthController.loginWithPassword);
// router.post("/send-otp", AuthController.sendLoginOtp);
router.post("/subscription", apiLimiter, AuthController.subscription);

router.use(userOptionalToken);
router.post("/send-otp", otpLimiter, AuthController.sendLoginOtp);
router.post("/resend-otp", otpLimiter, AuthController.resendLoginOtp);

router.use(apiLimiter);

router.get("/coupon-code", couponCodeController.list);
router.post("/help-and-suggestion",validateSuggestion, supportController.store);
router.post("/get-review",ReviewController.getReview);
router.post("/social-login", AuthController.socialLogin);

router.group("/category", (router) => {
  router.get("/", CategoryController.list);
});

router.get("/sub-category/:id", CategoryController.subcategory);
router.get("/product", ProductController.list);
router.get("/product/:id", ProductController.view);
router.get("/allowed-refund-source-list", allowedRefundSources);

router.group("/brands", (router) => {
  router.get("/", BrandController.list);
});

// WishList
router.post("/add-wishlist", ProductController.addWishlist);
router.post("/remove-wishlist", ProductController.removeWishlist);
router.get("/get-wishlist", ProductController.getWishlist);
router.get("/clear-wishlist", ProductController.clearWishlist);

router.post("/check-cart-qtn", ProductController.checkCartQuandity);
router.get("/hot-list", ProductController.hostlist);
router.get("/hot-list-product", ProductController.hostlistProduct);
router.get("/recent-view", ProductController.recentView);
router.get("/filter-attribute", ProductController.filterAttribute);

router.get("/static-page", homeController.staticPage);
router.get("/homepage/:name", homeController.homepage);
router.get("/top-selling-products", orderController.fetchTopSellingProducts);

router.post("/contact-us",validateContact, contactController.store);

router.post("/cart/add", userCartController.addtoCart);
router.group("/cart", (router) => {
  router.post("/all-itmes-add-to-cart", userCartController.AllAddtoCart);
  router.get("/view", userCartController.viewCart);
});

router.post("/order/fetch-calculation",
  validate(orderCalculationSchema),
  orderController.fetchPrices
);

router.post("/check-shipping-availability",
  validate(shippingAvailabilitySchema),
  orderController.checkShippingServiceAvailability
);

router.post("/reset-password", validateResetPassword, AuthController.resetPassword);

router.use(UserAuthToken);
router.group("/user-address", (router) => {
  router.get("/", userAddressController.list);
  router.post("/create", addressValidation,userAddressController.store);
  router.post("/update/:id",addressValidation, userAddressController.update);
  router.get("/delete/:id", userAddressController.destroy);
  router.get("/set-default/:id", userAddressController.statusUpdate);
});

router.post("/change-password", validatePassword, AuthController.changePassword);

router.get("/my-profile", AuthController.myProfile);
router.post('/update-profile', AuthController.updateProfile);
router.post("/update-phone-or-email", validate(phoneOrEmailUpdateSchema), AuthController.updatePhoneOrEmail);

router.group("/order", (router) => {
  router.get("/", orderController.myOrder);
  router.post("/create", orderController.createOrder);
  router.post("/single-product-order", orderController.singleOrder);
  router.get("/view/:id", orderController.view);

  router.post("/cancel-order",
    validate(orderCancelSchema),
    orderController.cancelOrder
  );

  router.post("/return-order",
    uploadFiles('media', 'file', 3, true, false, 0),
    validate(returnStoreSchema),
    orderController.returnOrder
  );

  router.post("/track-delivery-manual",
    validate(trackDeliveryManual),
    orderController.trackDeliveryManual
  );

  router.post("/invoice",
    validate(idSchema),
    orderController.createInvoice
  );
  
});

router.get("/wallet-balance", orderController.getWalletBalance);
router.get("/wallet-transactions", orderController.getWalletTransactions);

router.group("/review", (router) => {
  router.post("/create",
    uploadFiles('media', 'file', 3, true, false, 0),
    validate(customerReviewStoreSchema),
    ReviewController.create
  );
});

router.group("/setting", (router) => {
  router.post("/razorpay-key", settingController.razorpayKey);
});

router.group("/enquiry", (router) => {
  router.get("/", enquiryController.list);
  router.post("/add", enquiryController.createEnquiry);
});

// WIP
// router.group("/roles", (router) => {
//   router.get("/", )
// });

module.exports = router;