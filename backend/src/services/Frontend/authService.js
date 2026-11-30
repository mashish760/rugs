const User = require("../../models/userModel");
const WishList = require("../../models/wishListModel");
const Cart = require("../../models/cartModel");
const RecentView = require("../../models/recentViewModel");

const UserOtp = require("../../models/userOTPModel");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const path = require("path");
const fs = require("fs");
const { getImageUrl } = require("../../config/helpers");
const helpers = require("../../config/helpers");
const { default: axios } = require("axios");

const { welcome: welcomeEmail, verificationOtp } = require("../../config/emailMessages");
const Subscribe = require("../../models/subscribeModel");
const { Op } = require("sequelize");

const generateOtp = () => Math.floor(100000 + Math.random() * 9000);

exports.signup = async (reqBody) => {
    try {
        const { first_name, last_name, email, mobile_number, mobileOtp, emailOtp, password, platformId, state, companyName, businessDetails, pinCode, source, role } =
            reqBody;
        const existingUser = await User.findOne({
            where: {
                [Op.or]: [
                    { mobile_number: mobile_number },
                    { email: email }
                ]
            }
        });

        if (existingUser) {
            if (existingUser.mobile_number == mobile_number) {
                return {
                    status: false,
                    statusCode: 422,
                    message: "Phone number already exists!",
                    data: {},
                };
            } else {
                return {
                    status: false,
                    statusCode: 422,
                    message: "Email already exists!",
                    data: {},
                };
            }

        }

        // Mobile OTP Verification
        const mobileOtpVerification = await verifyOtp({ user: existingUser, type: "phone", platformId, otp: mobileOtp });
        // console.log("mobileOtpVerification:", mobileOtpVerification)
        if (!mobileOtpVerification.status) {
            mobileOtpVerification.message = mobileOtpVerification.message.split("OTP").join("Mobile OTP");
            return mobileOtpVerification;
        }

        // Email OTP Verification
        const emailOtpVerification = await verifyOtp({ user: existingUser, type: "email", platformId, otp: emailOtp });
        if (!emailOtpVerification.status) {
            emailOtpVerification.message = emailOtpVerification.message.split("OTP").join("Email OTP");
            return emailOtpVerification;
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        const user = await User.create({
            first_name,
            last_name,
            email,
            mobile_number,
            password: hashedPassword,
            role,
            source: source,
            state:state||'', company_name:companyName || '', business_details:businessDetails || '', pin_code:pinCode || ''
        });

        if (platformId) {
            await WishList.update(
                { platform_id: user.id },
                { where: { platform_id: platformId } }
            );
            await Cart.update(
                { plat_form_id: null, user_id: user.id },
                { where: { plat_form_id: platformId } }
            );
            await RecentView.update(
                { platform_id: user.id },
                { where: { platform_id: platformId } }
            );
        }

        const authToken = jwt.sign(
            { id: user.id, email: user.email, phone: user.mobile_number },
            process.env.JWT_SECRET_TOKEN,
            // { expiresIn: "7d" }
        );

        const emailMessage = welcomeEmail({ name: user.first_name || user.companyName, baseUrl: process.env.WEB_BASE_URL });
        helpers.sendMail({
            to: user.email,
            subject: "Registration Successful!",
            message: emailMessage
        });

        return {
            status: true,
            statusCode: 200,
            message: "Signup Successful.",
            data: { user, token: authToken },
        };
    } catch (error) {
        console.error("Error in signup:", error);
        return {
            status: false,
            statusCode: 422,
            message: "Something went wrong during signup.",
            data: {},
        };
    }
};

// exports.initiateLogin = async (reqBody) => {
//   const { type, emailOrPhone, platform_id } = reqBody;  // type is email / mobile_number
//   try {
//     const user = await User.findOne({ where: { [type]: emailOrPhone, role: 'User' } });

//     if ( type == "mobile_number" ) sendPhoneOtp();
//     else this.sendOtp();

//     if (!user) {
//       await User.create({
//         [type]: emailOrPhone
//       })
//     }

//     const isMatch = await bcrypt.compare(password, user.password);
//     if (!isMatch) {
//       return { status: false, statusCode: 400, message: "Invalid Credentials.", data: {} };
//     }

//     if (platform_id) {
//       await WishList.update(
//         { platform_id: user.id },
//         { where: { platform_id } }
//       );

//       await Cart.update(
//         { plat_form_id: user.id, user_id: user.id },
//         { where: { plat_form_id: platform_id } }
//       );

//       await RecentView.update(
//         { platform_id: user.id },
//         { where: { platform_id } }
//       );
//     }

//     const token = jwt.sign(
//       { id: user.id, email: user.email },
//       process.env.JWT_SECRET_TOKEN
//     );

//     return {
//       status: true,
//       statusCode: 200,
//       message: 'Logged in successfully.',
//       data: {
//         user: {
//           id: user.id,
//           first_name: user.first_name,
//           last_name: user.last_name,
//           email: user.email,
//           mobile_number: user.mobile_number,
//         },
//         token: token,
//       },
//     };
//   } catch (err) {
//       console.error(err);
//       return { status: false, statusCode: 500, message: "Somethiing went wrong", data: {} };

//   }
// };

exports.sendOtpToPhone = async ({ phone, userId, platformId }) => {
    try {
        if (!validateMobileNumber(phone)) {
            return {
                status: false,
                statusCode: 400,
                message: "Invalid mobile number format.",
                data: {},
            };
        }

        const otp = generateOtp();
        const otpValidityDuration = 10; // Mins
        const expiry = new Date(Date.now() + otpValidityDuration * 60 * 1000);

        const user = await User.findOne({ where: { mobile_number: phone }, raw: true });
        if (user && !userId) userId = user.id;

        // console.log("userId:", userId);
        // console.log("platformId:", platformId);

        await UserOtp.upsert(
            {
                user_id: userId || platformId,
                otp,
                type: "mobile",
                expires_at: expiry,
            },
            {
                where: {
                    user_id: userId || platformId,
                    type: "mobile",
                },
            }
        );

        const apiKey = process.env.SMS_API_KEY;
        const senderId = process.env.SMS_SENDER_ID;
        // const templateId = process.env.SMS_OTP_TEMPLATE_ID;
        const message = `Truebuy Mart: Your OTP is ${otp}. Please do not share this code. Valid for 10 minutes.`

        const url = `https://reachconnect.in/V2/?apikey=${apiKey}&senderid=${senderId}&number=${phone}&message=${message}`;

        console.log("sending sms:", url)
        const options = {
            method: "GET",
            url: url,
            headers: { "Content-Type": "application/JSON" },
        };

        // const { data } = await axios.request(options);
        // console.log("response:", data);

        // if (data.type == "error") {
        //     throw new Error(data.message);
        // }

        return {
            status: true,
            statusCode: 200,
            message: "OTP sent successfully!.",
            data: {message},
        };
    } catch (error) {
        console.error("Error while sending OTP to phone:", error);
        return {
            status: false,
            statusCode: 422,
            message: "Something went wrong!",
            data: {},
        };
    }
};

exports.sendOtpToEmail = async ({ email, platformId, userId }) => {
    try {
        if (!validateEmail(email)) {
            return {
                status: false,
                statusCode: 400,
                message: "Invalid email format.",
                data: {},
            };
        }

        const otp = generateOtp();
        const otpValidityDuration = 5; // Mins
        const expiry = new Date(Date.now() + otpValidityDuration * 60 * 1000);

        const user = await User.findOne({ where: { email } });
        if (user && !userId) userId = user.id;

        await UserOtp.upsert(
            {
                user_id: userId || platformId,
                otp,
                type: "email",
                expires_at: expiry,
            },
            {
                where: {
                    user_id: userId || platformId,
                    type: "email",
                },
            }
        );

        const to = email;
        const subject = "User Verification OTP!";

        // Change this message
        const message = verificationOtp({
            baseUrl: process.env.WEB_BASE_URL,
            otp,
            expiry: otpValidityDuration
        })

        helpers.sendMail({ to, subject, message });
        // console.log("message:", message);
        // console.log("Email sent");

        return {
            status: true,
            statusCode: 200,
            message: `OTP sent successfully.`,
            data: { otp },
        };
    } catch (err) {
        console.error("OTP Error:", err);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong",
            data: {},
        };
    }
};

