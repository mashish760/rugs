const profileService = require("../../services/Admin/profileService");
const helpers = require("../../config/helpers");

exports.getProfile = async (req, res) => {
    try {
        const { id } = req;
        const result = await profileService.getProfile(id);
        return helpers.response(res, req, result.statusCode, result.status, result.message, result.data);
    } catch (error) {
        console.log("error:", error);
        return helpers.response(res, req, 422, false, "Something went wrong while retrieving profile!", {});
    }
};

exports.updateProfile = async (req, res) => {
    try {
        const { id } = req;
        const result = await profileService.updateProfile(id, req.body);
        return helpers.response(res, req, result.statusCode, result.status, result.message, result.data);
    } catch (error) {
        console.log("error:", error);
        return helpers.response(res, req, 422, false, "Something went wrong while updating profile!", {});
    }
};

exports.updatePassword = async (req, res) => {
    try {
        const { id } = req;
        const { currentPassword, newPassword } = req.body;
        const result = await profileService.updatePassword(id, currentPassword, newPassword);
        return helpers.response(res, req, result.statusCode, result.status, result.message, result.data);
    } catch (error) {
        console.log("error:", error);
        return helpers.response(res, req, 422, false, "Something went wrong while updating password!", {});
    }
};