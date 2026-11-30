const crypto = require('crypto');
exports.razorpayKey = async (reqBody) => {
    try {
        const privateKey = process.env.CRYPTO_PRIVATE_KEY.replace(/\\n/g, "\n");
        const  text  = process.env.RAZORPAY_KEY;

        const buffer = Buffer.from(text, 'utf8');
        const encrypted = crypto.publicEncrypt(
            {
                key: privateKey,
                padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
                oaepHash: 'sha256',
            },
            buffer
        );
         return { status: true, statusCode: 200, message: "data.", data: { key: encrypted.toString('base64') } };
    } catch (error) {
        console.error("Error:", error);
        return {
            status: false,
            statusCode: 422,
            message: "Something went wrong while retrieving orders.",
            data: {},
        };
    }
};