// exports.login = async (reqBody) => {
//     const { type, password, platform_id } = reqBody;
//     try {
//         const user = await User.findOne({
//             where: { email: email, role: "User" },
//         });

//         if (!user) {
//             return {
//                 status: false,
//                 statusCode: 400,
//                 message: "Invalid Credentials.",
//                 data: {},
//             };
//         }
//         const isMatch = await bcrypt.compare(password, user.password);
//         if (!isMatch) {
//             return {
//                 status: false,
//                 statusCode: 400,
//                 message: "Invalid Credentials.",
//                 data: {},
//             };
//         }

//         if (platform_id) {
//             await WishList.update(
//                 { platform_id: user.id },
//                 { where: { platform_id } }
//             );
//             await Cart.update(
//                 { plat_form_id: user.id, user_id: user.id },
//                 { where: { plat_form_id: platform_id } }
//             );
//             await RecentView.update(
//                 { platform_id: user.id },
//                 { where: { platform_id } }
//             );
//         }
//         const token = jwt.sign(
//             { id: user.id, email: user.email },
//             process.env.JWT_SECRET_TOKEN
//         );

//         return {
//             status: true,
//             statusCode: 200,
//             message: "Logged in successfully.",
//             data: {
//                 user: {
//                     id: user.id,
//                     first_name: user.first_name,
//                     last_name: user.last_name,
//                     email: user.email,
//                     mobile_number: user.mobile_number,
//                 },
//                 token: token,
//             },
//         };
//     } catch (err) {
//         console.error(err);
//         return {
//             status: false,
//             statusCode: 500,
//             message: "Somethiing went wrong",
//             data: {},
//         };
//     }
// };

