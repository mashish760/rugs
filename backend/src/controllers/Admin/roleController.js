const roleService = require("../../services/Admin/roleService.js");
const { response } = require("../../config/helpers");

exports.list = async (req, res, next) => {
    try {
        const user = await roleService.list();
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
        const name = req.body.name;
        const user = await roleService.store(name);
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
        const name = req.body.name;

        const user = await roleService.update(id, name);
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
            return response(res, req, user?.statusCode, false, attribute?.message, attribute?.data);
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
        const response = await roleService.delete(id);
        if (response.status) {
            return response(
                res,
                req,
                response?.statusCode,
                true,
                response?.message,
                response?.data
            );
        } else {
            return response(res, req, response?.statusCode, false, response?.message, response?.data);
        }
    } catch (err) {
        next(err);
    }
};
