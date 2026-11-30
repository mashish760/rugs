
const homeService = require("../../services/Frontend/homeService");
const { response } = require("../../config/helpers");


exports.staticPage = async (req, res, next) => {
    try {
        const staticPage = await homeService.staticPage(req.query);
        if (staticPage.status) {
            return response(
                res,
                req,
                staticPage?.statusCode,
                true,
                staticPage?.message,
                staticPage?.data
            );
        } else {
            return response(res, req, staticPage?.statusCode, false, staticPage?.message, staticPage?.data);
        }
    } catch (err) {
        next(err);
    }
}

exports.homepage = async (req, res, next) => {
    try {
        const page = parseFloat(req.query.page || 1);
        const pageSize = parseFloat(req.query.limit || 10);
        const type = req.query.type || null;
        const id = req.query.id || null;
        const userId = req?.id || req.query.userId;

        // console.log("req?.id:", req?.id)

        const name = req.params.name;
        if (!["Hero", "Content", "Carousel", "Banner", "CTA", "Grid", "SelectProduct", "ShopByCategory", "ShopByBrand"].includes(name)) {
            return response(
                res,
                req,
                400,
                false,
                'Name of section must be one of "Hero", "Content", "Carousel", "Banner", "CTA", "Grid", "SelectProduct", "ShopByCategory", "ShopByBrand"',
                {}
            );
        }
        
        const result = await homeService.viewHomePage({ type, id, page, pageSize, name, headers: req.headers, query: req.query, userId });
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
}