// exports.login = async (reqBody) => {
//     const { email, password, platform_id } = reqBody;
//     try {
//         const user = await User.findOne({
//             where: { email: email, role: "User" },
//         });

//         if (!user) {
//             return {
//                 status: false,
//                 statusCode: 400,
//                 message: "Invalid Credentials.",
//                 data: {},
//             };
//         }
//         const isMatch = await bcrypt.compare(password, user.password);
//         if (!isMatch) {
//             return {
//                 status: false,
//                 statusCode: 400,
//                 message: "Invalid Credentials.",
//                 data: {},
//             };
//         }

//         if (platform_id) {
//             await WishList.update(
//                 { platform_id: user.id },
//                 { where: { platform_id } }
//             );
//             await Cart.update(
//                 { plat_form_id: user.id, user_id: user.id },
//                 { where: { plat_form_id: platform_id } }
//             );
//             await RecentView.update(
//                 { platform_id: user.id },
//                 { where: { platform_id } }
//             );
//         }
//         const token = jwt.sign(
//             { id: user.id, email: user.email },
//             process.env.JWT_SECRET_TOKEN
//         );

//         return {
//             status: true,
//             statusCode: 200,
//             message: "Logged in successfully.",
//             data: {
//                 user: {
//                     id: user.id,
//                     first_name: user.first_name,
//                     last_name: user.last_name,
//                     email: user.email,
//                     mobile_number: user.mobile_number,
//                 },
//                 token: token,
//             },
//         };
//     } catch (err) {
//         console.error(err);
//         return {
//             status: false,
//             statusCode: 500,
//             message: "Somethiing went wrong",
//             data: {},
//         };
//     }
// };

