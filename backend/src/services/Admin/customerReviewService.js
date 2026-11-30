const { Op, fn, col, where } = require("sequelize");
const Page = require("../../models/pageModel");
const { validateProductIds } = require("./productService");
const Product = require("../../models/productModel");
const CustomerReview = require("../../models/customerReviewModel");
const User = require("../../models/userModel");
const Media = require("../../models/mediaModel");
const helpers = require("../../config/helpers.js");
const { validateMediaIds } = require("./mediaService");

exports.store = async (data) => {
    try {
        // validating product IDs
        // console.log("data.product_ids:", data.product_ids)
        const missingProductIds = await validateProductIds(data.product_ids);
        if (missingProductIds.length) {
            return {
                status: false,
                statusCode: 400,
                message: `Product ID(s) ${missingProductIds} doesn't exist.`,
                data: {}
            };
        }

        // validating customer IDs
        if (data.customer_id) {
            const missingCustomerIds = await validateCustomerIds([data.customer_id]);
            if (missingCustomerIds.length) {
                return {
                    status: false,
                    statusCode: 400,
                    message: `Customer ID ${missingCustomerIds} doesn't exist.`,
                    data: {}
                };
            }
        }

        // validating media IDs
        if (data.media_ids) {
            const missingMediaIds = await validateMediaIds(data.media_ids);
            if (missingMediaIds.length) {
                return {
                    status: false,
                    statusCode: 400,
                    message: `Media ID ${missingMediaIds} doesn't exist.`,
                    data: {}
                };
            }
        }

        const customerReview = await CustomerReview.create(data);

        return {
            status: true,
            statusCode: 200,
            message: "Customer Review created successfully.",
            data: {}
        };
    } catch (err) {
        console.log(err);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong during review creation.",
            data: {}
        };
    }
};

exports.update = async ({ data, customerReviewId }) => {
    try {

        const customerReview = await CustomerReview.findByPk(customerReviewId);
        if (!customerReview) {
            return {
                status: true,
                statusCode: 400,
                message: "Customer review ID not found!.",
                data: {}
            };
        }

        // validating product IDs
        const missingProductIds = await validateProductIds(data.product_ids);
        if (missingProductIds.length) {
            return {
                status: false,
                statusCode: 400,
                message: `Product ID(s) ${missingProductIds} doesn't exist.`,
                data: {}
            };
        }

        // validating customer IDs
        if (data.customer_id) {
            const missingCustomerIds = await validateCustomerIds([data.customer_id]);
            if (missingCustomerIds.length) {
                return {
                    status: false,
                    statusCode: 400,
                    message: `Customer ID ${missingCustomerIds} doesn't exist.`,
                    data: {}
                };
            }
        }

        // validating media IDs
        if (data.media_ids) {
            const missingMediaIds = await validateMediaIds(data.media_ids);
            if (missingMediaIds.length) {
                return {
                    status: false,
                    statusCode: 400,
                    message: `Media ID ${missingMediaIds} doesn't exist.`,
                    data: {}
                };
            }
        }

        await customerReview.update(data);

        return {
            status: true,
            statusCode: 200,
            message: "Customer Review updated successfully.",
            data: {}
        };
    } catch (err) {
        console.log(err);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong during updation!",
            data: {}
        };
    }
};

// Helper function to safely parse JSON or array-like strings
const parseIds = (input) => {
  if (!input) return [];
  
  try {
    // If it's already an array, return it
    if (Array.isArray(input)) return input;
    
    // Try to parse as JSON first
    const parsed = JSON.parse(input);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    // If JSON parsing fails, try to handle array-like strings (e.g., "[1, 2, 3]")
    const match = input.match(/^\[(.*)\]$/);
    if (match) {
      try {
        const items = match[1].split(',').map(item => {
          const num = parseInt(item.trim(), 10);
          return isNaN(num) ? null : num;
        }).filter(item => item !== null);
        return items;
      } catch (e) {
        return [];
      }
    }
    return [];
  }
};

