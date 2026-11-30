const Admin = require("../../models/adminModel");
const bcrypt = require("bcryptjs");
const jwt = require('jsonwebtoken');
const UserOtp = require("../../models/userOTPModel");
const { verificationOtp } = require("../../config/emailMessages");
const helpers = require("../../config/helpers");
const Permission = require("../../models/permissionModel");
const Role = require("../../models/roleModel");

exports.signup = async (reqBody) => {
    try {
        const { name, email, mobile, password } = reqBody;
        const existingUser = await Admin.findOne({ where: { email: email } });
        if (existingUser) {
            return { status: false, statusCode: 422, message: "Email already exists.", data: existingUser };
        }
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const getAdminData = await Admin.create({
            name,
            email,
            mobile,
            password: hashedPassword,
            role: "admin"
        });

        return { status: true, statusCode: 200, message: "Signup successful", data: getAdminData };
    } catch (error) {
        console.error('Error in signup:', error);
        return { status: false, statusCode: 422, message: "Something went wrong during signup.", data: {} };

    }
};

exports.login = async (reqBody) => {
    const { email, password } = reqBody;

    try {
        const user = await Admin.findOne({ where: { email: email }, include: [
            // { model: Permission },
            { model: Role, include: { model: Permission, through: { attributes: [] } } }
        ] });

        if (!user) {
            return { status: false, statusCode: 400, message: "Invalid Credentials.", data: {} };
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return { status: false, statusCode: 400, message: "Invalid Credentials.", data: {} };
        }

        const token = jwt.sign(
            { id: user.id, email: user.email },
            process.env.JWT_SECRET_TOKEN
        );

        return { status: true, statusCode: 200, message: "Login successful", data: token, user};

    } catch (err) {
        console.error(err);
        return { status: false, statusCode: 500, message: "Somethiing went wrong", data: {} };

    }
};

exports.sendOtpToEmail = async ({ email }) => {
    try {
        // if (!validateE(email)) {
        //     return {
        //         status: false,
        //         statusCode: 400,
        //         message: "Invalid email format.",
        //         data: {},
        //     };
        // }

        const user = await Admin.findOne({ where: { email } });
        if (!user) return {
            status: false,
            statusCode: 404,
            message: "User not found!",
            data: {},
        }

        const otp = generateOtp();
        const otpValidityDuration = 5; // Mins
        const expiry = new Date(Date.now() + otpValidityDuration * 60 * 1000);


        await UserOtp.upsert(
            {
                user_id: `Admin-${user.id}`,
                otp,
                type: "email",
                expires_at: expiry,
            },
            {
                where: {
                    user_id: user.id,
                    type: "email",
                },
            }
        );

        const to = email;
        const subject = "Password Reset OTP!";

        // Change this message
        const message = verificationOtp({
            baseUrl: process.env.WEB_BASE_URL,
            otp,
            expiry: otpValidityDuration
        });

        helpers.sendMail({ to, subject, message });
        // console.log("message:", message);
        // console.log("Email sent");

        return {
            status: true,
            statusCode: 200,
            message: `OTP sent successfully.`,
            data: {},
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

exports.resetPassword = async ({ email, otp, password }) => {
    try {
        const user = await Admin.findOne({
            where: { email }
        });

        if (!user) return {
            status: false,
            statusCode: 404,
            message: "User not found!",
            data: {},
        }

        const verification = await verifyOtp({userId: user.id, otp});
        if (!verification.status) return verification;

        const hashedPassword = await bcrypt.hash(password, 10);
        user.password = hashedPassword;
        await user.save();

        return {
            status: true,
            statusCode: 200,
            message: `Password reset successfully.`,
            data: {},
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

const verifyOtp = async ({ userId, otp }) => {
    const otpRecord = await UserOtp.findOne({
        where: {
            user_id: `Admin-${userId}`,
            type: "email",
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
};

const generateOtp = () => Math.floor(100000 + Math.random() * 9000);
