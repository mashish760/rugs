
const mediaService = require("../../services/Admin/mediaService");
const { response } = require("../../config/helpers");
const sharp = require('sharp');

exports.list = async (req, res, next) => {
    try {
        const media = await mediaService.list(req.query);
        if (media.status) {
            return response(
                res,
                req,
                media?.statusCode,
                true,
                media?.message,
                media?.data
            );
        } else {
            return response(res, req, media?.statusCode, false, media?.message, media?.data);
        }
    } catch (err) {
        next(err);
    }
}
exports.store = async (req, res, next) => {
    try {
        const files = req.files || []; // fixed line
        console.log(files,"&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&")
        req.body.files = files.map(file => file.path);
        const media = await mediaService.store(req.body);
        return response(
            res,
            req,
            media?.statusCode,
            media?.status,
            media?.message,
            media?.data
        );

    } catch (err) {
        console.log(err);
        next(err);
    }
};
//Resize Images
// exports.store = async (req, res, next) => {
//     try {
//         const files = req.files || [];
//         const processedFiles = await Promise.all(files.map(async (file) => {
//             const newPath = file.path + '-resized'; 

//             await sharp(file.path)
//                 .resize(100, 100, {
//                     fit: 'inside', 
//                     withoutEnlargement: true 
//                 })
//                 .toFile(newPath);
//             return {
//                 ...file,
//                 path: newPath 
//             };
//         }));

//         req.body.files = processedFiles.map(file => file.path);
//         const media = await mediaService.store(req.body);

//         return response(
//             res,
//             req,
//             media?.statusCode,
//             media?.status,
//             media?.message,
//             media?.data
//         );

//     } catch (err) {
//         console.log(err);
//         next(err);
//     }
// };

exports.softDeleteMultiple = async (req, res, next) => {
    try {
        const mediaIds = req.body.mediaIds;
        if (!mediaIds || !Array.isArray(mediaIds) || mediaIds.length === 0) {
            return response(
                res,
                req,
                400,
                false,
                "Please provide an array of media IDs.",
                {}
            );
        }
        const result = await mediaService.softDeleteMultiple(mediaIds);

        return response(
            res,
            req,
            result.statusCode,
            result.status,
            result.message,
            result.data
        );
    } catch (err) {
        console.error(err);
        next(err);
    };

}



