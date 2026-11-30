const { Op, fn, col } = require("sequelize");
const { sequelize } = require("../../models/index.js");

const OrderDetails = require("../../models/oderDetailsModels");
const User = require("../../models/userModel");
const CustomerReview = require("../../models/customerReviewModel.js")
const helpers = require("../../config/helpers.js");

exports.create = async (reqBody, files) => {
  try {
    const { orderId, productId: product_id, user_id, review, rating, description } = reqBody;

    if (!orderId || !product_id) {
      return {
        status: false,
        statusCode: 400,
        message: "Order ID and product ID are required.",
        data: {},
      };
    }

    // ✅ Check if the product belongs to the order
    const orderItem = await OrderDetails.findOne({
      where: { order_id: orderId, product_id }
    });

    if (!orderItem) {
      return {
        status: false,
        statusCode: 400,
        message: "This product does not belong to the order.",
        data: {},
      };
    }

    // ✅ Find existing review (allow update)
    let existingReview = await CustomerReview.findOne({
      where: { order_id: orderId, product_id, customer_id: user_id }
    });

    // ✅ Fetch user details for name
    const user = await User.findOne({ where: { id: user_id } });

    // ✅ Upload images
    const images = [];

    for (let i = 0; i < files.length; i++) {
      try {
        const fileName =
          process.env.REVIEW_IMAGES_URL +
          `Order_${orderId}_Product_${product_id}_${i + 1}`;

        await helpers.uploadToS3(files[i].buffer, fileName, "image/jpeg");
        images.push(fileName);
      } catch (err) {
        return {
          status: false,
          statusCode: 400,
          message: "Failed to upload images!",
          data: {},
        };
      }
    }

    // ✅ If review exists → update it
    if (existingReview) {
      await existingReview.update({
        review,
        rating,
        description: description || null,
        images: images.length > 0 ? images : existingReview.images
      });

      return {
        status: true,
        statusCode: 200,
        message: "Your review has been updated successfully!",
        data: {},
      };
    }

    // ✅ Else → create new review
    await CustomerReview.create({
      product_id,
      review,
      customer_id: user_id,
      customer_name: `${user.first_name} ${user.last_name}`,
      rating,
      order_id: orderId,
      description: description || null,
      images
    });

    return {
      status: true,
      statusCode: 200,
      message: "Your review has been submitted. Thank you for your feedback!",
      data: {},
    };

  } catch (err) {
    console.log(err);
    return {
      status: false,
      statusCode: 500,
      message: "Something went wrong during review creation.",
      data: {},
    };
  }
};

exports.getReviewsByProductId = async (productId) => {
  try {
    if (!productId) {
      return {
        status: false,
        statusCode: 400,
        message: "Product ID is required.",
        data: {},
      };
    }

    let reviews = await CustomerReview.findAll({
      where: { product_id: productId, is_approved: true },
      attributes: ["id", "review", "rating", "customer_name", "images", "created_at"],
      order: [["created_at", "DESC"]],
    });

    reviews = reviews.map(r => ({
      ...r.get(),
      images: (r.images || []).map(image => process.env.AWS_URL + "/" + image)
    }));

    return {
      status: true,
      statusCode: 200,
      message: "Reviews fetched successfully.",
      data: reviews,
    };

  } catch (err) {
    console.log(err);
    return {
      status: false,
      statusCode: 500,
      message: "Something went wrong while fetching reviews.",
      data: {},
    };
  }
};
