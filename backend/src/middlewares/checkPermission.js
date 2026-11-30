// const Admin = require('../models/admin');
// const Role = require('../models/role');
// const Permission = require('../models/permission');
// const Helpers = require('../config/helpers');

// const checkPermission = (requiredPermission) => {
//     return async (req, res, next) => {
//         try {
//             if (!req.user || !req.user.id) {
//                 return Helpers.response(res, req, 401, false, "Unauthorized", {});
//             }

//             const admin = await Admin.findByPk(req.user.id, {
//                 include: [
//                     {
//                         model: Role,
//                         include: [
//                             {
//                                 model: Permission,
//                                 attributes: ['name'],
//                                 through: {
//                                     attributes: []
//                                 }
//                             }
//                         ]
//                     }
//                 ]
//             });

//             if (!admin) {
//                 return Helpers.response(res, req, 401, false, "Unauthorized Admin", {});
//             }

//             if (!admin.Role) {
//                 return Helpers.response(res, req, 403, false, "Access Denied: No Role Assigned", {});
//             }

//             // Permissions array is typically attached to Role by Sequelize belongsToMany association
//             const permissions = admin.Role.Permissions || [];
//             const hasPermission = permissions.some(p => p.name === requiredPermission);

//             if (hasPermission) {
//                 return next();
//             } else {
//                 return Helpers.response(res, req, 403, false, "Access Denied: Insufficient Permissions", {});
//             }

//         } catch (error) {
//             console.error("checkPermission error:", error);
//             return Helpers.response(res, req, 500, false, "Internal Server Error", {});
//         }
//     };
// };

// module.exports = checkPermission;
