const User = require("../models/userModel");

const { generateOTP, sendOtp, sendMail, emailOrPhone } = require("../config/helpers");
const transporter = require("../config/mailer");

const { Op } = require("sequelize");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

exports.loginUsers = async (data) => {
  try {
    //Login using Email And Password
    const otp = await generateOTP();
    if (data.password) {
      const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
      let query = {};
      if (emailRegex.test(data.email)) {
        query = { email: data.email };
      } else {
        return { status: false, message: "Invalid credentials" };
      }
      const user = await User.findOne({
        where: query,
      });

      const inputPassword = data.password;
      if (!user) {
        let user = await createUser(data, inputPassword);
        if (user) {
          const sendotpStatus = await insertOrUpdateOtpemail(otp, data.email);
          if (sendotpStatus) {
            return {
              status: true,
              message: "Otp sent on mail",
              statusCode: 200,
              data: { email_verified: false },
            };
          }
          else {
            return {
              status: false,
              message: "An error occurred",
              statusCode: 500,
              data: sendotpStatus,
            };
          }
        }
      }
      if (emailRegex.test(data.email)) {
        if (user?.email_verified_at == null) {
          const sendotpStatus = await insertOrUpdateOtpemail(otp, data.email);
          if (sendotpStatus) {
            return {
              status: true,
              message: "Otp sent on mail",
              statusCode: 200,
              data: { email_verified: false },
            };
          }
          else {
            return {
              status: false,
              message: "An error occurred",
              statusCode: 500,
              data: sendotpStatus,
            };
          }
        }
      }
      const isPasswordValid = await bcrypt.compare(
        inputPassword,
        user.password
      );

      if (!isPasswordValid) {
        return {
          status: false,
          message: "Invalid credentials",
          statusCode: 401,
        };
      }
      await User.update(
        {
          fcm_token: data.device_id,
          device_type: data.device_type,
        },
        {
          where: { id: user?.id },
        }
      );
      userData = {
        token: user?.remember_token,
        email_verified: true,
      };
      return {
        status: true,
        message: "Login successful",
        statusCode: 200,
        data: userData,
      };
    }
    // Social Login
    else if (data?.provider) {
      const user = await User.findOne({
        where: { email: data?.email },
      });
      if (!user) {
        tokenData = await authToken(data?.email);
        let reffaralcodedata = await reffaralCode();
        await User.create({
          referral_code: reffaralcodedata,
          email: data.email,
          name: data.name,
          email_verified_at: new Date(),
          remember_token: tokenData,
          provider_id: data?.provider,
          device_type: data?.device_type,
          fcm_token: data?.fcm_token,
        });
        userData = {
          token: tokenData,
        };
        return {
          status: true,
          message: "Login successful",
          statusCode: 200,
          data: userData,
        };
      } else {
        userData = {
          token: user?.remember_token,
        };
        return {
          status: true,
          message: "Login successful",
          statusCode: 200,
          data: userData,
        };
      }
    }
    //Mobile LOgin
    else {
      const whereConditions = [];
      whereConditions.push({ mobile: data.email });
      const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
      let query = {};
      if (emailRegex.test(data?.email)) {
        return { status: false, message: "Invalid credentials" };
      } else {
        query = { mobile: data?.email };
      }
      const user = await User.findOne({
        where: query,
      });

      if (data?.country_code != "+91") {
        return {
          status: false,
          message: "This service is not available !",
          statusCode: 400,
        };
      }
      if (user == null) {
        await createUser(data);
      } else {
        token = await authToken(data?.email);

        await insertOrUpdateOtpMobile(otp, data.email);
        if (user.country_code != data.country_code) {
          return {
            status: false,
            message: "Select valid country code!",
            statusCode: 400,
          };
        }
        const usermobile = `${user.country_code}${user.email}`;
        sendOtp(usermobile, otp);
        await User.update(
          {
            fcm_token: data.device_id,
            device_type: data.device_type,
          },
          {
            where: { id: user?.id },
          }
        );
      }

      return {
        status: true,
        message: "Otp sent!",
        statusCode: 200,
        data: { otp: otp },
      };
    }
  } catch (error) {
    console.error(error);
    return {
      status: false,
      message: "An error occurred",
      statusCode: 500,
      data: error,
    };
  }
};

exports.signup = async (reqBody) => {
  try {
    const { name, email, mobile, password } = reqBody;
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return { error: "Email already exists." };
    }


    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const newUser = new userModel({
      name,
      email,
      mobile,
      password: hashedPassword,
    });
    await newUser.save();


    return { message: "Signup successful" };
  } catch (error) {
    console.error('Error in signup:', error);
    return { error: "Something went wrong during signup." };
  }
};
