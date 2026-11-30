const userService = require("../services/userService");

const { response } = require("../config/helpers");
exports.loginUser = async (req, res, next) => {
  try {
    // return response(res, req, 400, false, "sdfsd", req.body);
    const user = await loginUser(req.body);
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
      return response(res, req, user?.statusCode, false, user?.message, {});
    }
  } catch (err) {
    next(err);
  }
};

exports.signupUser=async  (req, res, next) => {
 await userService.signup(req.body);
};