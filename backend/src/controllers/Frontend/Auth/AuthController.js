const authService = require("../../../services/Frontend/authService");
const { response } = require("../../../config/helpers");

exports.signupUser = async (req, res, next) => {
    try {
        const user = await authService.signup(req.body);
        if (user.status) {
            return response(
                res,
                req,
                user?.statusCode,
                true,
                user?.message,
                user?.data,

            );
        } else {
            return response(res, req, user?.statusCode, false, user?.message, user?.data);
        }
    } catch (err) {
        next(err);
    }
};

exports.login = async (req, res, next) => {
    try {
        const user = await authService.login(req.body);
        if (user.status) {
            return response(
                res,
                req,
                user?.statusCode,
                true,
                user?.message,
                user?.data,
            );
        } else {
            return response(res, req, user?.statusCode, false, user?.message, user?.data);
        }
    } catch (err) {
        next(err);
    }
};

exports.socialLogin = async (req, res, next) => {
    try {
      const user = await authService.socialLogin(req.body);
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

exports.sendLoginOtp = async (req, res, next) => {
  try {
    const userId = req.id;
    const { type, emailOrPhone, platformId } = req.body;
    if ( !type || !emailOrPhone || (!platformId && !userId) ) {
      return response (
        res,
        req,
        400,
        false,
        "Type, Email or Phone and Platform ID are required!",
        {}
      );
    }

    let otpRes;
    if (type == "email") otpRes = await authService.sendOtpToEmail({ email: emailOrPhone, platformId, userId });
    else otpRes = await authService.sendOtpToPhone({ phone: emailOrPhone, userId, platformId });

    if (otpRes.status) {
      return response(
        res,
        req,
        otpRes?.statusCode,
        true,
        otpRes?.message,
        otpRes?.data
      );
    } else {
      return response(res, req, otpRes?.statusCode, false, otpRes?.message, {});
    }
  } catch (err) {
    next(err);
  }
};

exports.sendResetOtp = async (req, res, next) => {
  try {
    const { type, emailOrPhone, platformId } = req.body;
    if ( !type || !emailOrPhone || !platformId ) {
      return response (
        res,
        req,
        400,
        false,
        "Type, Email or Phone and Platform ID are required!",
        {}
      );
    }

    let otpRes;
    if (type == "email") otpRes = await authService.sendOtpToEmail({ email: emailOrPhone, platformId });
    else otpRes = await authService.sendOtpToPhone(emailOrPhone);

    // START HERE

    if (otpRes.status) {
      return response(
        res,
        req,
        otpRes?.statusCode,
        true,
        otpRes?.message,
        otpRes?.data
      );
    } else {
      return response(res, req, otpRes?.statusCode, false, otpRes?.message, {});
    }
  } catch (err) {
    next(err);
  }
};

exports.resendLoginOtp = async (req, res, next) => {
  try {
    const { type, emailOrPhone, platformId } = req.body;
    if ( !type || !emailOrPhone || !platformId ) {
      return response (
        res,
        req,
        400,
        false,
        "Type, Email or Phone and Platform ID are required!",
        {}
      );
    }

    let otpRes;
    if (type == "email") otpRes = await authService.sendOtpToEmail({ email: emailOrPhone, platformId });
    else otpRes = await authService.resendPhoneOtp({phone: emailOrPhone});

    if (otpRes.status) {
      return response(
        res,
        req,
        otpRes?.statusCode,
        true,
        otpRes?.message,
        otpRes?.data
      );
    } else {
      return response(res, req, otpRes?.statusCode, false, otpRes?.message, {});
    }
  } catch (err) {
    next(err);
  }
};

exports.loginWithOtp = async (req, res, next) => {
  try {
    const { otp, type, platformId, emailOrPhone, source="Admin", role } = req.body;
    const user = await authService.loginWithOtp({ type, otp, platformId, emailOrPhone, source, role });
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

exports.loginWithPassword = async (req, res, next) => {
  // console.log("req:", req)
  try {
    const { password, type, platformId, emailOrPhone ,role} = req.body;
    const user = await authService.loginWithPassword({ type, password, platformId, emailOrPhone, role });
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

exports.myProfile = async (req, res, next) => {
  try {
      req.body.user_id=req.id
    const user = await authService.myProfile(req.body);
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

exports.changePassword = async (req, res, next) => {
    try {
        req.body.user_id=req.id
        const passwordChange = await authService.changePassword(req.body);
        if (passwordChange.status) {
            return response(
                res,
                req,
                passwordChange?.statusCode,
                true,
                passwordChange?.message,
                passwordChange?.data
            );
        } else {
            return response(res, req, passwordChange?.statusCode, false, passwordChange?.message, passwordChange?.data);
        }
    } catch (err) {
          
        next(err);
    }
};

exports.resetPassword = async (req, res, next) => {
    try {
        const passwordChange = await authService.resetPassword(req.body);
        if (passwordChange.status) {
            return response(
                res,
                req,
                passwordChange?.statusCode,
                true,
                passwordChange?.message,
                passwordChange?.data
            );
        } else {
            return response(res, req, passwordChange?.statusCode, false, passwordChange?.message, passwordChange?.data);
        }
    } catch (err) {
      // console.log("err:", err)
      next(err);
    }
};

exports.updateProfile = async (req, res, next) => {
    try {
        req.body.user_id = req.id;
        // const files = req.files || (req.file ? [req.file] : []);
        // req.body.files = files.map(file => file.path);
        const media = await authService.updateProfile(req.body);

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

exports.updatePhoneOrEmail = async (req, res, next) => {
  try {
    const userId = req.id;
    const updationType = req.body.updationType; // phone / email
    const media = await authService.updatePhoneOrEmail(req.body, updationType, userId);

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

exports.subscription = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) {
      return response (res,req,400,false,"Email is required!",{});
    }
    let otpRes = await authService.subscription({ email: email });

    if (otpRes.status) {
      return response(res,req,otpRes?.statusCode,true,otpRes?.message,otpRes?.data);
    } else {
      return response(res, req, otpRes?.statusCode, false, otpRes?.message, {});
    }
  } catch (err) {
    next(err);
  }
};