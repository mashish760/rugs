const Order = require("../../models/orderModel");
const User = require("../../models/userModel");
const UserAddress = require("../../models/userAddressModel");
const OrderDetail = require("../../models/oderDetailsModels");
const Media = require("../../models/mediaModel");

const { Op } = require("sequelize");
const Product = require("../../models/productModel");
const ProductVariant = require("../../models/productVariantModel");
const { getImageUrl } = require('../../config/helpers');
const HsnTax = require("../../models/hsnTaxModel");
const GlobalTax = require("../../models/globalTaxModel");
const CouponCode = require("../../models/couponCodeModel");
const CompanyDetail = require("../../models/companyDetailsModel");
const ShippingCharge = require("../../models/shippingChargesModel");
const walletTransactionService = require("./walletTransactionService");
const { sequelize } = require("../../models");
const WalletTransaction = require("../../models/walletTransactionModel");
const Return = require("../../models/returnModel");
const Warehouse = require("../../models/warehouseModel");
const ShippingLoginDetails = require("../../models/shippingLoginDetails");
const helpers = require("../../config/helpers");
const { returnRejection, returnConfirm } = require("../../config/emailMessages");
const { default: axios } = require("axios");
const ReturnSetting = require("../../models/returnSettingModel");
const { returnConfirmedMessage } = require("../../config/smsMessages");

exports.confirmReturn = async (returnId) => {
    const transaction = await sequelize.transaction();
    try {
        const returnOrder = await Return.findByPk(returnId);
        if (!returnOrder) return {
            status: false,
            statusCode: 400,
            message: "Return ID not found!",
            data: {},
        };

        if (returnOrder.request_status == "Confirmed") return {
            status: false,
            statusCode: 400,
            message: "Return already confirmed!",
            data: {},
        };
        else if (returnOrder.request_status == "Rejected") return {
            status: false,
            statusCode: 400,
            message: "Return for this order has been rejected!",
            data: {},
        };

        const placedOrder = await Order.findByPk(returnOrder.order_id, {
            include: {
                model: OrderDetail,
                paranoid: false,
                as: "order_details"
            },
            transaction
        });

        // Create return shipping api
        const productOrders = placedOrder.order_details.filter(order => !order.varient_id);
        const variantOrders = placedOrder.order_details.filter(order => order.varient_id);
        const shipmentCreationData = await createShipmentReturnOrder({
            order: placedOrder,
            returnOrder,
            orderedVariantDetails: variantOrders,
            orderedProductDetails: productOrders,
            type: "Return"
        });

        let awbData;
        try {
            awbData = await createAWB({ shipmentId: shipmentCreationData.shipment_id });
        } catch (error) {
            console.error("AWB creation error:", error);
            return {
                status: false,
                statusCode: error.statusCode,
                message: error.message,
                data: [],
            };
        }

        const updationData = {
            request_status: "Confirmed",
            return_date_time: new Date(),

            shipment_order_id: shipmentCreationData.order_id,
            shipment_id: shipmentCreationData.shipment_id,
            shipment_order_response: shipmentCreationData,
            awb_code: awbData.response.data.awb_code,
            shipment_awb_response: awbData,
            courier_company_id: awbData.response.data.courier_company_id,
            courier_name: awbData.response.data.courier_name
        };

        await Return.update(updationData, { where: { id: returnId }, transaction });

        placedOrder.order_status = 'returned';
        await placedOrder.save({ transaction });
        await transaction.commit();

        const user = await User.findByPk(placedOrder.user_id, { attributes: ["id", "first_name", "email", "mobile_number"], raw: true });
        let email = user.email;
        if (!email) {
            const shippingAddress = UserAddress.findByPk(placedOrder.shiping_address, { attributes: ["email"] });
            email = shippingAddress.email;
        }
        const settings = await ReturnSetting.findOne({ attributes: ["max_days_for_refund"] });

        const message = returnConfirm({
            baseUrl: process.env.WEB_BASE_URL,
            name: user.first_name || "",
            orderNum: placedOrder.order_no,
            orderId: placedOrder.id,
            refundDays: settings.max_days_for_refund
        });

        helpers.sendMail({ to: user.email, subject: "Return Confirmed", message });

        // Send SMS
        const smsMessage = returnConfirmedMessage(user.first_name, placedOrder.order_no);
        await helpers.sendSMS({ phone: user.mobile_number, message: smsMessage });

        return {
            status: true,
            statusCode: 200,
            message: "Return confirmed.",
            data: {},
        };

    } catch (error) {
        await transaction.rollback();
        console.error("Return confirmation error:", error);
        return {
            status: false,
            statusCode: 500,
            message: error.statusCode == 400 ? error.message : "Something went wrong!",
            data: [],
        };
    }
};