exports.socialLogin = async (body) => {
    const {
        type,
        token,
        first_name,
        last_name,
        email,
        device_token,
        device_type,
        platform_id,
    } = body;

    try {
        if (!["gmail", "apple"].includes(type)) {
            return {
                status: false,
                statusCode: 422,
                message: "Invalid login type.",
                data: {},
            };
        }

        const whereClause = {};
        whereClause[type] = token;

        let user = await User.findOne({ where: whereClause });
        if (!user && email) {
            user = await User.findOne({ where: { email } });

            if (user) {
                user[type] = token;
                user.device_token = device_token;
                user.device_type = device_type;
                await user.save();
            }
        }
        if (!user) {
            const newUserData = {
                first_name,
                last_name,
                email,
                [type]: token,
                device_token,
                device_type,
            };

            user = await User.create(newUserData);
        }
        if (platform_id) {
            await WishList.update(
                { platform_id: user.id },
                { where: { platform_id } }
            );
            await Cart.update(
                { plat_form_id: user.id, user_id: user.id },
                { where: { plat_form_id: platform_id } }
            );
            await RecentView.update(
                { platform_id: user.id },
                { where: { platform_id } }
            );
        }
        const authToken = jwt.sign(
            { id: user.id, email: user.email },
            process.env.JWT_SECRET_TOKEN,
            // { expiresIn: "7d" }
        );

        return {
            status: true,
            statusCode: 200,
            message: "Logged in successfully.",
            data: {
                user: {
                    id: user.id,
                    first_name: user.first_name,
                    last_name: user.last_name,
                    email: user.email,
                    mobile_number: user.mobile_number,
                },
                token: authToken,
            },
        };
    } catch (error) {
        console.error("Social Login Error:", error);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong during social login.",
            data: {},
        };
    }
};

exports.loginWithOtp = async ({ emailOrPhone, type, otp, platformId, source, role }) => {
    try {
        if (!otp || otp.trim() === "") {
            return {
                status: false,
                statusCode: 400,
                message: "OTP is required.",
                data: {},
            };
        }

        if (type === "phone" && !validateMobileNumber(emailOrPhone)) {
            return {
                status: false,
                statusCode: 400,
                message: "Invalid mobile number format.",
                data: {},
            };
        }

        if (type === "email" && !validateEmail(emailOrPhone)) {
            return {
                status: false,
                statusCode: 400,
                message: "Invalid email format.",
                data: {},
            };
        }

        let user;
        if (type == "phone") {
            user = await User.findOne({ where: { mobile_number: emailOrPhone, role }, raw: true });
        }

        if (type == "email") {
            user = await User.findOne({ where: { email: emailOrPhone, role }, raw: true });
        }

        const otpVerification = await verifyOtp({ user, type, platformId, otp });
        // console.log("otpVerification:", otpVerification)
        if (!otpVerification.status) return otpVerification;

        // let user;
        // user = await User.findOne({
        //     where: type === "phone"
        //         ? { mobile_number: emailOrPhone, role }
        //         : { email: emailOrPhone, role },
        // });

        if (!user) {
            if (role !== "b2c") {
                return {
                    status: false,
                    statusCode: 400,
                    message: "User not created!",
                    data: {},
                };
            }

            const field = type == "phone" ? "mobile_number" : "email"
            user = await User.create({ [field]: emailOrPhone, source, role })
        }

        if (user?.status != "active") {
            return {
                status: false,
                statusCode: 401,
                message: "User is blocked. Please connect to the Administrator!",
                data: {},
            };
        }
        // console.log("USER LOGGED FROM INSIDE LOGIN WITH OTP:------->", user);

        if (platformId) {
            await WishList.update(
                { platform_id: user.id },
                { where: { platform_id: platformId } }
            );

            // Platform's cart will be added to user's cart as long as products don't clash
            const existingUserCart = await Cart.findAll({ where: { user_id: user.id } })

            if (!existingUserCart.length) {
                await Cart.update(
                    { plat_form_id: null, user_id: user.id },
                    { where: { plat_form_id: platformId } }
                );
            } else {
                const platformCart = await Cart.findAll({ plat_form_id: platformId });
                const existingUserCartProductIds = existingUserCart.map(item => item.product_id);
                const platformCartProductIds = platformCart.map(item => item.product_id);
                const existingProductIds = existingUserCartProductIds.filter(cartProductId => platformCartProductIds.includes(cartProductId));

                await Cart.update(
                    { plat_form_id: null, user_id: user.id },
                    { where: { plat_form_id: platformId, product_id: { [Op.notIn]: existingProductIds } } }
                );
            }

            await RecentView.update(
                { platform_id: user.id },
                { where: { platform_id: platformId } }
            );
        }

        const authToken = jwt.sign(
            { id: user.id, email: user.email, phone: user.mobile_number },
            process.env.JWT_SECRET_TOKEN,
            // { expiresIn: "7d" }
        );

        return {
            status: true,
            statusCode: 200,
            message: "OTP verified successfully.",
            data: {
                user: {
                    id: user.id,
                    first_name: user.first_name,
                    last_name: user.last_name,
                    email: user.email,
                    mobile_number: user.mobile_number,
                },
                token: authToken,
            },
        };
    } catch (err) {
        console.error("Verify OTP Error:", err);
        return {
            status: false,
            statusCode: 500,
            message: err.statusCode == 401 ? err.message : "Something went wrong",
            data: {},
        };
    }
};

