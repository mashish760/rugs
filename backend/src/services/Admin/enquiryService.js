const { getImageUrl } = require("../../config/helpers");
const { sequelize } = require("../../models");
const EnquiryDetail = require("../../models/enquiryDetailModel");
const Enquiry = require("../../models/enquiryModel");
const Media = require("../../models/mediaModel");
const Product = require("../../models/productModel");
const User = require("../../models/userModel");

// exports.list = async ({userId, status, enquiryId, page, pageSize }) => {
//     try {
//         const offset = (page - 1) * pageSize;
        
//         const whereClause = {};
//         if (status) whereClause.status = status;
//         if (enquiryId) whereClause.id = enquiryId;
//         if (userId) whereClause.user_id = userId;

//         const enquiries = await Enquiry.findAll({
//             where: { ...whereClause },
//             include: [
//                 {
//                     model: EnquiryDetail,
//                     include: {
//                         model: Product,
//                         attributes: ["id", "title", "sku", "thumbnail_image"],
//                         include: {
//                             model: Media,
//                             as: "Thumbnail",
//                             attributes: ["id", "file"],
//                         }
//                     }
//                 },
//                 {
//                     model: User,
//                     as: "user",
//                     attributes: ["id", "email", "mobile_number", "company_name"]
//                 },
//             ],
//             limit: pageSize,
//             offset
//         });

//         const mappedEnquiry = enquiries.map(enquiry => ({
//             ...enquiry,
//             // enquiry.user.product.thumbnail_image = 
//         }));

//         return {
//             status: true,
//             statusCode: 200,
//             message: "Enquiries fetched successfully.",
//             data: enquiries
//         };

//     } catch (error) {
//         console.error("Enquiry list error:", error);
//         return {
//             status: false,
//             statusCode: error.statusCode || 500,
//             message:
//                 error.statusCode == 400
//                     ? error.message
//                     : "Something went wrong!",
//             data: [],
//         };
//     }
// };

exports.list = async ({ userId, status, enquiryId, page = 1, pageSize = 10 }) => {
    try {
        const offset = (page - 1) * pageSize;

        const whereClause = {};
        if (status) whereClause.status = status;
        if (enquiryId) whereClause.id = enquiryId;
        if (userId) whereClause.user_id = userId;

        // ✅ Get total count for pagination
        const totalRecords = await Enquiry.count({ where: whereClause });

        const enquiries = await Enquiry.findAll({
            where: whereClause,
            include: [
                {
                    model: EnquiryDetail,
                    include: {
                        model: Product,
                        attributes: ["id", "title", "sku", "thumbnail_image"],
                        include: [
                            {
                                // ✅ Same as product list
                                model: Media,
                                as: "Thumbnail",
                                attributes: ["id", "file"],
                            }
                        ]
                    }
                },
                {
                    model: User,
                    as: "user",
                    attributes: ["id", "email", "mobile_number", "company_name"]
                },
            ],
            limit: pageSize,
            offset,
            order: [["id", "DESC"]],
        });

        // console.log("enquiries:", enquiries)

        // ✅ Format enquiry response exactly like product list formatting
        const formatted = enquiries.map(enquiry => {
            const enquiryPlain = enquiry.get({ plain: true });

            // console.log("enquiryPlain:", enquiryPlain)

            const details = enquiryPlain.enquiry_details?.map(detail => {
                const product = detail.Product;

                // console.log("product:", product);

                return {
                    id: detail.id,
                    product_id: product?.id,
                    title: product?.title,
                    sku: product?.sku,

                    // ✅ Correct thumbnail image (same helper you use everywhere)
                    thumbnail_url: getImageUrl(product?.Thumbnail?.file),

                    quantity: detail.quantity,
                    price: detail.price,
                    description: detail.description
                };
            }) || [];

            return {
                id: enquiryPlain.id,
                user: enquiryPlain.user,
                status: enquiryPlain.status,
                details,
                created_at: enquiryPlain.created_at,
            };
        });

        return {
            status: true,
            statusCode: 200,
            message: "Enquiries fetched successfully.",
            data: {
                enquiries: formatted,
                totalRecords,
                totalPages: Math.ceil(totalRecords / pageSize),
                currentPage: page,
            },
        };

    } catch (error) {
        console.error("Enquiry list error:", error);
        return {
            status: false,
            statusCode: error.statusCode || 500,
            message:
                error.statusCode == 400
                    ? error.message
                    : "Something went wrong!",
            data: [],
        };
    }
};