exports.rejectReturn = async (returnId, rejectionReason) => {
    const transaction = await sequelize.transaction();
    try {
        const returnOrder = await Return.findByPk(returnId);
        if (!returnOrder) return {
            status: false,
            statusCode: 400,
            message: "Return ID not found!",
            data: {},
        };

        if (returnOrder.request_status == "Confirmed") return {
            status: false,
            statusCode: 400,
            message: "Return already confirmed!",
            data: {},
        };

        if (returnOrder.request_status == "Rejected") return {
            status: false,
            statusCode: 400,
            message: "Return already rejected!",
            data: {},
        };

        const placedOrder = await Order.findByPk(returnOrder.order_id, {
            include: {
                model: OrderDetail,
                paranoid: false,
                as: "order_details"
            },
            transaction
        });

        const updationData = {
            request_status: "Rejected",
            reason_for_rejection: rejectionReason
        };

        await Return.update(updationData, { where: { id: returnId }, transaction });

        // Sending Email
        const orderNum = placedOrder.order_no;
        const user = await User.findByPk(placedOrder.user_id, { attributes: ["first_name", "email"] });

        let email = user.email;
        if (!email) {
            const shippingAddress = UserAddress.findByPk(placedOrder.shiping_address, { attributes: ["email"] });
            email = shippingAddress.email;
        }

        const message = returnRejection({
            baseUrl: process.env.WEB_BASE_URL,
            name: user.first_name || "",
            orderNum,
            rejectionReason
        });

        // console.log("user.email:", user.email)

        helpers.sendMail({ to: user.email, subject: "Return Rejected", message });

        await placedOrder.save({ transaction });
        await transaction.commit();

        return {
            status: true,
            statusCode: 200,
            message: "Return Rejected.",
            data: {},
        };

    } catch (error) {
        await transaction.rollback();
        console.error("Return rejection error:", error);
        return {
            status: false,
            statusCode: 500,
            message: error.statusCode == 400 ? error.message : "Something went wrong!",
            data: [],
        };
    }
};

exports.createReturn = async (data) => {
    const transaction = await sequelize.transaction();
    try {
        const placedOrder = await Order.findByPk(data.orderId, {
            // attributes: [ "id", "cancellation_reason", "order_status" ],
            include: [
                {
                    model: OrderDetail,
                    paranoid: false,
                    as: "order_details"
                },
                {
                    model: Return,
                },
            ],
            transaction
        });

        if (!placedOrder) return {
            status: false,
            statusCode: 400,
            message: "Order ID not found!",
            data: {},
        };

        if (placedOrder.Return) return {
            status: false,
            statusCode: 400,
            message: "Order already returned!",
            data: {},
        };

        if (placedOrder.order_status != "delivered") return {
            status: false,
            statusCode: 400,
            message: "Only delivered orders can be returned!",
            data: {},
        };

        const creationData = {
            order_id: data.orderId,
            request_status: "Confirmed",
            shipment_status: "In-process",
            reason: data.reason,
            remark: data.remark,
            request_date_time: new Date(),
            return_date_time: new Date(),
            refund_type: data.refundType,
            source: "Admin"
        };

        const returnOrder = await Return.create(creationData, { transaction });

        // Create return shipping api
        const productOrders = placedOrder.order_details.filter(order => !order.varient_id);
        const variantOrders = placedOrder.order_details.filter(order => order.varient_id);

        const shipmentCreationData = await createShipmentReturnOrder({
            order: placedOrder,
            returnOrder,
            orderedVariantDetails: variantOrders,
            orderedProductDetails: productOrders,
            type: "Return"
        });
        returnOrder.shipment_order_id = shipmentCreationData.order_id;
        returnOrder.shipment_id = shipmentCreationData.shipment_id;
        returnOrder.shipment_order_response = shipmentCreationData;

        const awbData = await createAWB({ shipmentId: shipmentCreationData.shipment_id });
        returnOrder.awb_code = awbData.response.data.awb_code;
        returnOrder.shipment_awb_response = awbData;
        returnOrder.courier_company_id = awbData.response.data.courier_company_id;
        returnOrder.courier_name = awbData.response.data.courier_name;

        placedOrder.order_status = "returned";

        await placedOrder.save({ transaction });
        await returnOrder.save({ transaction });
        await transaction.commit();

        const user = await User.findByPk(placedOrder.user_id, { attributes: ["id", "first_name", "email", "mobile_number"], raw: true });
        let email = user.email;
        if (!email) {
            const shippingAddress = UserAddress.findByPk(placedOrder.shiping_address, { attributes: ["email"] });
            email = shippingAddress.email;
        }

        const settings = await ReturnSetting.findOne({ attributes: ["max_days_for_refund"] });

        const message = returnConfirm({
            baseUrl: process.env.WEB_BASE_URL,
            name: user.first_name || "",
            orderNum: placedOrder.order_no,
            orderId: placedOrder.id,
            refundDays: settings.max_days_for_refund
        });

        helpers.sendMail({ to: user.email, subject: "Return Confirmed", message });

        // Send SMS
        const smsMessage = returnConfirmedMessage(user.first_name, placedOrder.order_no);
        await helpers.sendSMS({ phone: user.mobile_number, message: smsMessage });

        return {
            status: true,
            statusCode: 200,
            message: "Return placed successfully.",
            data: {},
        };

    } catch (error) {
        await transaction.rollback();
        console.error("Return creation error:", error);

        if (error.statusCode == 350) {
            return {
                status: false,
                statusCode: 500,
                message: error.message ? error.message : "Something went wrong!",
                data: [],
            };
        }

        return {
            status: false,
            statusCode: 500,
            message: error.statusCode == 400 ? error.message : "Something went wrong!",
            data: [],
        };
    }
};

