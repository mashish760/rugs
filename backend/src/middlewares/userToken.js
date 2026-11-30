const jwt = require("jsonwebtoken");
const dotenv = require("dotenv");
dotenv.config();
const Helpers = require("../config/helpers");
const User = require("../models/userModel");

const userAuthTOken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];
  // const token = authHeader;

  // console.log("Token:",token)

  if (token == null || token == undefined) {
    return Helpers.response(res, req, 401, false, "Token required!!", {});
  } else {
    // console.log("Token:", token)
    jwt.verify(token, process.env.JWT_SECRET_TOKEN, async (err, user) => {
      // console.log("user Test Userr: ", user)
      if (err) {
        return Helpers.response(res, req, 401, false, "Invalid Token!", {});
      }

      // console.log("user:", user)

      let query = {};
      if (user?.id) {
        query = { id: user.id };
      }
      const userid = await User.findOne({ where: query });

      if (userid) {
        if (userid?.status!="active") {
          return Helpers.response(res, req, 401, false, "User is blocked. Please connect to the Administrator!", {});
        }
        req.id = userid?.id;
        req.user = userid;
        req.token = token;
        next();
      } else {
        return Helpers.response(res, req, 401, false, "ID not found!", {});
      }
    });
  }
};

const userOptionalToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  // console.log("Token:", token)

  if (!token) {
    return next();
  } else {
    // console.log("Token:", token)
    jwt.verify(token, process.env.JWT_SECRET_TOKEN, async (err, user) => {
      // console.log("user: ", user)
      if (err) {
        // console.log("err:", err)
        return Helpers.response(res, req, 401, false, "Invalid Token!", {});
      }

      let query = {};
      if (user?.id) {
        query = { id: user.id };
      }
      const userid = await User.findOne({ where: query });
      // console.log("user:????????????>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>", userid,query,user?.id,user)
      if (userid) {
        req.id = userid?.id;
        req.user = userid;
        req.token = token;
        next();
      } else {
        return Helpers.response(res, req, 401, false, "ID not found!", {});
      }
    });
  }
};

module.exports = { userAuthTOken, userOptionalToken };
