const adminUserService = require("../../services/Admin/adminUserService");
const { response } = require("../../config/helpers");
const User = require("../../models/userModel");

exports.list = async (req, res, next) => {
    try {
        const user = await adminUserService.list(req.query);
        if (user.status) {
            return response(
                res,
                req,
                user?.statusCode,
                true,
                user?.message,
                user?.data
            );
        } else {
            return response(res, req, user?.statusCode, false, user?.message, user?.data);
        }
    } catch (err) {
        next(err);
    }
};

// exports.view = async (req, res, next) => {
//     try {
//         const userId = req.params.userId;
//         const user = await adminUserService.view(userId);
//         if (user.status) {
//             return response(
//                 res,
//                 req,
//                 user?.statusCode,
//                 true,
//                 user?.message,
//                 user?.data
//             );
//         } else {
//             return response(res, req, user?.statusCode, false, user?.message, user?.data);
//         }
//     } catch (err) {
//         next(err);
//     }
// };

exports.store = async (req, res, next) => {
    try {
        const user = await adminUserService.store(req.body);
        if (user.status) {
            return response(
                res,
                req,
                user?.statusCode,
                true,
                user?.message,
                user?.data
            );
        } else {
            return response(res, req, user?.statusCode, false, user?.message, user?.data);
        }
    } catch (err) {
        next(err);
    }
};

exports.update = async (req, res, next) => {
    try {
        const id = req.params.id;
        const data = req.body;

        const user = await adminUserService.update(data, id);
        if (user.status) {
            return response(
                res,
                req,
                user?.statusCode,
                true,
                user?.message,
                user?.data
            );
        } else {
            return response(res, req, user?.statusCode, false, user?.message, user?.data);
        }
    } catch (err) {
        next(err);
    }
};

// exports.statusUpdate = async (req, res, next) => {
//     try {
//         const user = await adminUserService.updateStatus(req.body);
//         if (user.status) {
//             return response(
//                 res,
//                 req,
//                 user?.statusCode,
//                 true,
//                 user?.message,
//                 user?.data
//             );
//         } else {
//             return response(res, req, user?.statusCode, false, user?.message, user?.data);
//         }
//     } catch (err) {
//         next(err);
//     }
// };

exports.delete = async (req, res, next) => {
    try {
        const id = req.body.id;
        const result = await adminUserService.delete(id);
        if (result.status) {
            return response(
                res,
                req,
                result?.statusCode,
                true,
                result?.message,
                result?.data
            );
        } else {
            return response(res, req, result?.statusCode, false, result?.message, result?.data);
        }
    } catch (err) {
        next(err);
    }
};