exports.list = async ({ page, pageSize, search, id, requestStatusFilter, shipmentStatusFilter, fromDate = undefined, toDate = undefined, returnStatus }) => {
    try {
        let whereClause = {};
        if (id) whereClause.id = id;

        let dateFilter = helpers.dateFilterFun(fromDate, toDate);
        if (dateFilter) {
            whereClause.created_at = dateFilter?.created_at;
        }

        if (returnStatus) {
            whereClause = { ...whereClause, request_status: returnStatus };
        }

        if (requestStatusFilter) whereClause.request_status = requestStatusFilter;
        if (shipmentStatusFilter) whereClause.shipment_status = shipmentStatusFilter; // Changed to correct field

        let orderInclude = {
            model: Order,
            attributes: ["order_no"],
            include: {
                model: User,
                attributes: ["id", "first_name", "last_name"],
                as: "user"
            }
        };

        if (search) {
            whereClause[Op.or] = [
                { '$Order.order_no$': { [Op.like]: `%${search}%` } },
                { '$Order.user.first_name$': { [Op.like]: `%${search}%` } },
                { '$Order.user.last_name$': { [Op.like]: `%${search}%` } },
                {
                    [Op.and]: [
                        { '$Order.user.first_name$': { [Op.like]: `%${search.split(' ')[0]}%` } },
                        { '$Order.user.last_name$': { [Op.like]: `%${search.split(' ')[1] || ''}%` } }
                    ]
                }
            ];
        }

        let { rows: returnRecords, count } = await Return.findAndCountAll({
            where: whereClause,
            include: orderInclude,
            order: [["created_at", "DESC"]],
            limit: pageSize,
            offset: (page - 1) * pageSize,
            subQuery: false
        });

        const processedReturns = returnRecords.map(returnData => {
            const orderNo = returnData.Order?.order_no || null;
            const custName = returnData.Order?.user
                ? `${returnData.Order.user.first_name} ${returnData.Order.user.last_name}`
                : null;
            const custId = returnData.Order?.user?.id || null;

            if (returnData.dataValues?.Order) {
                delete returnData.dataValues.Order;
            }

            return {
                ...returnData.dataValues,
                orderNo,
                custName,
                custId,
                images: Array.isArray(returnData?.images)
                    ? returnData.images.map(image => process.env.AWS_URL + "/" + image)
                    : []
            };
        });

        return {
            status: true,
            statusCode: 200,
            message: "Data fetched successfully.",
            data: { returns: processedReturns, count }
        };
    } catch (err) {
        console.error(err);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong while fetching data.",
            data: [],
        };
    }
};