exports.list = async ({ page = 1, pageSize = 10, id, search }) => {
    try {
        let whereClause = {};
        if (id) whereClause.id = id;
        let matchedCustomerIds = [];
        if (search) {
            const matchedCustomers = await User.findAll({
                where: where(
                    fn("CONCAT", col("first_name"), " ", col("last_name")),
                    {
                        [Op.like]: `%${search}%`
                    }
                ),
                attributes: ["id"],
                raw: true
            });
            matchedCustomerIds = matchedCustomers.map(c => c.id);
        }

        let matchedProductIds = [];
        if (search) {
            const matchedProducts = await Product.findAll({
                where: {
                    title: { [Op.like]: `%${search}%` }
                },
                attributes: ["id"],
                raw: true
            });
            matchedProductIds = matchedProducts.map(p => p.id);
        }

        if (search) {
            whereClause = {
                ...whereClause,
                [Op.or]: [
                    matchedCustomerIds.length > 0 ? { customer_id: { [Op.in]: matchedCustomerIds } } : null,
                    ...matchedProductIds.map(id =>
                        where(fn('JSON_CONTAINS', col('product_ids'), JSON.stringify(id)), true)
                    )
                ].filter(Boolean)
            };
        }

        const { rows: reviews, count } = await CustomerReview.findAndCountAll({
            where: whereClause,
            order: [["created_at", "DESC"]],
            limit: pageSize,
            offset: (page - 1) * pageSize,
            raw: true,
        });

        const allProductIds = [
            ...new Set(
                reviews.map(r => r.product_id)
            )
        ];

        let products = [];
        if (allProductIds.length) {
            products = await Product.findAll({
                where: { id: allProductIds },
                attributes: ['id', 'title', 'thumbnail_image'],
                raw: true,
            });
        }

        const mediaIds = [
            ...new Set(
                reviews.flatMap(r => parseIds(r.media_ids))
            ),
            ...products.map(p => p.thumbnail_image)
        ].filter(Boolean);

        let media = [];
        if (mediaIds.length) {
            media = await Media.findAll({
                where: { id: mediaIds },
                attributes: ['id', [fn('CONCAT', process.env.AWS_URL, '/', col('file')), 'file']],
                raw: true,
            });
        }
        products = products.map(prod => ({
            ...media.find(image => image.id === prod.thumbnail_image) ?? { file: helpers.getImageUrl() },
            ...prod,
        }));

        const customerIds = reviews.map(r => r.customer_id).filter(Boolean);
        let customers = [];
        if (customerIds.length) {
            customers = await User.findAll({
                where: { id: customerIds },
                attributes: ["id", [fn('CONCAT', col('first_name'), " ", col('last_name')), 'name']],
                raw: true
            });
        }

        const data = reviews.map(review => {
            const reviewMediaIds = parseIds(review.media_ids);
            const customer = customers.find(c => c.id === review.customer_id);

            return {
                ...review,
                media: media.filter(m => reviewMediaIds.includes(m.id)),
                product: products.filter(p => p.id == review.product_id),
                customer: { id: customer?.id, name: customer?.name },
            };
        });

        return {
            status: true,
            statusCode: 200,
            message: "Customer Review(s) fetched successfully.",
            data: { reviews: data, count }
        };
    } catch (err) {
        console.error(err);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong while fetching data!",
            data: {}
        };
    }
};

exports.delete = async (customerReviewId) => {
    try {
        const deletedCount = await CustomerReview.destroy({ where: { id: customerReviewId } });
        if (deletedCount === 0) {
            return {
                status: false,
                statusCode: 404,
                message: "Customer Review not found or already deleted.",
                data: {}
            };
        }

        return {
            status: true,
            statusCode: 200,
            message: "Customer Review deleted successfully.",
            data: {}
        };
    } catch (err) {
        console.log(err);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong during page deletion.",
            data: {}
        };
    }
};

const validateCustomerIds = async (customerIds) => {
    try {
        const customers = await User.findAll({
            where: { id: customerIds },
            attributes: ["id"]
        });

        const foundIds = customers.map(customer => customer.id);
        const missingIds = customerIds.filter(id => !foundIds.includes(Number(id)));

        // console.log("foundIds:", foundIds)
        // console.log("missingIds:", missingIds)
        return missingIds;
    } catch (err) {
        throw err;
    }
};