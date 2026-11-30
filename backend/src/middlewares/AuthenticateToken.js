const jwt = require("jsonwebtoken");
const dotenv = require("dotenv");
dotenv.config();
const Helpers = require("../config/helpers");
const Admin = require("../models/adminModel");

const authenticateToken = (req, res, next) => {
  // console.log("req:-->", req);
  // console.log("req.body:-->", req.body);

  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (token == null || token == undefined) {
    return Helpers.response(res, req, 401, false, "Invalid Token!!", {});
  } else {
    jwt.verify(token, process.env.JWT_SECRET_TOKEN, async (err, user) => {
      if (err) {
        return Helpers.response(res, req, 401, false, "Invalid Token!", {});
      }

      // console.log("EMail from JWT:", user.email)

      let query = { email: user.email };
      const userid = await Admin.findOne({ where: query });
      if (userid) {
        req.id = userid?.id;
        req.user = userid;
        req.token = token;

        
        next();
      } else {
        return Helpers.response(res, req, 401, false, "Login Token!", {});
      }
    });
  }
};

module.exports = authenticateToken;