const createShipmentReturnOrder = async ({ order, returnOrder, orderedVariantDetails, orderedProductDetails, warehouseId, type }) => {
    try {
        // console.log("orderedVariantDetails:", orderedVariantDetails)
        // console.log("orderedProductDetails:", orderedProductDetails)

        const whereClause = warehouseId
            ? { id: warehouseId }
            : {};

        const warehouse = await Warehouse.findOne({
            where: whereClause,
        });

        // console.log("order.shiping_address:", order.shiping_address)
        const pickupAddress = await UserAddress.findByPk(order.shiping_address, { paranoid: false });

        // console.log("pickupAddress:", pickupAddress)

        const shippingParams = {
            shipping_customer_name: warehouse.name,
            // shipping_last_name: warehouse.last_name,
            shipping_address: warehouse.address,
            shipping_city: warehouse.city,
            shipping_pincode: warehouse.pin,
            shipping_state: warehouse.state,
            shipping_country: warehouse.country,
            shipping_email: warehouse.email,
            shipping_phone: warehouse.phone,
        };

        const pickupParams = {
            pickup_customer_name: pickupAddress?.first_name,
            pickup_last_name: pickupAddress?.last_name,
            pickup_address: pickupAddress?.address,
            pickup_city: pickupAddress?.city,
            pickup_pincode: pickupAddress?.pincode,
            pickup_state: pickupAddress?.state,
            pickup_country: pickupAddress?.country,
            pickup_email: pickupAddress?.email,
            pickup_phone: pickupAddress?.phone_number,
        };

        const variantIds = orderedVariantDetails.map(variant => variant.id);
        const variantProductIds = orderedVariantDetails.map(variant => variant.product_id);
        const productIds = orderedProductDetails.map(product => product.product_id);

        const products = await Product.findAll({
            where: { id: [...variantProductIds, ...productIds] },
            attributes: ["id", "title", "sku", "weight", "weight_unit", "lenght", "lenght_unit", "height", "height_unit", "width", "width_unit"],
            include: {
                model: ProductVariant,
                paranoid: false
            }
        });

        let maxLength = 0;
        let maxBreadth = 0;
        let totalHeight = 0;
        let totalWeight = 0;

        // console.log("orderedProductDetails:", orderedProductDetails)
        const orderedProducts = orderedProductDetails.map(order => {
            const product = products.find(p => p.id == order.product_id);

            // const weight = getWeightInKgs(product.weight, product.weight_unit)
            const weight = product.weight_unit == "gm" ? Number(product.weight) / 1000 : Number(product.weight);
            totalWeight += weight * Number(order.total_qtn);

            // console.log("product.height_unit:", product.height_unit)
            // console.log("product.width_unit:", product.width_unit)
            // console.log("product.lenght_unit:", product.lenght_unit)


            const productHeight = convertToCm(Number(product.height), product.height_unit);
            const productWidth = convertToCm(Number(product.width), product.width_unit);
            const productLength = convertToCm(Number(product.lenght), product.lenght_unit);

            // console.log("productHeight:", productHeight)
            // console.log("productWidth:", productWidth)
            // console.log("productLength:", productLength)


            if (productLength > maxLength) maxLength = productLength;
            if (productWidth > maxBreadth) maxBreadth = productWidth;
            totalHeight += productHeight * Number(order.total_qtn); // stacking vertically

            return {
                name: product.title,
                sku: product.sku,
                units: Number(order.total_qtn),
                selling_price: Number(order.unit_price),
                // hsn: "",
                // tax: ,
                // discount: ""
            };
        });

        // console.log("orderedVariantDetails:", orderedVariantDetails)
        const orderedVariants = orderedVariantDetails.map(order => {
            const product = products.find(p => p.id == order.product_id);
            // console.log("order.varient_id:", order.varient_id)
            // console.log("product:", product)
            // console.log("product.ProductVariants:", product.ProductVariants)

            const variant = product?.ProductVariants?.find(v => v.id == order.varient_id);
            // console.log("variant:", variant)

            const weight = product.weight_unit == "Gm" ? Number(product.weight) * 1000 : Number(product.weight);
            totalWeight += weight * Number(order.total_qtn);

            const productHeight = convertToCm(Number(product.height), product.height_unit)
            const productWidth = convertToCm(Number(product.width), product.width_unit)
            const productLength = convertToCm(Number(product.lenght), product.lenght_unit)

            if (productLength > maxLength) maxLength = productLength;
            if (productWidth > maxBreadth) maxBreadth = productWidth;
            totalHeight += productHeight * Number(order.total_qtn); // stacking vertically

            return {
                name: product?.title + " " + variant?.name,
                sku: variant?.sku,
                units: Number(order?.total_qtn),
                selling_price: Number(order?.unit_price),
                // hsn: "",
                // tax: ,
                // discount: ""
            };
        });

        // Order IDs passed to shiprocket must be unique for their own db, No prefix and 'T-' in prefix can't be used anymore.
        const params = {
            order_id: `TBM-${type}-${returnOrder.id}`,
            order_date: new Date(returnOrder.created_at).toISOString().split('T')[0],   // Convert to string 2019-07-24 11:11

            ...pickupParams,
            ...shippingParams,

            order_items: [...orderedProducts, ...orderedVariants],

            // shipping_charges: Number(order.shipping_charges),
            payment_method: "Prepaid",
            sub_total: Number(order.sub_total_amount),
            length: maxLength,
            breadth: maxBreadth,
            height: totalHeight,
            weight: totalWeight,
        };

        // console.log("params:", params)
        // return
        const token = await getAuthTokenForShipment();

        const apiEndpoint = "https://apiv2.shiprocket.in/v1/external/orders/create/return";
        const apiResponse = await axios.post(apiEndpoint, params, {
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json; charset=utf-8"
            }
        });

        console.log(apiResponse.data);
        return apiResponse.data;
    } catch (err) {
        throw err;
    }
};