exports.loginWithPassword = async ({ emailOrPhone, type, password, platformId, role }) => {
    try {
        if (!password || password.trim() === "") {
            return {
                status: false,
                statusCode: 400,
                message: "OTP is required.",
                data: {},
            };
        }

        if (type === "phone" && !validateMobileNumber(emailOrPhone)) {
            return {
                status: false,
                statusCode: 400,
                message: "Invalid mobile number format.",
                data: {},
            };
        }

        if (type === "email" && !validateEmail(emailOrPhone)) {
            return {
                status: false,
                statusCode: 400,
                message: "Invalid email format.",
                data: {},
            };
        }

        let user;
        user = await User.findOne({
            where: type === "phone"
                ? { mobile_number: emailOrPhone, role }
                : { email: emailOrPhone, role },
        });
        console.log(user,{
            where: type === "phone"
                ? { mobile_number: emailOrPhone, role }
                : { email: emailOrPhone, role },
        })
        if (!user) {
            return {
                status: false,
                statusCode: 400,
                message: "User not found!.",
                data: {},
            };
        }

        const isPasswordValid = await bcrypt.compare(password, user.password || "");
        if (!isPasswordValid) {
            return {
                status: false,
                statusCode: 401,
                message: "Invalid password.",
                data: {},
            };
        }
        if (user?.status != "active") {
            return {
                status: false,
                statusCode: 401,
                message: "User is blocked. Please connect to the Administrator!",
                data: {},
            };
        }
        if (platformId) {
            await WishList.update(
                { platform_id: user.id },
                { where: { platform_id: platformId } }
            );

            // Platform's cart will be added to user's cart as long as products don't clash
            const existingUserCart = await Cart.findAll({ where: { user_id: user.id } })

            if (!existingUserCart.length) {
                await Cart.update(
                    { plat_form_id: null, user_id: user.id },
                    { where: { plat_form_id: platformId } }
                );
            } else {
                const platformCart = await Cart.findAll({ plat_form_id: platformId });
                const existingUserCartProductIds = existingUserCart.map(item => item.product_id);
                const platformCartProductIds = platformCart.map(item => item.product_id);
                const existingProductIds = existingUserCartProductIds.filter(cartProductId => platformCartProductIds.includes(cartProductId));

                await Cart.update(
                    { plat_form_id: null, user_id: user.id },
                    { where: { plat_form_id: platformId, product_id: { [Op.notIn]: existingProductIds } } }
                );
            }

            await RecentView.update(
                { platform_id: user.id },
                { where: { platform_id: platformId } }
            );
        }

        const authToken = jwt.sign(
            { id: user.id, email: user.email, phone: user.mobile_number },
            process.env.JWT_SECRET_TOKEN,
            // { expiresIn: "7d" }
        );

        return {
            status: true,
            statusCode: 200,
            message: "Login successful.",
            data: {
                user: {
                    id: user.id,
                    first_name: user.first_name,
                    last_name: user.last_name,
                    email: user.email,
                    mobile_number: user.mobile_number,
                    role:user.role,
                    company_name:user.company_name,
                },
                token: authToken,
            },
        };
    } catch (err) {
        console.error("Login with password Error:", err);
        return {
            status: false,
            statusCode: 500,
            message: err.statusCode == 401 ? err.message : "Something went wrong",
            data: {},
        };
    }
};

