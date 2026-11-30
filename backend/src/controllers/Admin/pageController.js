const { response } = require("../../config/helpers");
const pageService = require("../../services/Admin/pageService");

exports.store = async ( req, res, next ) => {
    try {
        const result = await pageService.store(req.body);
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

exports.list = async ( req, res, next ) => {
    try {
        const page = parseFloat(req.query.page || 1);
        const pageSize = parseFloat(req.query.limit || 10);
        const search = req.query.search || undefined;
        const id = req.query.id || null;

        const result = await pageService.list({ page, pageSize,search, id });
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

exports.update = async ( req, res, next ) => {
    try {
        const result = await pageService.update(req.body);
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

exports.delete = async ( req, res, next ) => {
    try {
        const pageId = req.body.id;
        const result = await pageService.delete(pageId);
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

// exports.view = async ( req, res, next ) => {
//     try {
//         const page = parseFloat(req.query.page || 1);
//         const pageSize = parseFloat(req.query.page_size || 10);
//         const type = req.query.type || null;
//         const id = req.query.id || null;

//         const name = req.params.name;
//         if (!["Hero", "Content", "Carousel", "Banner", "CTA", "Grid"].includes(name)) {
//             return response(
//                 res,
//                 req,
//                 400,
//                 false,
//                 'Name of section must be one of "Hero", "Content", "Carousel", "Banner", "CTA", "Grid"',
//                 {}
//             );
//         }
        
//         const result = await homepageService.view({ type, id, page, pageSize, name });
//         return response(
//             res,
//             req,
//             result?.statusCode,
//             result?.status,
//             result?.message,
//             result?.data
//         );
//     } catch (err) {
//         console.log(err);
//         next(err);
//     }
// };

// exports.toggleStatus = async ( req, res, next ) => {
//     try {
//         const name = req.body.section_name;
//         if (!["Hero", "Content", "Carousel", "Banner", "CTA", "Grid"].includes(name)) {
//             return response(
//                 res,
//                 req,
//                 400,
//                 false,
//                 'Name of section must be one of "Hero", "Content", "Carousel", "Banner", "CTA", "Grid"',
//                 {}
//             );
//         }
        
//         const result = await homepageService.toggleStatus({ name });
//         return response(
//             res,
//             req,
//             result?.statusCode,
//             result?.status,
//             result?.message,
//             result?.data
//         );
//     } catch (err) {
//         console.log(err);
//         next(err);
//     }
// };