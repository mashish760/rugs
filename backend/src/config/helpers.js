const AWS = require("aws-sdk");
const AdminUser = require("../models/adminModel");
const { Op, fn, col, literal } = require("sequelize");
const transporter = require("../config/mailer");
const nodemailer = require("nodemailer");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const axios = require('axios');
const UserAddress = require("../models/userAddressModel");
const User = require("../models/userModel");
const Razorpay = require('razorpay');
const CustomerReview = require("../models/customerReviewModel");
const Product = require("../models/productModel");
const ReturnSetting = require("../models/returnSettingModel");

const s3 = new AWS.S3({
  accessKeyId: process.env.AWS_ACCESS_KEY,
  secretAccessKey: process.env.AWS_SECRET_KEY,
  region: process.env.AWS_REGION,
});

// const razorpay = new Razorpay({
//   key_id: process.env.RAZORPAY_KEY,
//   key_secret: process.env.RAZORPAY_SECRET_KEY
// });

exports.response = (
  res,
  req = null,
  code = 200,
  status = false,
  message = null,
  data = {}
) => {
  res.status(code).send({ status: status, msg: message, data: data });
};

exports.getImageUrl = (imageName, returnNull = false) => {
  const baseUrl = process.env.AWS_URL || '';
  if (!imageName && returnNull) {
    return null;
  }

  if (!imageName) {
    return `${baseUrl}/uploads/placeholder.svg`;
  }

  return `${baseUrl}/${imageName}`;
};

exports.sendMail = ({ to, subject, message, attachment = null, buffer = null, fileName = null }) => {
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.MAIL_USER,
      pass: process.env.MAIL_PASSWORD
    }
  });

  const mailOptions = {
    from: 'TrueBuy Mart',
    to: to,
    subject: subject,
    html: message,
  };

  if (attachment) {
    mailOptions.attachments = [
      {
        filename: fileName, // The filename to display
        content: buffer, // The buffer of the PDF file
        contentType: 'application/pdf' // Ensure it is sent as PDF
      }
    ]
  }

  transporter.sendMail(mailOptions, (err, info) => {
    if (err) {
      console.log('Email not sent: ', err);
      return false;
    }
  })

  return true;
};

// Save file to S3
exports.uploadToS3 = (buffer, filename, contentType) => {
  try {
    const params = {
      Bucket: process.env.AWS_USER,
      Key: filename,
      Body: buffer,
      ContentType: contentType,     // 'application/pdf', 'image/jpeg',
    };

    return s3.upload(params).promise();
  } catch (err) {
    throw err;
  }
};

exports.numberToIndianWords = (num) => {
  if (num === 0) return 'Zero';

  const units = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
  const teens = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
    'Seventeen', 'Eighteen', 'Nineteen'];
  const tens = ['', 'Ten', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty',
    'Seventy', 'Eighty', 'Ninety'];
  const scales = ['', 'Thousand', 'Lakh', 'Crore'];

  // Convert a chunk of digits to words (Indian grouping system)
  function convertChunk(chunk, scaleIndex) {
    const n = parseInt(chunk, 10);
    if (n === 0) return '';

    let words = [];

    // Handle hundreds place (only for the last 3-digit group)
    if (scaleIndex === 0 && chunk.length === 3) {
      const hundreds = Math.floor(n / 100);
      if (hundreds > 0) {
        words.push(units[hundreds] + ' Hundred');
      }
      var remainder = n % 100;
    } else {
      var remainder = n;
    }

    // Handle tens and units
    if (remainder > 0) {
      if (remainder < 10) {
        words.push(units[remainder]);
      } else if (remainder < 20) {
        words.push(teens[remainder - 10]);
      } else {
        const ten = Math.floor(remainder / 10);
        const unit = remainder % 10;
        words.push(tens[ten]);
        if (unit > 0) {
          words.push(units[unit]);
        }
      }
    }

    return words.join(' ');
  }

  // Format number with commas (Indian grouping)
  const numStr = num.toString();
  let formattedNum = '';
  let count = 0;

  // Start from right and insert commas every 2 digits (except first 3)
  for (let i = numStr.length - 1; i >= 0; i--) {
    formattedNum = numStr[i] + formattedNum;
    count++;
    if (count === 3 && i !== 0) {
      formattedNum = ',' + formattedNum;
    } else if (count > 3 && (count - 3) % 2 === 0 && i !== 0) {
      formattedNum = ',' + formattedNum;
    }
  }

  // Split into chunks based on commas
  const chunks = formattedNum.split(',').reverse();

  // Convert each chunk and add scale word
  let words = [];
  for (let i = 0; i < chunks.length; i++) {
    const chunkWords = convertChunk(chunks[i], i);
    if (chunkWords) {
      const scale = scales[i];
      words.unshift(chunkWords + (scale ? ' ' + scale : ''));
    }
  }

  // Join with spaces and handle special cases
  let result = words.join(' ').trim();

  // Add "and" before last part if there are multiple parts
  const parts = result.split(' ');
  if (parts.length > 2 && !['Crore', 'Lakh', 'Thousand'].includes(parts[parts.length - 1])) {
    const lastSpace = result.lastIndexOf(' ');
    result = result.substring(0, lastSpace) + ' and ' + result.substring(lastSpace + 1);
  }

  return result;
};