const getAuthTokenForShipment = async () => {
    try {
        const shippingProviderName = "Shiprocket";
        // FETCH OR CREATE LOGIN TOKEN
        const loginDetails = await ShippingLoginDetails.findOne({
            where: { shipping_provider_name: shippingProviderName }
        });

        // console.log("loginDetails:", loginDetails)

        let token;
        if (!loginDetails || !loginDetails.token) {
            const data = await shipmentAuthApi();
            token = data.token;
            await loginDetails.update({ token });
            // loginDetails.token = token;
            // await loginDetails.save();
        } else {
            const updatedAt = new Date(loginDetails.updated_at);
            const currentDate = new Date();
            const nineDaysInMs = 9 * 24 * 60 * 60 * 1000; // 9 days in milliseconds

            if (updatedAt.getTime() + nineDaysInMs < currentDate.getTime()) {
                const data = await shipmentAuthApi();
                token = data.token;
                await loginDetails.update({ token });
            }
        }

        // console.log("loginDetails.token:", loginDetails.token)

        return loginDetails.token;
    } catch (err) {
        throw err;
    }
};

const shipmentAuthApi = async () => {
    try {
        const apiEndpoint = "https://apiv2.shiprocket.in/v1/external/auth/login";
        const params = {
            email: process.env.SHIPMENT_EMAIL,
            password: process.env.SHIPMENT_PASSWORD
        };

        // console.log("params:", params);

        const loginResponse = await axios.post(apiEndpoint, params, {
            headers: {
                // "x-api-key": apiKey,
                "Content-Type": "application/json; charset=utf-8"
            }
        });

        console.log(loginResponse.data)
        return loginResponse.data;
    } catch (err) {
        throw err;
    };
};

const createAWB = async ({ shipmentId }) => {
    try {
        const token = await getAuthTokenForShipment();

        const apiEndpoint = "https://apiv2.shiprocket.in/v1/external/courier/assign/awb";


        // console.log("Number(shipmentId):----->:", Number(shipmentId))
        const apiResponse = await axios.post(apiEndpoint, { shipment_id: Number(shipmentId) }, {
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json; charset=utf-8"
            }
        });

        // console.log("apiResponse:", apiResponse);
        if (apiResponse?.data?.status_code && apiResponse.data.status_code !== 200) {
            const error = new Error(apiResponse.data.message || "External API Error");
            error.statusCode = apiResponse.data.status_code || 500;
            throw error;
        }

        return apiResponse.data;

    } catch (err) {
        throw err;
    }
};

const convertToCm = (value, unit) => {
    if (value === null || value === undefined || isNaN(value)) {
        return 0; // or throw an error if invalid input
    }

    const lowerUnit = unit.toLowerCase();

    switch (lowerUnit) {
        case 'mm':
            return value / 10; // 10 mm = 1 cm
        case 'inch':
            return value * 2.54; // 1 inch = 2.54 cm
        case 'm':
            return value * 100; // 1 m = 100 cm
        case 'cm':
            return value; // already in cm
        default:
            console.warn(`Unknown unit: ${unit}. Returning value as cm.`);
            return value; // assume it's already in cm (or throw an error)
    }
};
