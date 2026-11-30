const jwt = require("jsonwebtoken");
const dotenv = require("dotenv");
dotenv.config();
const Helpers = require("../config/helpers");
const Admin = require("../models/adminModel");
const getuserIdFromToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];
  if (token == null || token == undefined) {
    req.id = null;
    next();
  } else {
    jwt.verify(token, process.env.JWT_SECRET_TOKEN, async (err, user) => {
      if (err) {
        req.id = null;
        next();
      }
      const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
      let query = { mobile: user.tokenId };
      if (emailRegex.test(user.tokenId)) {
        query = { email: user.tokenId };
      }
      const userid = await Admin.findOne({ where: query });
      if (userid) {
        req.id = userid?.id;
        req.user = { email: userid.email, mobile: userid.mobile };
        next();
      } else {
        req.id = null;
        next();
      }
    });
  }
};

module.exports = getuserIdFromToken;
