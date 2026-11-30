const { Op, where } = require("sequelize");
const CouponCode = require("../../models/couponCodeModel");
const Media = require("../../models/mediaModel");

exports.store = async (data) => {
    try {
        const now = new Date();
        now.setHours(23, 59, 59);

        const existingCode = await CouponCode.findOne({
            where: {
                code: data.code,
                end_date: {
                    [Op.gte]: now
                }
            },
            attributes: ["id"],
            raw: true
        });

        if (existingCode) {
            return {
                status: false,
                statusCode: 400,
                message: "Coupon code already exists and is still active!",
                data: {}
            };
        }

        if (new Date(data.start_date) > new Date(data.end_date)) {
            return {
                status: false,
                statusCode: 422,
                message: "End Date can't be before Start Date!",
                data: {}
            };
        }

        const couponCode = await CouponCode.create(data);
        if (!couponCode) {
            return {
                status: false,
                statusCode: 500,
                message: "Something went wrong!",
                data: {},
            };
        }

        return {
            status: true,
            statusCode: 200,
            message: "Coupon Code created successfully.",
            data: {}
        };
    } catch (error) {
        // console.error("Error:", error);
        return {
            status: false,
            statusCode: 422,
            message: "Something went wrong while creating coupon code!",
            data: {},
        };
    }
};

exports.update = async ({ data, couponCodeId }) => {
    try {
        const couponCode = await CouponCode.findByPk(couponCodeId);

        if (!couponCode) {
            return {
                status: false,
                statusCode: 404,
                message: "Coupon code not found!",
                data: {},
            };
        }

        const now = new Date();
        const updatePayload = {};

        if (data.status !== undefined) updatePayload.status = data.status;
        if (data.heading !== undefined) updatePayload.heading = data.heading;
        if (data.description !== undefined) updatePayload.description = data.description;
        if (data.image_id !== undefined) updatePayload.image_id = data.image_id;

        if (data.start_date) {
            if (couponCode.start_date <= now) {
                return {
                    status: false,
                    statusCode: 400,
                    message: "Start date cannot be changed once the coupon has started.",
                    data: {},
                };
            }
            updatePayload.start_date = data.start_date;
        }

        if (data.end_date) {
            if (couponCode.end_date < now) {
                return {
                    status: false,
                    statusCode: 400,
                    message: "End date cannot be changed after the coupon has expired.",
                    data: {},
                };
            }
            updatePayload.end_date = data.end_date;
        }

        await couponCode.update(updatePayload);

        return {
            status: true,
            statusCode: 200,
            message: "Coupon Code updated successfully.",
            data: {},
        };
    } catch (error) {
        console.error("Error:", error);
        return {
            status: false,
            statusCode: 422,
            message: "Something went wrong while updating coupon code!",
            data: {},
        };
    }
};

exports.list = async ({ page, pageSize, id, onlyEligible=false }) => {
    try {
        let whereClause = {};
        if ( id ) whereClause.id = id;

        if ( onlyEligible ) {
            const date = new Date();

            whereClause.status = true;
            whereClause.start_date = { [Op.lte]: date };
            whereClause.end_date = { [Op.gte]: date };
        }

        let { rows: couponCodes, count} = await CouponCode.findAndCountAll({
            where: whereClause,
            order: [["created_at", "DESC"]],
            limit: pageSize,
            offset: (page - 1) * pageSize,
            raw: true,
        });

        const imageIds = couponCodes.map(code => code.image_id);
        const images = await Media.findAll({
            where: { id: imageIds }
        });

        const mappedCouponCodes = couponCodes.map(code => {
            const date = new Date();
            const isExpired = new Date(code.end_date) < date;
            // console.log("date:", date)
            // // console.log(code)
            // console.log("new Date(code.endDate):", new Date(code.end_date))

            const file = images.find(image => code.image_id == image.id)?.file;
            return {
                ...code,
                isExpired,
                imageUrl: file
                    ? process.env.AWS_URL + "/" + file
                    : "URL NOT FOUND"
            };
        });

        return {
            status: true,
            statusCode: 200,
            message: "Coupon codes fetched successfully.",
            data: { couponCodes: mappedCouponCodes, count }
        };
    } catch (error) {
        console.error("Error:", error);
        return {
            status: false,
            statusCode: 422,
            message: "Something went wrong while fetching coupon codes!",
            data: {},
        };
    }
};

exports.delete = async ({ couponCodeId }) => {
    try {
        const deletedCount = await CouponCode.destroy( { where: { id: couponCodeId } } );
        if ( deletedCount === 0 ) {
            return {
                status: false,
                statusCode: 404,
                message: "Page not found or already deleted.",
                data: {}
            };
        }

        return {
            status: true,
            statusCode: 200,
            message: "Coupon Code deleted successfully.",
            data: {}
        };
    } catch (error) {
        console.error("Error:", error);
        return {
            status: false,
            statusCode: 422,
            message: "Something went wrong while deleting coupon code!",
            data: {},
        };
    }
};

exports.toggleStatus = async ({ id }) => {
    try {
        const couponCode = await CouponCode.findByPk(id);

        if (!couponCode) {
            return {
                status: false,
                statusCode: 404,
                message: "Coupon Code not found.",
                data: [],
            };
        }

        couponCode.status = !couponCode.status
        await couponCode.save();

        return {
            status: true,
            statusCode: 200,
            message: "Status toggled successfully!",
            data: {}
        };
    } catch (err) {
        console.error(err);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong!",
            data: [],
        };
    }
};
