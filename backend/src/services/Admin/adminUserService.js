const Media = require("../../models/mediaModel");
const OrderDetail = require("../../models/oderDetailsModels");
const Order = require("../../models/orderModel");
const ProductMedia = require("../../models/productMediaModel");
const helpers = require("../../config/helpers");
const Product = require("../../models/productModel");
const UserAddress = require("../../models/userAddressModel");
const AdminUser = require("../../models/adminModel");
const walletTransactionService = require("../../services/Admin/walletTransactionService");

const { Op, fn, col, where } = require("sequelize");
const Role = require("../../models/roleModel");
const bcrypt = require("bcryptjs/dist/bcrypt");

// exports.list = async (reqBody) => {
//     try {
//         const { search, page = 1, limit = 10 } = reqBody;

//         const offset = (page - 1) * limit;

//         const whereCondition = search
//             ? {
//                 [Op.or] : [
//                     { first_name: { [Op.like]: `%${search}%` } },
//                     { last_name: { [Op.like]: `%${search}%` } },
//                     { mobile_number: { [Op.like]: `%${search}%` } },
//                     { email: { [Op.like]: `%${search}%` } },
//                     where(
//                         fn('concat', col('first_name'), ' ', col('last_name')),
//                         { [Op.like]: `%${search}%` }
//                     ),
//                 ]
//             }
//             : {};

//         let { rows: users, count } = await User.findAndCountAll({
//             where: whereCondition,
//             attributes: ["id", "first_name","last_name","email","mobile_number","created_at","received_sms","received_email","status", "source"],
//             limit: parseInt(limit),
//             offset: parseInt(offset),
//             order: [["created_at", "DESC"]],
//         });

//         users = await Promise.all(users.map(async user => {
//             const  { data } = await walletTransactionService.getUserBalance({ userId: user.id });

//             return {
//                 ...user.dataValues,
//                 walletBalance: data.balance
//             }
//         }));

//         return {
//             status: true,
//             statusCode: 200,
//             message: "Data retrieved successfully.",
//             data: {
//                 users,
//                 totalRecords: count,
//                 totalPages: Math.ceil(count / limit),
//                 currentPage: parseInt(page),
//             },
//         };
//     } catch (error) {
//         console.log("error:", error)
//         return {
//             status: false,
//             statusCode: 422,
//             message: "Something went wrong while retrieving User!",
//             data: {},
//         };
//     }
// };

exports.list = async (reqBody) => {
    try {
        const { search, page = 1, limit = 10 } = reqBody;

        const offset = (page - 1) * limit;

        const whereCondition = search
            ? {
                [Op.or]: [
                    { name: { [Op.like]: `%${search}%` } },
                    { email: { [Op.like]: `%${search}%` } },
                ]
            }
            : {};

        if (reqBody.role) {
            whereCondition.role = reqBody.role;
        }

        let { rows: users, count } = await AdminUser.findAndCountAll({
            where: whereCondition,
            limit: parseInt(limit),
            offset: parseInt(offset),
            raw: true
        });

        return {
            status: true,
            statusCode: 200,
            message: "Data retrieved successfully.",
            data: {
                users,
                totalRecords: count,
                totalPages: search ? 1 : Math.ceil(count / limit),
                currentPage: search ? 1 : parseInt(page),
            },
        };
    } catch (error) {
        // console.log("error:", error);
        return {
            status: false,
            statusCode: 422,
            message: "Something went wrong while retrieving users!",
            data: {},
        };
    }
};

// exports.view = async (userId) => {
//     try {
//         const user = await User.findByPk(userId);

//         if (!user) return {
//             status: false,
//             statusCode: 404,
//             message: "User not found!",
//             data: {},
//         };