exports.formatNumberWithCommas = (value) => {
  // Convert value to a string
  value = parseFloat(value).toFixed(2).toString();

  // Split the integer and decimal parts
  let [integerPart, decimalPart] = value.split('.');

  // Format the integer part using the Indian numbering system
  if (integerPart.length > 3) {
    let lastThree = integerPart.slice(-3);
    let rest = integerPart.slice(0, -3);
    rest = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ",");
    integerPart = rest + ',' + lastThree;
  }

  // Combine the formatted integer part with the decimal part
  return `${integerPart}.${decimalPart}`;
};

exports.dateFilterFun = (fromDate = undefined, toDate = undefined) => {
  let dateFilter = {};
  if (fromDate && toDate) {
    const startDate = new Date(fromDate);
    startDate.setHours(0, 0, 0, 0);
    const endDate = new Date(toDate);
    endDate.setHours(23, 59, 59, 999);

    return dateFilter = {
      created_at: {
        [Op.between]: [startDate, endDate],
      },
    };
  } else if (fromDate) {
    const startDate = new Date(fromDate);
    startDate.setHours(0, 0, 0, 0);
    const endDate = new Date(fromDate);
    endDate.setHours(23, 59, 59, 999);

    return dateFilter = {
      created_at: {
        [Op.between]: [startDate, endDate],
      },
    };
  } else if (toDate) {
    const startDate = new Date(toDate);
    startDate.setHours(0, 0, 0, 0);
    const endDate = new Date(toDate);
    endDate.setHours(23, 59, 59, 999);

    return dateFilter = {
      created_at: {
        [Op.between]: [startDate, endDate],
      },
    };
  }
};

// exports.sendSMS = async ({ userId, templateId, phone, variables = {}, shippingAddressId }) => {
//   try {
//     let user;
//     if (!phone) {
//       user = await User.findByPk(userId, { attributes: ["mobile_number", "first_name"] });
//       if (!user) {
//         throw new Error("User not found to send SMS!")
//       }

//       phone = user.mobile_number;

//       if (!phone) {
//         const shippingAddress = await UserAddress.findByPk(shippingAddressId, { attributes: ["mobile_number"] });
//         phone = shippingAddress.mobile_number;
//       }
//     }

//     if (variables.var1 == "name") {
//       if (!user) {
//         user = await User.findByPk(userId, { attributes: ["first_name"] });
//       }

//       variables.var1 = user.first_name || "";
//     }

//     if (variables.var2 == "name") {
//       if (!user) {
//         user = await User.findByPk(userId, { attributes: ["first_name"] });
//       }

//       variables.var2 = user.first_name || "";
//     }

//     const MSG91_AUTH_KEY = process.env.MSG91_AUTH_KEY;
//     const MSG91_SENDER_ID = process.env.MSG91_SENDER_ID;

//     const payload = {
//       flow_id: templateId,
//       sender: MSG91_SENDER_ID,
//       mobiles: "91" + phone,
//       ...variables
//     };

//     const response = await axios.post('https://api.msg91.com/api/v5/flow/', payload, {
//       headers: {
//         'Content-Type': 'application/json',
//         authkey: MSG91_AUTH_KEY
//       }
//     });

//     console.log('SMS sent successfully:', response.data);

//     return response.data;
//   } catch (err) {
//     console.error('Error sending SMS:', err.response ? err.response.data : err.message);
//     // throw err;
//     return { success: false, error: err };  // Return failure indicator
//   }
// };

exports.numberToCurrencyWords = (num) => {
  const integerPart = Math.floor(num);
  const decimalPart = Math.round((num % 1) * 100);
  const integerWords = this.numberToIndianWords(integerPart);
  const decimalWords = decimalPart > 0 ? `and ${this.numberToIndianWords(decimalPart)} paise` : '';
  return `${integerWords} rupees ${decimalWords} only.`;
};

exports.refundPayment = async (paymentId, type = "full", amount = 0) => {
  try {
    // Fetch payment details
    const payment = await razorpay.payments.fetch(paymentId);

    if (payment.status === 'authorized') {
      // Payment needs capture first
      // console.log(`Capturing payment: ${paymentId}`);
      await razorpay.payments.capture(paymentId, payment.amount);
      // console.log("Payment captured successfully");
    } else if (payment.status === 'captured') {
      // console.log("Payment already captured");
    } else {
      throw new Error(`Cannot refund payment with status: ${payment.status}`);
    }

    // Refund now
    if (type === 'full') {
      const refund = await razorpay.payments.refund(paymentId);
      // console.log("Full refund successful:", refund);
      return refund;
    } else if (type === 'partial') {
      if (!amount || isNaN(amount)) {
        throw new Error("Amount (in paise) is required for partial refund");
      }
      const refund = await razorpay.payments.refund(paymentId, { amount });
      // console.log("Partial refund successful:", refund);
      return refund;
    } else {
      throw new Error("Invalid type. Use 'full' or 'partial'.");
    }
  } catch (error) {
    console.error("Refund error:", error);
    throw error;
  }
};

