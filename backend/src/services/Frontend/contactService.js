const { sendMail } = require("../../config/helpers");
const ContactUS = require("../../models/contactUsModel");
const { Op } = require("sequelize");

exports.store = async (reqBody, req) => {
    try {
        const { name, email, mobile_number: mobileNumber, message } = reqBody;
        const contact = await ContactUS.create({
            name: name,
            email: email,
            mobile: mobileNumber,
            message: message,
        });

        const adminEmail = "truebuyelectricals@gmail.com";
        // const adminEmail = "akrant.18pixels@gmail.com";

        sendMail({
            to: adminEmail,
            subject: "TrueBuyMart - Contact-us enquiry",
            // message: `name: ${name} \n email: ${email} \n Phone Number: ${mobileNumber} \n Message: ${message}`,
            message: `
                <h3>Contact Us Enquiry</h3>
                <p><b>Name:</b> ${name}</p>
                <p><b>Email:</b> ${email}</p>
                <p><b>Phone Number:</b> ${mobileNumber}</p>
                <p><b>Message:</b><br>${message}</p>
            `,
        });

        return { status: true, statusCode: 200, message: "Thank you for contacting us.", data: {} };

    } catch (error) {
        console.log(error);
        return { status: false, statusCode: 500, message: "Something went wrong during category creation.", data: {} };
    }
};
