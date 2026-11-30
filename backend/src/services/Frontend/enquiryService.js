const { sequelize } = require("../../models");
const EnquiryDetail = require("../../models/enquiryDetailModel");
const Enquiry = require("../../models/enquiryModel");
const Media = require("../../models/mediaModel");
const Product = require("../../models/productModel");

// exports.CreateOrder = async (reqBody, req) => {
//   try {
//     const userId = reqBody.user_id;

//     const cartItems = await Cart.findAll({
//       where: { user_id: userId },
//     });

//     if (cartItems.length === 0) {
//       return {
//         status: false,
//         statusCode: 400,
//         message: "No items found.",
//         data: [],
//       };
//     }

//     // Check stock availability
//     for (const cartItem of cartItems) {
//       const productVariant = await ProductVarient.findOne({
//         where: {
//           product_id: cartItem.product_id,
//           id: cartItem.varient_id,
//         },
//       });

//       if (productVariant) {
//         if (productVariant.stack_quantity < cartItem.total_qtn) {
//           return {
//             status: false,
//             statusCode: 400,
//             message: `Item ${cartItem.product_id} variant is out of stock.`,
//             data: [],
//           };
//         }
//       } else {
//         const baseProduct = await Product.findOne({
//           where: { id: cartItem.product_id },
//         });

//         if (!baseProduct || baseProduct.stack_quantity < cartItem.total_qtn) {
//           return {
//             status: false,
//             statusCode: 400,
//             message: `Item ${cartItem.product_id} is out of stock.`,
//             data: [],
//           };
//         }
//       }
//     }

//     // Count and total
//     const cartCount = await Cart.count({
//       where: { user_id: userId },
//     });

//     const totalAmount = await Cart.sum('total_amount', {
//       where: { user_id: userId },
//     });

//     // Generate Order Number
//     const prefix = 'TBM';
//     const lastOrder = await Order.findOne({
//       order: [['id', 'DESC']],
//       attributes: ['order_no'],
//     });

//     let newOrderNumber = 1;
//     if (lastOrder && lastOrder.order_no) {
//       const lastNumber = parseInt(lastOrder.order_no.replace(prefix, ''), 10);
//       newOrderNumber = lastNumber + 1;
//     }

//     const formattedOrderNo = `${prefix}${String(newOrderNumber).padStart(4, '0')}`;

//     // Create Order
//     const order = await Order.create({
//       order_no: formattedOrderNo,
//       user_id: userId,
//       billing_address: reqBody.billing_address,
//       shiping_address: reqBody.shiping_address,
//       total_itmes: cartCount,
//       source: reqBody.source,

//       sub_total_amount:
//       shipping_charges:
//       supply_type:

//       total_amount: totalAmount,
//       payment_status: reqBody.payment_status,
//       order_status: data.payment_status == "Paid"
//         ? "processing"
//         : "pending",
//       order_type: reqBody.order_type,
//       payment_mode: reqBody.payment_mode,
//       utr_number: reqBody.utr_number,
//     });
//     // Create Order Details
//     for (const cartItem of cartItems) {
//       await OrderDetail.create({
//         order_id: order.id,
//         product_id: cartItem.product_id,
//         varient_id: cartItem.varient_id,
//         total_qtn: cartItem.total_qtn,
//         unit_price: cartItem.unit_price,
//         total_amount: cartItem.total_amount,
//       });
//     }

//     await Cart.destroy({
//       where: { user_id: userId },
//     });

//     return {
//       status: true,
//       statusCode: 200,
//       message: "Order placed successfully.",
//       data: order,
//     };

//   } catch (error) {
//     console.error("Order creation error:", error);
//     return {
//       status: false,
//       statusCode: 500,
//       message: "Something went wrong while placing the order.",
//       data: [],
//     };
//   }
// };

exports.CreateEnquiry = async (reqBody) => {
    try {
        const userId = reqBody.user_id;

        if (reqBody.user_role != "b2b") {
            return {
                status: false,
                statusCode: 403,
                message: "Enquiry only allowed for B2B users.",
                data: {}
            };
        }

        const enquiryData = {
            user_id: userId,
            description: reqBody.description || null,
        };

        // console.log("reqBody:", reqBody)
        // console.log("reqBody.enquiryDetailData:", reqBody.enquiryDetailData)

        const enquiryDetailData = Array.isArray(reqBody.enquiryDetailData)
            ? reqBody.enquiryDetailData
            : JSON.parse(reqBody.enquiryDetailData);

        const productIds = enquiryDetailData.map(enquiry => enquiry.product_id);

        // console.log("enquiryDetailData:", enquiryDetailData)d

        const transaction = await sequelize.transaction();
        try {
            const enquiry = await Enquiry.create(enquiryData, { transaction });

            const mappedEnquiryDetail = enquiryDetailData.map(product => ({
                ...product,
                enquiry_id: enquiry.id
            }));

            const enquiryDetails = await EnquiryDetail.bulkCreate(mappedEnquiryDetail, { transaction });

            await transaction.commit();
            return {
                status: true,
                statusCode: 200,
                message: "Enquiry placed successfully.",
                data: {}
            };
        } catch (err) {
            // console.log("err:", err);
            await transaction.rollback();
            throw err;
        }
    } catch (error) {
        console.error("Enquiry creation error:", error);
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

exports.list = async ({ userId, status, enquiryId, page, pageSize }) => {
    try {
        const offset = (page - 1) * pageSize;
        
        const whereClause = {};
        if (status) whereClause.status = status;
        if (enquiryId) whereClause.id = enquiryId;

        // console.log("whereClause:", whereClause)

        let {rows: enquiries, count} = await Enquiry.findAndCountAll({
            where: { ...whereClause, user_id: userId },
            include: {
                model: EnquiryDetail,
                include: {
                    model: Product,
                    attributes: ["id", "title", "thumbnail_image"],
                },
            },
            limit: pageSize,
            order: [
                ["id", "DESC"],
                [EnquiryDetail, "id", "DESC"]
            ],
            offset
        });

        // console.log("enquiries:", enquiries)

        const mediaIds = enquiries.flatMap(enquiry => {
            // console.log("enquiry:", enquiry)
            return (enquiry.enquiry_details || []).map( detail =>
                detail.Product?.thumbnail_image
            )
        }).filter(Boolean);

        const media = await Media.findAll({
            where: { id: mediaIds },
            raw: true
        });

        const mediaMap = new Map(
            media.map(m => [m.id, m])
        );

        enquiries = enquiries.map(enquiry => {
            const enquiryJSON = enquiry.toJSON(); // safe conversion

            // console.log("enquiryJSON:", enquiryJSON)

            enquiryJSON.enquiry_details = (enquiryJSON.enquiry_details || []).map(detail => {
                const thumbId = detail.Product?.thumbnail_image;

                return {
                    ...detail,
                    Product: {
                        ...detail.Product,
                        thumbnail_image: mediaMap.get(thumbId)?.file
                            ? process.env.AWS_URL + "/" + mediaMap.get(thumbId)?.file
                            : null
                    }
                };
            });

            return enquiryJSON;
        });

        // console.log("enquiries:", enquiries)


        return {
            status: true,
            statusCode: 200,
            message: "Enquiries fetched successfully.",
            data: {
                enquiries,
                totalRecords: count,
                totalPages: Math.ceil(count / pageSize),
                currentPage: parseInt(page),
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
