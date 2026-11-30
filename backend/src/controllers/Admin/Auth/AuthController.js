const authService = require("../../../services/Admin/authService");
const { response } = require("../../../config/helpers");

exports.signupUser = async (req, res, next) => {
    try {
        const admin = await authService.signup(req.body);
        if (admin.status) {
            return response(
                res,
                req,
                admin?.statusCode,
                true,
                admin?.message,
                admin?.data,

            );
        } else {
            return response(res, req, admin?.statusCode, false, admin?.message, admin?.data);
        }
    } catch (err) {
        next(err);
    }
};

exports.login = async (req, res, next) => {
    try {
        const user = await authService.login(req.body);
        if (user.status) {
            return res.status(user?.statusCode).send({ status: true, msg: user?.message, data: user?.data, user: user });
        } else {
            return response(res, req, user?.statusCode, false, user?.message, user?.data);
        }
    } catch (err) {
        next(err);
    }
};

exports.sendPasswordResetOtp = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) {
      return response (
        res,
        req,
        400,
        false,
        "Email is required!",
        {}
      );
    }

    const otpRes = await authService.sendOtpToEmail({ email });

    if (otpRes.status) {
      return response(
        res,
        req,
        otpRes?.statusCode,
        true,
        otpRes?.message,
        otpRes?.data
      );
    } else {
      return response(res, req, otpRes?.statusCode, false, otpRes?.message, {});
    }
  } catch (err) {
    next(err);
  }
};

exports.resetPassword = async (req, res, next) => {
  try {
    const { email, otp, password } = req.body;
    if (!email) {
      return response (
        res,
        req,
        400,
        false,
        "Email is required!",
        {}
      );
    }

    const otpRes = await authService.resetPassword({ email, otp, password });

    if (otpRes.status) {
      return response(
        res,
        req,
        otpRes?.statusCode,
        true,
        otpRes?.message,
        otpRes?.data
      );
    } else {
      return response(res, req, otpRes?.statusCode, false, otpRes?.message, {});
    }
  } catch (err) {
    next(err);
  }
};

// const axios = require("axios");
// const FormData = require("form-data");
// exports.fetchAwb = async (req, res, next) => {
//     const data = new FormData();
//     data.append('username', process.env.ECOM_USERNAME); // Use env variables
//     data.append('password', process.env.ECOM_PASSWORD);
//     data.append('count', '1');
//     data.append('type', 'EXPP');

//     const config = {
//         method: 'post',
//         maxBodyLength: Infinity,
//         url: 'https://clbeta.ecomexpress.in/services/shipment/products/v2/fetch_awb',
//         headers: {
//             ...data.getHeaders(),
//         },
//         data: data,
//     };

//     // Make request
//     axios(config)
//         .then(function (response) {
//             console.log(JSON.stringify(response.data, null, 2)); // prettified output
//         })
//         .catch(function (error) {
//             if (error.response) {
//                 console.log('Error Response:', error.response.data);
//             } else {
//                 console.log('Error:', error.message);
//             }
//         });
// };

// const createManifest = async () => {
//     const form = new FormData();

//     form.append("username", "your_username_here");
//     form.append("password", "your_password_here");

//     // Your shipment data
//     const shipmentData = [
//         {
//             AWB_NUMBER: "111914590534",
//             ORDER_NUMBER: "12-903624",
//             PRODUCT: "COD",
//             CONSIGNEE: "Test shipment do not ship",
//             CONSIGNEE_ADDRESS1: "Test shipment",
//             CONSIGNEE_ADDRESS2: "Test shipment",
//             CONSIGNEE_ADDRESS3: "Test shipment",
//             DESTINATION_CITY: "Bijapur",
//             STATE: "Chhattisgarh",
//             PINCODE: "122012",
//             TELEPHONE: "9560350578",
//             MOBILE: "9560350578",
//             RETURN_NAME: "Test shipment",
//             RETURN_MOBILE: "9560350578",
//             RETURN_PINCODE: "110037",
//             RETURN_ADDRESS_LINE1: "Test shipment",
//             RETURN_ADDRESS_LINE2: "Test shipment",
//             RETURN_PHONE: "9560350578",
//             PICKUP_NAME: "Test shipment",
//             PICKUP_PINCODE: "110037",
//             PICKUP_MOBILE: "9560350578",
//             PICKUP_PHONE: "9560350578",
//             PICKUP_ADDRESS_LINE1: "Test shipment",
//             PICKUP_ADDRESS_LINE2: "Test shipment",
//             COLLECTABLE_VALUE: "1",
//             DECLARED_VALUE: "1",
//             ITEM_DESCRIPTION: "Test shipment",
//             DG_SHIPMENT: "false",
//             PIECES: 1,
//             HEIGHT: "1",
//             BREADTH: "1",
//             LENGTH: "1",
//             VOLUMETRIC_WEIGHT: 0,
//             ACTUAL_WEIGHT: 0.5,
//             ADDITIONAL_INFORMATION: [{}],
//             GST_TAX_RATE_SGSTN: 0,
//             GST_TAX_IGSTN: 179.82,
//             DISCOUNT: 0,
//             GST_TAX_RATE_IGSTN: 18,
//             GST_TAX_BASE: 1,
//             GST_TAX_SGSTN: 0,
//             INVOICE_DATE: "2022-08-18",
//             SELLER_GSTIN: "36XXX1230X1X6",
//             GST_TAX_RATE_CGSTN: 0,
//             GST_HSN: "33049990",
//             GST_TAX_NAME: "CHHATTISGARHGST",
//             INVOICE_NUMBER: "12-903624",
//             GST_TAX_TOTAL: 1,
//             GST_TAX_CGSTN: 0,
//             GST_ERN: "123456789012",
//             ITEM_CATEGORY: "SKINCARE",
//             ESSENTIAL_PRODUCT: "N",
//             CONSIGNEE_LAT: "22.22",
//             CONSIGNEE_LONG: "44.56"
//         }
//     ];

//     // Append JSON payload
//     form.append("json_input", JSON.stringify(shipmentData));

//     try {
//         const response = await axios.post(
//             "https://clbeta.ecomexpress.in/services/expp/manifest/v2/expplus",
//             form,
//             {
//                 headers: form.getHeaders()
//             }
//         );

//         console.log("Manifest Response:", response.data);
//     } catch (error) {
//         console.error("Error creating manifest:", error.response?.data || error.message);
//     }
// };