exports.capturePayment = async (paymentId) => {
  try {
    // Fetch payment details
    const payment = await razorpay.payments.fetch(paymentId);

    if (payment.status === 'authorized') {
      // Capture the payment
      console.log(`Capturing payment: ${paymentId}`);
      const capturedPayment = await razorpay.payments.capture(
        paymentId,
        payment.amount // Capture full amount
      );
      // console.log("Payment captured successfully");
      return capturedPayment;
    } else if (payment.status === 'captured') {
      // console.log("Payment already captured");
      return payment; // Return existing payment details
    } else {
      throw new Error(`Cannot capture payment with status: ${payment.status}`);
    }
  } catch (error) {
    console.error("Payment capture error:", error);
    throw error; // Re-throw for handling by caller
  }
};

exports.generateSlug = (str) => {
  if (!str) return '';
  return str
    .toString()
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

exports.orderNo = async (newOrderNumber = 1) => {
  const prefix = "TBM";
  const formattedOrderNo = `${prefix}${String(newOrderNumber).padStart(4, "0")}`;
  return formattedOrderNo;
};

exports.getAverageRating = async (productId) => {
  const result = await CustomerReview.findOne({
    attributes: [
      [fn("AVG", col("rating")), "avgRating"],
      [fn("COUNT", col("id")), "totalReviews"]
    ],
    where: literal(`JSON_CONTAINS(product_ids, '[${productId}]')`)
  });

  return result.get({ plain: true });
};

exports.getAverageRatingForBrand = async ({ productId, brandId }) => {
  if (!brandId) {
    const product = await Product.findByPk(productId, {
      attributes: ["brand_id"],
      raw: true
    });
    brandId = product.brand_id;
  }

  const products = await Product.findAll({
    where: { brand_id: brandId },
    attributes: ["id"],
    raw: true
  });

  const productIds = products.map(p => p.id);

  const result = await CustomerReview.findOne({
    attributes: [
      [fn("AVG", col("rating")), "avgRating"],
      [fn("COUNT", col("id")), "totalReviews"]
    ],
    where: {
      product_id: {
        [Op.in]: productIds
      }
    },
    raw: true
  });

  return result;
};

exports.checkReturnValidity = async ({ deliveryDate, type, isReturned }) => {
  try {
    const returnSettings = await ReturnSetting.findOne({
      attributes: ["return_window", "allow_return_for_cod"],
      raw: true
    });

    // console.log("deliveryDate:", deliveryDate)

    if (!deliveryDate) {
      return {
        isValid: false,
        returnDeadline: null,
        daysRemaining: 0,
        isExpired: true,
        reason: "Order not delivered!"
      };
    }

    if (!returnSettings) {
      throw new Error("Return settings not found!");
    }

    const { return_window, allow_return_for_cod } = returnSettings;

    const deliveryDateObj = new Date(deliveryDate);

    if (isNaN(deliveryDateObj.getTime())) {
      throw new Error("Invalid delivery date!");
    }

    // Check if return is allowed for COD orders
    if (type === "COD" && !allow_return_for_cod) {
      return {
        isValid: false,
        returnDeadline: null,
        daysRemaining: 0,
        isExpired: true,
        reason: "Returns not allowed for COD orders"
      };
    }

    // Calculate the return deadline
    const returnDeadline = new Date(deliveryDateObj);
    returnDeadline.setDate(returnDeadline.getDate() + return_window);
    returnDeadline.setHours(23, 59, 59);
    const today = new Date();

    // Check if today is after the return deadline
    const isReturnExpired = (today > returnDeadline) && !isReturned;

    return {
      isValid: !isReturnExpired,
      returnDeadline: returnDeadline,
      daysRemaining: isReturnExpired ? 0 : Math.ceil((returnDeadline - today) / (1000 * 60 * 60 * 24)),
      isExpired: isReturnExpired,
      reason: isReturnExpired ? "Return period has expired" : "Return is valid"
    };
  } catch (err) {
    throw err;
  }
};

exports.sendSMS = async ({ phone, message, templateId }) => {
  try {
    const apiKey = process.env.SMS_API_KEY;
    const senderId = process.env.SMS_SENDER_ID;
    // const templateId = process.env.SMS_OTP_TEMPLATE_ID;
    // const message = `Your OTP is ${otp}. Please do not share this code. Valid for 10 minutes.`;
    // const message = `Truebuy Mart: Your OTP is ${otp}. Please do not share this code. Valid for 10 minutes.`

    const url = `https://reachconnect.in/V2/?apikey=${apiKey}&senderid=${senderId}&number=${phone}&message=${message}`;

    // console.log("sending sms:", url)
    const options = {
      method: "GET",
      url: url,
      headers: { "Content-Type": "application/JSON" },
    };

    const { data: response } = await axios.request(options);
    // console.log("data:", response);

    if (response.type == "error") {
      throw new Error(response.message);
    }

    return response;

  } catch (error) {
    console.error("SMS Error:", error.response?.data || error.message);
    return { status: false, message: "SMS not sent" };
  }
};

