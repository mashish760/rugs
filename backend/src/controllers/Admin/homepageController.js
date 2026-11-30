const { response } = require("../../config/helpers");
const homepageService = require("../../services/Admin/homepageService");

exports.storeOrUpdate = async (req, res, next) => {
    try {
        const type = req.body.type;
        const id = req.body.id;
        const result = await homepageService.storeOrUpdate(req.body, type, id);
        return response(
            res,
            req,
            result?.statusCode,
            result?.status,
            result?.message,
            result?.data
        );
    } catch (err) {
        console.log(err);
        next(err);
    }
};

exports.view = async (req, res, next) => {
    try {
        const page = parseFloat(req.query.page || 1);
        const pageSize = parseFloat(req.query.limit || 10);
        const type = req.query.type || null;
        const id = req.query.id || null;

        const name = req.params.name;
        if (!["Hero", "Content", "Carousel", "Banner", "CTA", "Grid", "SelectProduct", "ShopByBrand", "ShopByCategory"].includes(name)) {
            return response(
                res,
                req,
                400,
                false,
                'Name of section must be one of "Hero", "Content", "Carousel", "Banner", "CTA", "Grid", "SelectProduct"',
                {}
            );
        }

        const result = await homepageService.view({ type, id, page, pageSize, name });
        return response(
            res,
            req,
            result?.statusCode,
            result?.status,
            result?.message,
            result?.data
        );
    } catch (err) {
        console.log(err);
        next(err);
    }
};

exports.toggleStatus = async (req, res, next) => {
    try {
        const name = req.body.section_name;
        if (!["Hero", "Content", "Carousel", "Banner", "CTA", "Grid", "SelectProduct"].includes(name)) {
            return response(
                res,
                req,
                400,
                false,
                'Name of section must be one of "Hero", "Content", "Carousel", "Banner", "CTA", "Grid", "SelectProduct"',
                {}
            );
        }

        const result = await homepageService.toggleStatus({ name });
        return response(
            res,
            req,
            result?.statusCode,
            result?.status,
            result?.message,
            result?.data
        );
    } catch (err) {
        console.log(err);
        next(err);
    }
};

exports.deleteHomepage = async (req, res, next) => {
    try {
        const id = req.params.id;

        const result = await homepageService.deleteHomepage(id);
        return response(
            res,
            req,
            result?.statusCode,
            result?.status,
            result?.message,
            result?.data
        );
    } catch (err) {
        console.log(err);
        next(err);
    }
};