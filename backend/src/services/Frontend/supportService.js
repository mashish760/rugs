const suggestUsModel = require("../../models/suggestUsModel");
const { Op } = require("sequelize");




exports.store = async (reqBody, req) => {
    try {
        const contact = await suggestUsModel.create({
            name: reqBody.name,
            suggestion: reqBody.suggestion
          
        });
        return { status: true, statusCode: 200, message: "Thanks for your suggestion.", data: {} };

    } catch (error) {
        console.log(error);
        return { status: false, statusCode: 500, message: "Something went wrong during category creation.", data: {} };
    }
};






