const Media = require("../../models/mediaModel");
const OrderDetail = require("../../models/oderDetailsModels");
const Order = require("../../models/orderModel");
const ProductMedia = require("../../models/productMediaModel");
const helpers = require("../../config/helpers");
const Product = require("../../models/productModel");
const UserAddress = require("../../models/userAddressModel");
const Role = require("../../models/roleModel");
const walletTransactionService = require("../../services/Admin/walletTransactionService");

const { Op, fn, col, where } = require("sequelize");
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
        let roles = await Role.findAll({ raw: true });

        return {
            status: true,
            statusCode: 200,
            message: "Data retrieved successfully.",
            data: { roles },
        };
    } catch (error) {
        // console.log("error:", error);
        return {
            status: false,
            statusCode: 422,
            message: "Something went wrong while retrieving roles!",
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

exports.store = async (name) => {
    try {
        const roleExists = await Role.findOne({ where: { name } });
        if (roleExists) {
            return { status: false, statusCode: 409, message: "Role already exists!.", data: {} };
        }

        const role = await Role.create({ name });

        return { status: true, statusCode: 200, message: "Role created Successfully.", data: role };

    } catch (error) {
        return { status: false, statusCode: 500, message: "Something went wrong during role creation.", data: {} };
    }
};

exports.update = async (id, name) => {
    try {
        const role = await Role.findByPk(id);
        if (!role) return { status: false, statusCode: 404, message: "Role not found!", data: {} };

        const roleExists = await Role.findOne({
            where: { 
                name,
                id: {[Op.ne]: id}
            }
        });
        if (roleExists) return { status: false, statusCode: 409, message: "Role already exists!", data: {} };

        await role.update({
            name: name || role.name,
        });

        return { status: true, statusCode: 200, message: "Role updated successfully.", data: role };
    } catch (error) {
        // console.log("Error in user updation:", error);
        return { status: false, statusCode: 500, message: "Something went wrong during role update.", data: {} };
    }
};

exports.delete = async (id) => {
    try {
        const role = await Role.findByPk(id);
        if (!role) return { status: false, statusCode: 404, message: "Role not found!", data: {} };

        await Role.destroy(
            { where: { id } }
        );

        return { status: true, statusCode: 200, message: "Role deleted successfully.", data: {} };
    } catch (error) {
        return { status: false, statusCode: 500, message: "Something went wrong.", data: {} };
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