// const verifyPhoneOtp = async ({ phone, otp }) => {
//     try {
//         const verifyOtpEndPoint = "https://control.msg91.com/api/v5/otp/verify";
//         const options = {
//             method: "GET",
//             url: verifyOtpEndPoint,
//             params: { otp: otp, mobile: "91" + phone },
//             headers: { authkey: process.env.MSG91_AUTH_KEY },
//         };

//         console.log("options:", options);

//         const { data } = await axios.request(options);
//         console.log("response:", data);

//         if (data.type == "error") {
//             const error = new Error(data.message)
//             error.statusCode = 401;
//             return { status: false, error };
//         }

//         return { status: true };
//     } catch (error) {
//         console.error("Error while verifying OTP:", error);
//         throw error;
//     }
// };

exports.resendPhoneOtp = async ({ phone }) => {
    try {
        const verifyOtpEndPoint = "https://control.msg91.com/api/v5/otp/retry";
        const options = {
            method: 'GET',
            url: verifyOtpEndPoint,
            params: { authkey: process.env.MSG91_AUTH_KEY, retrytype: 'text', mobile: "91" + phone }
        };

        // console.log("options:", options);

        const { data } = await axios.request(options);
        // console.log("response:", data);

        if (data.type == "error") {
            throw new Error(data.message);
        }

        return {
            status: true,
            statusCode: 200,
            message: "OTP resent successfully!.",
            data: {},
        };
    } catch (error) {
        console.error("Error while re-sending OTP:", error);
        return {
            status: false,
            statusCode: 422,
            message: error.message ?? "Something went wrong while while re-sending OTP.",
            data: {},
        };
    }
};

const validateMobileNumber = (mobile) => {
    const mobileRegex = /^[0-9]{10}$/; // Only 10 digits
    return mobileRegex.test(mobile);
};

const validateEmail = (email) => {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email);
};

exports.myProfile = async (reqBody) => {
    try {
        const userId = reqBody.user_id;
        const user = await User.findOne({
            where: { id: userId },
            attributes: [
                "id",
                "first_name",
                "last_name",
                "email",
                "mobile_number",
                "received_sms",
                "received_email",
                "profile",
                "company_name",
                "pin_code",
                "state",
                "business_details"
            ],
        });
        const formattedCategory = {
            id: user.id,
            first_name: user.first_name,
            last_name: user.last_name,
            email: user.email,
            mobile_number: user.mobile_number,
            received_sms: user.received_sms,
            received_email: user.received_email,
            profile: getImageUrl(user?.profile),
            company_name: user.company_name,
            pin_code: user.pin_code,
            state: user.state,
            business_details: user.business_details
        };

        return {
            status: true,
            statusCode: 200,
            message: "user details fetched successfully.",
            data: formattedCategory,
        };
    } catch (error) {
        console.log(error);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong while retrieving user details.",
            data: {},
        };
    }
};

exports.changePassword = async (reqBody) => {
    try {
        const { user_id, new_password, confirm_new_password } = reqBody;

        if (new_password !== confirm_new_password) {
            return {
                status: false,
                statusCode: 422,
                message: "New password and confirm password do not match.",
                data: {},
            };
        }
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(new_password, salt);

        const updatedUser = await User.update(
            { password: hashedPassword },
            { where: { id: user_id } }
        );
        return {
            status: true,
            statusCode: 200,
            message: "Password updated successfully.",
            data: {},
        };
    } catch (error) {
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong while changing the password.",
            data: {},
        };
    }
};