//         const lastOrder = await Order.findOne({
//             where: { user_id: userId },
//             order: [["created_at", "DESC"]],
//             include: {
//                 model: OrderDetail,
//                 as: "order_details",
//                 include: {
//                     model: Product,
//                     attributes: ["title"],
//                     as: "products",
//                     include: {
//                         model: Media,
//                         attributes: [[fn('CONCAT', process.env.AWS_URL, '/', col('file')), 'file']],
//                         as: "Thumbnail",
//                     }
//                 }
//             }
//         });

//         const address = await UserAddress.findOne({
//             where: { user_id: userId }
//         });

//         // const  { data } = await walletTransactionService.getUserBalance({ userId: user.id });


//         return {
//             status: true,
//             statusCode: 200,
//             message: "Data retrieved successfully.",
//             data: {
//                 user,
//                 lastOrder,
//                 address
//             },
//         };
//     } catch (error) {
//         console.log("error:", error)
//         return {
//             status: false,
//             statusCode: 422,
//             message: "Something went wrong while retrieving User!",
//             data: {},
//         };
//     }
// };

exports.store = async (reqBody, req) => {
    try {
        // console.log("reqBody:", reqBody)
        const role = await Role.findByPk(reqBody.roleId);
        if (!role) {
            return { status: false, statusCode: 422, message: "Invalid role ID!.", data: {} };
        }

        const emailExists = await AdminUser.findOne({
            where: { email: reqBody.email }
        });
        if (emailExists) {
            return { status: false, statusCode: 409, message: "Email already in use.", data: {} };
        }

        const hashedPassword = await bcrypt.hash(reqBody.password, 10);
        // console.log("hashedPassword:", hashedPassword)

        const users = await AdminUser.create({
            name: reqBody.name,
            email: reqBody.email,
            password: hashedPassword,
            role_id: reqBody.roleId
        });

        return { status: true, statusCode: 200, message: "User Created Successfully.", data: users };

    } catch (error) {
        // console.log("error:", error)
        return { status: false, statusCode: 500, message: "Something went wrong during User creation.", data: {} };
    }
};

exports.update = async (data, id) => {
    try {
        const adminUser = await AdminUser.findByPk(id);
        if (!adminUser) return { status: false, statusCode: 404, message: "User not found!", data: {} };

        const role = await Role.findByPk(data.roleId);
        if (!role) return { status: false, statusCode: 422, message: "Invalid role ID!.", data: {} };

        const emailExists = await AdminUser.findOne({
            where: { 
                [Op.and]: {
                    email: data.email,
                    id: {[Op.ne]: id}
                }
            }
        });
        if (emailExists) return { status: false, statusCode: 409, message: "Email already in use!", data: {} };

        let hashedPassword = null;
        if (data.password) hashedPassword = bcrypt.hash(data.password, 10);

        await adminUser.update({
            name: data.name || adminUser.name,
            email: data.email || adminUser.email,
            role_id: data.roleId || adminUser.roleId,
            password: hashedPassword || adminUser.password
        });

        return { status: true, statusCode: 200, message: "User updated successfully.", data: adminUser };
    } catch (error) {
        // console.log("Error in user updation:", error);
        return { status: false, statusCode: 500, message: "Something went wrong during User update.", data: {} };
    }
};

exports.delete = async (id) => {
    try {
        const adminUser = await AdminUser.findByPk(id);
        if (!adminUser) return { status: false, statusCode: 404, message: "User not found!", data: {} };

        await AdminUser.destroy(
            { where: { id } }
        );

        return { status: true, statusCode: 200, message: "User deleted successfully.", data: {} };
    } catch (error) {
        // console.log("error:", error)
        return { status: false, statusCode: 422, message: "Something went wrong.", data: {} };
    }
};

// exports.updateStatus = async (reqBody) => {
//     try {
//         const users = await User.update(
//             {
//                 status: reqBody.status
//             },
//             { where: { id: reqBody.id } }
//         );
//         return { status: true, statusCode: 200, message: "Status Changed Successfully.", data: {} };
//     } catch (error) {
//         return { status: false, statusCode: 422, message: "Something went wrong.", data: {} };

//     }
// };
