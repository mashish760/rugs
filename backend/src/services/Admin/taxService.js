const { fn, col, Op } = require("sequelize");
const GlobalTax = require("../../models/globalTaxModel.js");

// const ProductTax = require("../../models/hsnTaxModel.js");
const Product = require("../../models/productModel.js");
const HsnCode = require("../../models/HsnCodeModel.js");
const HsnTax = require("../../models/hsnTaxModel.js");

// Global Tax
exports.storeOrUpdateGlobalTax = async (data) => {
    try {
        const existingTaxSetting = await GlobalTax.findByPk(1);

        let result;
        if (existingTaxSetting) {
            result = await existingTaxSetting.update(data);
        } else {
            result = await GlobalTax.create(data);
        }

        return {
            status: true,
            statusCode: 200,
            message: "Tax saved Successfully.",
            data: {}
        };
    } catch (err) {
        console.log(err);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong while saving data!",
            data: {}
        };
    }
};

exports.viewGlobalTax = async () => {
    try {
        const globalTax = await GlobalTax.findByPk(1, { raw: true });

        return {
            status: true,
            statusCode: 200,
            message: "Tax fetched successfully!",
            data: globalTax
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

// Product-wise Tax
exports.storeOrUpdateHsnTax = async (data) => {
    try {
        // console.log("data.productId:", data.product_id)
//         console.log("data:", data)

        const isHsnCodeIdValid = await HsnCode.findByPk(data.hsn_code_id);
        if (!isHsnCodeIdValid) {
            return {
                status: false,
                statusCode: 500,
                message: "HSN Code ID doesn't exist!",
                data: {}
            };
        }

        const existingTaxSetting = await HsnTax.findOne({
            where: { hsn_code_id: data.hsn_code_id }
        });

        let result;
        if (existingTaxSetting) {
            result = await existingTaxSetting.update(data);
        } else {
            result = await HsnTax.create(data);
        }

        return {
            status: true,
            statusCode: 200,
            message: "Tax saved Successfully.",
            data: {}
        };
    } catch (err) {
        console.log(err);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong while saving data!",
            data: {}
        };
    }
};

exports.viewHsnTax = async ({ page, pageSize }) => {
    try {
        const offset = (page - 1) * pageSize;

        const taxedCountTotal = await HsnTax.count({
            include: [{
                model: HsnCode,
                attributes: ["id", "code"],
                where: { status: true },
                required: true
            }]
        });

        let taxedRows = [];
        let fallbackRows = [];

        const taxedOffset = Math.min(offset, taxedCountTotal);
        const taxedLimit = Math.max(Math.min(pageSize, taxedCountTotal - taxedOffset), 0);
        const fallbackLimit = pageSize - taxedLimit;
        const fallbackOffset = Math.max(offset - taxedCountTotal, 0);

        if (taxedLimit > 0) {
            taxedRows = await HsnTax.findAll({
                attributes: [ "id", "hsn_code_id", "cgst_rate", "sgst_rate", "igst_rate", "status" ],
                include: [{
                    model: HsnCode,
                    attributes: ["id", "code"],
                    where: { status: true },
                    required: true
                }],
                offset: taxedOffset,
                limit: taxedLimit,
                raw: true,
            });
        }

        const taxedHsnIds = await HsnTax.findAll({
            attributes: ["hsn_code_id"],
            raw: true,
        }).then(res => res.map(code => code.hsn_code_id));

        if (fallbackLimit > 0) {
            fallbackRows = await HsnCode.findAll({
                where: {
                    status: true,
                    id: { [Op.notIn]: taxedHsnIds }
                },
                attributes: ["id", "code"],
                offset: fallbackOffset,
                limit: fallbackLimit,
                raw: true
            });
        }

        const fallbackCount = await HsnCode.count({
        where: {
            status: true,
            id: { [Op.notIn]: taxedHsnIds }
        }
        });

        const globalTax = await GlobalTax.findByPk(1);

        // console.log("taxedRows", taxedRows)
        // console.log("fallbackRows", fallbackRows)


        const data = [
            ...taxedRows.map(pt => {
                const hsnCode = pt["HsnCode.code"];
                const hsnTaxId = pt.id;

                delete pt["HsnCode.code"];
                delete pt["HsnCode.id"];
                delete pt.id;

                return {
                ...pt,
                hsn_tax_id: hsnTaxId,
                code: hsnCode,
                };
            }),
            ...fallbackRows.map(hsn => ({
                ...hsn,
                hsn_tax_id: null,
                hsn_code_id: hsn.id,
                cgst_rate: globalTax.cgst_rate,
                sgst_rate: globalTax.sgst_rate,
                igst_rate: globalTax.igst_rate,
            }))
        ];

        return {
            status: true,
            statusCode: 200,
            message: "Data fetched successfully.",
            data: { data, totalCount: taxedCountTotal + fallbackCount }
        };

    } catch (err) {
        console.error(err);
        return {
        status: false,
        statusCode: 500,
        message: "Something went wrong!",
        data: {}
        };
    }
};

exports.toggleStatus = async (hsnTaxId) => {
    try {
        const hsnTax = await HsnTax.findByPk(hsnTaxId);
        if (!hsnTax) {
            return {
                status: true,
                statusCode: 400,
                message: "Status toggled successfully!",
                data: {}
            };
        }

        hsnTax.status = !hsnTax.status;

        await hsnTax.save();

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
            message: "Something went wrong while fetching data.",
            data: [],
        };
    }
};