exports.resetPassword = async (reqBody) => {
    try {
        const { new_password, confirm_new_password, otp, email } = reqBody;

        const user = await User.findOne({
            where: { email },
            attributes: ["id"],
            raw: true
        });

        if (!user) {
            return {
                status: false,
                statusCode: 404,
                message: "User not found!.",
                data: {},
            }
        }

        const otpRecord = await UserOtp.findOne({
            where: {
                user_id: user.id,
                type: "email",
                otp,
            },
        });

        if (!otpRecord) {
            return {
                status: false,
                statusCode: 400,
                message: "Invalid OTP!",
                data: {},
            };
        }

        const now = new Date();
        if (otpRecord.expire_at < now) {
            return {
                status: false,
                statusCode: 400,
                message: "OTP has expired!",
                data: {},
            };
        }

        await otpRecord.destroy();

        if (new_password !== confirm_new_password) {
            return {
                status: false,
                statusCode: 422,
                message: "New password and confirm password do not match.",
                data: {},
            };
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(new_password, salt);

        const updatedUser = await User.update(
            { password: hashedPassword },
            { where: { id: user.id } }
        );

        return {
            status: true,
            statusCode: 200,
            message: "Password reset successful.",
            data: {},
        };
    } catch (error) {
        // console.log("error:", error);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong while changing the password.",
            data: {},
        };
    }
};

// exports.updateProfile = async (reqBody) => {
//     try {
//         console.log(reqBody);
//         // const fileArray = reqBody.files || [];
//         // const filePath = Array.isArray(fileArray) ? fileArray[0] : fileArray;
//         // console.log(filePath);
//         const userId = reqBody.user_id;
//         // const profilePath = filePath
//         //     ? path.normalize(filePath).replace(/\\/g, "/")
//         //     : null;
//         const user = await User.findByPk(userId);
//         if (!user) {
//             return {
//                 status: false,
//                 statusCode: 404,
//                 message: "User not found.",
//                 data: {},
//             };
//         }

//         // Checking if phone or email exists

//         await user.update({
//             first_name: reqBody.first_name ?? user.first_name,
//             last_name: reqBody.last_name ?? user.last_name,
//             email: reqBody.email ?? user.email,
//             mobile_number: reqBody.phone ?? user.mobile_number
//             // profile: profilePath ?? user.profile,
//         });

//         return {
//             status: true,
//             statusCode: 200,
//             message: "User profile updated successfully.",
//             data: user,
//         };
//     } catch (error) {
//         console.error("Error updating user profile:", error);
//         return {
//             status: false,
//             statusCode: 500,
//             message: "Something went wrong during profile update.",
//             data: {},
//         };
//     }
// };

exports.updateProfile = async (reqBody) => {
    try {
        // console.log(reqBody);
        const userId = reqBody.user_id;
        const user = await User.findByPk(userId);
        if (!user) {
            return {
                status: false,
                statusCode: 404,
                message: "User not found.",
                data: {},
            };
        }

        // Check for duplicate email
        if (reqBody.email && reqBody.email != user.email) {
            const existingEmail = await User.findOne({
                where: {
                    email: reqBody.email,
                    id: { [Op.ne]: userId } // Exclude current user
                }
            });
            if (existingEmail) {
                return {
                    status: false,
                    statusCode: 409,
                    message: "Email already in use by another user.",
                    data: {},
                };
            }
        }

        // Check for duplicate phone number
        if (reqBody.phone && reqBody.phone != user.mobile_number) {
            const existingPhone = await User.findOne({
                where: {
                    mobile_number: reqBody.phone,
                    id: { [Op.ne]: userId } // Exclude current user
                }
            });
            if (existingPhone) {
                return {
                    status: false,
                    statusCode: 409,
                    message: "Phone number already in use by another user.",
                    data: {},
                };
            }
        }

        await user.update({
            first_name: reqBody.first_name || user.first_name,
            last_name: reqBody.last_name || user.last_name,
            // email: reqBody.email || user.email,
            // mobile_number: reqBody.phone || user.mobile_number,
            company_name: reqBody.company_name || user.company_name,
            pin_code: reqBody.pin_code || user.pin_code,
            state: reqBody.state || user.state,
            business_details: reqBody.business_details || user.business_details
        });

        return {
            status: true,
            statusCode: 200,
            message: "User profile updated successfully.",
            data: user,
        };
    } catch (error) {
        console.error("Error updating user profile:", error);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong during profile update.",
            data: {},
        };
    }
};

exports.updatePhoneOrEmail = async (reqBody, updationType, userId) => {
    try {
        const user = await User.findByPk(userId);
        const otp = reqBody.otp;

        if (!user) {
            return {
                status: false,
                statusCode: 404,
                message: "User not found.",
                data: {},
            };
        }

        if (updationType == "email") {
            // Check for duplicate email
            if (reqBody.email && reqBody.email != user.email) {
                const existingEmail = await User.findOne({
                    where: {
                        email: reqBody.email,
                        id: { [Op.ne]: userId } // Exclude current user
                    }
                });

                if (existingEmail) {
                    return {
                        status: false,
                        statusCode: 409,
                        message: "Email already in use by another user.",
                        data: {},
                    };
                }

                // Email OTP Verification
                const otpRecord = await UserOtp.findOne({
                    where: {
                        user_id: userId,
                        type: "email",
                        otp,
                    },
                });

                if (!otpRecord) {
                    return {
                        status: false,
                        statusCode: 400,
                        message: "Invalid OTP!",
                        data: {},
                    };
                }

                const now = new Date();
                if (otpRecord.expire_at < now) {
                    return {
                        status: false,
                        statusCode: 400,
                        message: "OTP has expired!",
                        data: {},
                    };
                }

                if (otp != otpRecord.otp) return {
                    status: false,
                    statusCode: 400,
                    message: "Incorrect OTP!",
                    data: {},
                };

                await otpRecord.destroy();

                user.email = reqBody.email;

            }
        } else {
            // Check for duplicate phone number
            if (reqBody.phone && reqBody.phone != user.mobile_number) {
                const existingPhone = await User.findOne({
                    where: {
                        mobile_number: reqBody.phone,
                        id: { [Op.ne]: userId } // Exclude current user
                    }
                });
                if (existingPhone) {
                    return {
                        status: false,
                        statusCode: 409,
                        message: "Phone number already in use by another user.",
                        data: {},
                    };
                }

                // **** Uncomment when msg91 works ****
                // Mobile OTP Verification
                // const { status: verification, error } = await verifyPhoneOtp({ phone: mobile_number, otp });
                // if (!verification)
                //     return {
                //         status: false,
                //         statusCode: 422,
                //         message: `Incorrect Mobile OTP!.`,
                //         data: { error },
                //     };

                user.mobile_number = reqBody.phone;
            }
        }

        await user.save();

        return {
            status: true,
            statusCode: 200,
            message: `User ${updationType} updated successfully.`,
            data: user,
        };
    } catch (error) {
        console.error("Error updating user profile:", error);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong during profile update.",
            data: {},
        };
    }
};

exports.subscription = async (reqBody) => {
    try {
        const { email } = reqBody;
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return {
                status: false,
                statusCode: 400,
                message: "Invalid email format!",
                data: {},
            };
        }

        let subscribe = await Subscribe.findOne({ where: { email: reqBody?.email } });

        if (subscribe) {
            subscribe.email = reqBody?.email;
            await subscribe.save();
        } else {
            subscribe = await Subscribe.create({ email: reqBody?.email });
        }

        return {
            status: true,
            statusCode: 200,
            message: "Subscribe successfully.",
            data: subscribe,
        };
    } catch (error) {
        console.error("Error updating Subscribe:", error);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong during subscription.",
            data: {},
        };
    }
};

const verifyOtp = async ({ user, type, platformId, otp }) => {

    const otpRecord = await UserOtp.findOne({
        where: {
            user_id: user ? user.id : platformId,
            type: type == "phone" ? "mobile" : type,
            otp,
        },
    });

    // console.log("otpRecord:", otpRecord)

    if (!otpRecord) {
        return {
            status: false,
            statusCode: 400,
            message: "Invalid OTP!",
            data: {},
        };
    }

    const now = new Date();
    if (otpRecord.expire_at < now) {
        return {
            status: false,
            statusCode: 400,
            message: "OTP has expired!",
            data: {},
        };
    }

    await otpRecord.destroy();
    return { status: true }
}
