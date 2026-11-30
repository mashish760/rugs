const { formatNumberWithCommas } = require("./helpers");

const title = "SM Oriental Rugs";
const awsUrl = process.env.AWS_URL;
const logoUrl = `${awsUrl}/uploads/media/Splash+Screen.png`;

exports.welcome = ({ name, baseUrl }) => {
    return `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Welcome to ${title}</title>
            <style>
                body {
                    margin: 0;
                    padding: 0;
                    font-family: Arial, sans-serif;
                    background-color: #ffffff;
                    color: #333;
                    font-size: 14px;
                }
                
                .email-container {
                    max-width: 700px;
                    margin: 0 auto;
                    background-color: #ffffff;
                }
                
                .header {
                    background: none;
                    padding: 30px 20px;
                    text-align: center;
                    color: #333;
                }
                
                .logo {
                    font-size: 28px;
                    font-weight: bold;
                    margin-bottom: 10px;
                    color: #000;
                }
                .logo  img {max-width: 200px;}
                
                .content {
                    padding: 30px 20px;
                }
                
                .greeting {
                    font-size: 14px;
                    margin-bottom: 20px;
                    color: #333;
                }
                
                .main-text {
                    font-size: 14px;
                    line-height: 1.6;
                    margin-bottom: 20px;
                    color: #333;
                }
                
                .highlight {
                    font-weight: bold;
                    color: #000;
                }
                
                .cta-button {
                    display: inline-block;
                    background: #000;
                    color: white;
                    padding: 10px 20px 10px;
                    text-decoration: none;
                    border-radius: 5px;
                    font-weight: bold;
                    font-size: 14px;
                    margin: 20px 0 30px;
                    transition: opacity 0.3s;
                }
                
                .cta-button:hover {
                    opacity: 0.8;
                }
                
                .success-box {
                    background-color: #f8f9fa;
                    padding: 20px;
                    border-radius: 5px;
                    margin: 20px 0;
                    border-left: 4px solid #000;
                }
                
                .success-box h3 {
                    margin-top: 0;
                    color: #333;
                }
                
                .footer {
                    background-color: #f8f9fa;
                    padding: 20px;
                    text-align: center;
                    color: #666;
                    font-size: 14px;
                }
                
                .signature {
                    margin-top: 30px;
                    font-size: 16px;
                    color: #333;
                }
                
                .emoji {
                    font-size: 20px;
                    margin-right: 5px;
                }
                
                @media (max-width: 480px) {
                    .email-container {
                        margin: 0 10px;
                    }
                    
                    .content {
                        padding: 20px 15px;
                    }
                    
                    .header {
                        padding: 20px 15px;
                    }
                    
                    .logo {
                        font-size: 24px;
                    }
                    
                    .greeting, .main-text, .signature {
                        font-size: 14px;
                    }
                }
            </style>
        </head>
        <body>
            <div class="email-container">
                <div class="header">
                <div class="logo"><img src="${awsUrl}/uploads/truebuymart-logo.png" alt=""></div>
                </div>
                
                <div class="content">
                    <div class="greeting">Hi ${name},</div>
                    
                    <div class="main-text">
                        Welcome to <span class="highlight">TrueBuy Mart</span> – we're thrilled to have you! <span class="emoji">🎉</span>
                    </div>
                    
                    <div class="main-text">
                        Your account has been created successfully, and you're now ready to explore our collection.
                    </div>
                    
                    <div class="success-box">
                        <h3>Here's what you can do next:</h3>
                        <ul>
                            <li>Browse and shop your favorite items</li>
                            <li>Track your orders anytime</li>
                            <li>Manage your shipping and payment preferences</li>
                        </ul>
                    </div>
                    
                    <div class="main-text">
                        Thank you for joining our community! <br> Have questions? We're always here to help.
                    </div>
                    
                    <div style="text-align: center;">
                        <a href="${baseUrl}" style="color: white!important" class="cta-button">
                            Start Shopping Now
                        </a>
                    </div>
                    
                    <div class="main-text">
                    
                    </div>
                    
                    <div class="signature">
                        Warm regards,<br>
                        <strong>${title} Team</strong>
                    </div>
                </div>
            </div>
        </body>
        </html>
    `;
};

exports.orderConfirmation = ({ baseUrl, name, products, subTotal, shippingCharge, totalAmount, paymentStatus, paymentMode, orderId, orderNum, couponDiscount, tax }) => {
    return `
    <!DOCTYPE html>
    <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Order Confirmation - ${title}</title>
            <style>
                body {
                    margin: 0;
                    padding: 0;
                    font-family: Arial, sans-serif;
                    background-color: #ffffff;
                    color: #000000;
                }
                .email-container {
                    max-width: 750px;
                    margin: 0 auto;
                    background-color: #ffffff;
                }
                .header {
                    padding: 30px 20px;
                    text-align: center;
                    color: #333;
                }
                .logo img {
                    max-width: 200px;
                }
                .content {
                    padding: 30px 20px;
                }
                .greeting {margin-bottom: 20px;}
                .greeting, .main-text, .signature {
                    font-size: 14px;
                    color: #333;
                }
                .main-text {
                    line-height: 1.6;
                    margin-bottom: 20px;
                }
                .highlight {
                    font-weight: bold;
                    color: #000;
                }
                .cta-button {
                    display: inline-block;
                    background: #000;
                    color: white;
                    padding: 10px 20px;
                    text-decoration: none;
                    border-radius: 5px;
                    font-weight: bold;
                    margin: 20px 0;
                }
                .order-summary {
                    margin: 20px 0;
                    font-size: 14px;
                }
                .order-summary h3 {
                    margin-bottom: 10px;
                }
                .order-summary table {
                    width: 100%;
                    border-collapse: collapse;
                    border: 1px solid #ccc;
                    font-size: 14px;
                }
                .order-summary table .variant{font-size: 12px; margin: 5px 0 0;}
                .order-summary th, .order-summary td {
                    border: 1px solid #ccc;
                    text-align: left;
                    padding: 10px 10px;
                    vertical-align: top;
                }
                .order-summary th {
                    font-size: 13px;
                    color: #343434;
                    background-color: #ddd;
                }
                .order-summary .total-row td {
                    font-weight: bold;
                    background-color: #fff;
                }
                .address-blocks {
                    display: flex;
                    justify-content: space-between;
                    gap: 10px;
                }
                .address {
                    width: 48%;
                    font-size: 14px;
                }
                .footer {
                    background-color: #f8f9fa;
                    padding: 20px;
                    text-align: center;
                    color: #666;
                    font-size: 14px;
                }
                @media (max-width: 480px) {
                    .address-blocks {
                        flex-direction: column;
                    }
                    .address {
                        width: 100%;
                    }
                }
            </style>
        </head>
        <body>
            <div class="email-container">
                <div class="header">
                    <div class="logo">
                        <img src="${logoUrl}" alt="${title}">
                    </div>
                </div>

                <div class="content">
                    <div class="greeting">Hi ${name},</div>
                    <div class="main-text">
                        Thank you for shopping with us! <br> We're happy to confirm that we've received your order #<span class="highlight">${orderNum}</span>. Your order will be delivered within 7-8 days.
                    </div>

                    <div class="order-summary">
                        <h3>Order Summary</h3>
                        <table>
                            <tr>
                                <th>S.NO.</th>
                                <th>ITEM</th>
                                <th style="width: 100px;">PRICE</th>
                                <th>QTY</th>
                                <th style="width: 100px;">TOTAL PRICE</th>
                            </tr>

                            ${String(products).replaceAll(",", " ")}

                            <tr>
                                <td colspan="4" style="text-align: right;">
                                    <p>Sub Total</p>
                                    <p>Coupon Discount</p>
                                    <p>Tax</p>
                                    <p>Shipping Charge</p>
                                </td>
                                <td>
                                    <p>₹ ${formatNumberWithCommas(subTotal)}</p>
                                    <p>₹ ${formatNumberWithCommas(couponDiscount)}</p>
                                    <p>₹ ${formatNumberWithCommas(tax)}</p>
                                    <p>₹ ${formatNumberWithCommas(shippingCharge)}</p>
                                </td>
                            </tr>

                            <tr class="total-row">
                                <td colspan="4" style="text-align: right;">Total Amount </td>
                                <td>₹ ${formatNumberWithCommas(totalAmount)}</td>
                            </tr>
                            <tr>
                                <td colspan="5">
                                    <span style="margin-right: 10px;">Payment Type: <strong>${paymentStatus}</strong></span> 
                                    <span style="margin-right: 10px;">Payment Mode: <strong>${paymentMode}</strong></span> 
                                </td>
                            </tr>
                            
                        </table>
                    </div>

                    <div style="text-align: center; margin-bottom: 50px;">
                        <a href="${baseUrl}/sign-in" style="color: white!important" class="cta-button">Track Your Order</a>
                    </div>

                    <div class="signature">
                        Best regards,<br>
                        <strong>${title} Team</strong>
                    </div>
                </div>
                
            </div>
        </body>
    </html>
    `
};

exports.orderCancellation = ({ baseUrl, name, orderId, orderNum, refundDays }) => {
    return `
        <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Order Cancellation - ${title}</title>
                <style>
                    body {
                        margin: 0;
                        padding: 0;
                        font-family: Arial, sans-serif;
                        background-color: #ffffff;
                        color: #333;
                    }
                    
                    .email-container {
                        max-width: 700px;
                        margin: 0 auto;
                        background-color: #ffffff;
                    }
                    
                    .header {
                        background: none;
                        padding: 30px 20px;
                        text-align: center;
                        color: #333;
                    }
                    
                    .logo {
                        font-size: 28px;
                        font-weight: bold;
                        margin-bottom: 10px;
                        color: #000;
                    }
                    
                    .content {
                        padding: 30px 20px;
                    }
                    
                    .greeting {
                        font-size: 14px;
                        font-weight: 600;
                        margin-bottom: 20px;
                        color: #333;
                    }
                    
                    .main-text {
                        font-size: 14px;
                        line-height: 1.6;
                        margin-bottom: 20px;
                        color: #333;
                    }
                    
                    .highlight {
                        font-weight: bold;
                        color: #000;
                    }
                    
                    .cta-button {
                        display: inline-block;
                        background: #000;
                        color: white;
                        padding: 10px 20px;
                        text-decoration: none;
                        border-radius: 5px;
                        font-weight: bold;
                        margin: 20px 0;
                        font-size: 14px;
                        transition: opacity 0.3s;
                    }
                    
                    .cta-button:hover {
                        opacity: 0.8;
                    }
                    
                    .warning-box {
                        background-color: #f8f9fa;
                        padding: 20px;
                        border-radius: 5px;
                        margin: 20px 0;
                        border-left: 4px solid #000;
                        font-size: 14px;
                    }
                    
                    .warning-box h3 {
                        margin-top: 0;
                        color: #333;
                        font-size: 15px;
                    }
                    
                    .footer {
                        background-color: #f8f9fa;
                        padding: 20px;
                        text-align: center;
                        color: #666;
                        font-size: 14px;
                    }
                    
                    .signature {
                        margin-top: 30px;
                        font-size: 14px;
                        color: #333;
                    }
                    .logo img {max-width: 200px;}
                    
                    @media (max-width: 480px) {
                        .email-container {
                            margin: 0 10px;
                        }
                        
                        .content {
                            padding: 20px 15px;
                        }
                        
                        .header {
                            padding: 20px 15px;
                        }
                        
                        .logo {
                            font-size: 24px;
                        }
                        
                        .greeting, .main-text, .signature {
                            font-size: 14px;
                        }
                        
                        .cta-button {
                            margin: 10px 0;
                            display: block;
                        }
                    }
                </style>
            </head>
            <body>
                <div class="email-container">
                    <div class="header">
                        <div class="logo"><img src="${logoUrl}" alt="${title}"></div>
                    </div>
                    
                    <div class="content">
                        <div class="greeting">Hi ${name},</div>
                        
                        <div class="main-text">
                            We're writing to confirm that your order #<span class="highlight">${orderNum}</span> has been cancelled as per your request.
                        </div>
                        
                        <div class="warning-box">
                            <h3>Refund Information:</h3>
                            <div>If you've already made a payment, a refund will be processed within <strong>${refundDays} business days</strong> to your original payment method.</div>
                        </div>
                        
                        <div class="main-text">
                            If this was a mistake or you need help placing a new order, we're just a click away.
                        </div>
                        
                        <div style="text-align: center;">
                            <a href="${baseUrl}/contact-us" class="cta-button" style="margin-left: 10px; color: white!important">
                                Contact Support
                            </a>
                        </div>
                        
                        <div class="main-text" style="margin-top: 20px;">
                            Thank you for visiting <span class="highlight">${title}</span>.
                        </div>
                        
                        <div class="signature">
                            Warm regards,<br>
                            <strong>${title} Team</strong>
                        </div>
                    </div>
                    
                    
                </div>
            </body>
        </html>
    `;
};

exports.orderRejection = ({ baseUrl, name, orderNum, reason }) => {
    return `
        <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Order Cancellation - ${title}</title>
                <style>
                    body {
                        margin: 0;
                        padding: 0;
                        font-family: Arial, sans-serif;
                        background-color: #ffffff;
                        color: #333;
                    }
                    
                    .email-container {
                        max-width: 700px;
                        margin: 0 auto;
                        background-color: #ffffff;
                    }
                    
                    .header {
                        background: none;
                        padding: 30px 20px;
                        text-align: center;
                        color: #333;
                    }
                    
                    .logo {
                        font-size: 28px;
                        font-weight: bold;
                        margin-bottom: 10px;
                        color: #000;
                    }
                    
                    .content {
                        padding: 30px 20px;
                    }
                    
                    .greeting {
                        font-size: 14px;
                        font-weight: 600;
                        margin-bottom: 20px;
                        color: #333;
                    }
                    
                    .main-text {
                        font-size: 14px;
                        line-height: 1.6;
                        margin-bottom: 20px;
                        color: #333;
                    }
                    
                    .highlight {
                        font-weight: bold;
                        color: #000;
                    }
                    
                    .cta-button {
                        display: inline-block;
                        background: #000;
                        color: white;
                        padding: 10px 20px;
                        text-decoration: none;
                        border-radius: 5px;
                        font-weight: bold;
                        margin: 20px 0;
                        font-size: 14px;
                        transition: opacity 0.3s;
                    }
                    
                    .cta-button:hover {
                        opacity: 0.8;
                    }
                    
                    .warning-box {
                        background-color: #f8f9fa;
                        padding: 20px;
                        border-radius: 5px;
                        margin: 20px 0;
                        border-left: 4px solid #000;
                        font-size: 14px;
                    }
                    
                    .warning-box h3 {
                        margin-top: 0;
                        color: #333;
                        font-size: 15px;
                    }
                    
                    .footer {
                        background-color: #f8f9fa;
                        padding: 20px;
                        text-align: center;
                        color: #666;
                        font-size: 14px;
                    }
                    
                    .signature {
                        margin-top: 30px;
                        font-size: 14px;
                        color: #333;
                    }
                    .logo img {max-width: 200px;}
                    
                    @media (max-width: 480px) {
                        .email-container {
                            margin: 0 10px;
                        }
                        
                        .content {
                            padding: 20px 15px;
                        }
                        
                        .header {
                            padding: 20px 15px;
                        }
                        
                        .logo {
                            font-size: 24px;
                        }
                        
                        .greeting, .main-text, .signature {
                            font-size: 14px;
                        }
                        
                        .cta-button {
                            margin: 10px 0;
                            display: block;
                        }
                    }
                </style>
            </head>
            <body>
                <div class="email-container">
                    <div class="header">
                        <div class="logo"><img src="${logoUrl}" alt="${title}"></div>
                    </div>
                    
                    <div class="content">
                        <div class="greeting">Hi ${name},</div>
                        <div class="main-text">
                            We're writing to confirm that your order #<span class="highlight">${orderNum}</span> has been <strong>Rejected</strong>.
                            <br />
                            <span class="reason-text">Reason: <strong>${reason}</strong></span>
                        </div>
                        
                        <div class="main-text">
                            If this was a mistake or you need help placing a new order, we're just a click away.
                        </div>
                        
                        <div style="text-align: center;">
                            <a href="${baseUrl}/contact" class="cta-button" style="margin-left: 10px; color: white!important">
                                Contact Support
                            </a>
                        </div>
                        
                        <div class="main-text" style="margin-top: 20px;">
                            Thank you for visiting <span class="highlight">${title}</span>.
                        </div>
                        
                        <div class="signature">
                            Warm regards,<br>
                            <strong>${title} Team</strong>
                        </div>
                    </div>
                </div>
            </body>
        </html>
    `;
};

exports.returnRejection = ({ baseUrl, name, orderNum, rejectionReason }) => {
    return `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Order Cancellation - ${title}</title>
            <style>
                body {
                    margin: 0;
                    padding: 0;
                    font-family: Arial, sans-serif;
                    background-color: #ffffff;
                    color: #333;
                }
                
                .email-container {
                    max-width: 700px;
                    margin: 0 auto;
                    background-color: #ffffff;
                }
                
                .header {
                    background: none;
                    padding: 30px 20px;
                    text-align: center;
                    color: #333;
                }
                
                .logo {
                    font-size: 28px;
                    font-weight: bold;
                    margin-bottom: 10px;
                    color: #000;
                }
                
                .content {
                    padding: 30px 20px;
                }
                
                .greeting {
                    font-size: 14px;
                    font-weight: 600;
                    margin-bottom: 20px;
                    color: #333;
                }
                
                .main-text {
                    font-size: 14px;
                    line-height: 1.6;
                    margin-bottom: 20px;
                    color: #333;
                }
                
                .highlight {
                    font-weight: bold;
                    color: #000;
                }
                
                .cta-button {
                    display: inline-block;
                    background: #000;
                    color: white;
                    padding: 10px 20px;
                    text-decoration: none;
                    border-radius: 5px;
                    font-weight: bold;
                    margin: 20px 0;
                    font-size: 14px;
                    transition: opacity 0.3s;
                }
                
                .cta-button:hover {
                    opacity: 0.8;
                }
                
                .warning-box {
                    background-color: #f8f9fa;
                    padding: 20px;
                    border-radius: 5px;
                    margin: 20px 0;
                    border-left: 4px solid #000;
                    font-size: 14px;
                }
                
                .warning-box h3 {
                    margin-top: 0;
                    color: #333;
                    font-size: 14px;
                }
                
                .footer {
                    background-color: #f8f9fa;
                    padding: 20px;
                    text-align: center;
                    color: #666;
                    font-size: 14px;
                }
                
                .signature {
                    margin-top: 30px;
                    font-size: 14px;
                    color: #333;
                }
                .logo img {max-width: 200px;}
                
                @media (max-width: 480px) {
                    .email-container {
                        margin: 0 10px;
                    }
                    
                    .content {
                        padding: 20px 15px;
                    }
                    
                    .header {
                        padding: 20px 15px;
                    }
                    
                    .logo {
                        font-size: 24px;
                    }
                    
                    .greeting, .main-text, .signature {
                        font-size: 14px;
                    }
                    
                    .cta-button {
                        margin: 10px 0;
                        display: block;
                    }
                }
            </style>
        </head>
        <body>
            <div class="email-container">
                <div class="header">
                    <div class="logo"><img src="${logoUrl}" alt="${title}"></div>
                </div>
        
                <div class="content">
                        <div class="greeting">Hi ${name},</div>
                        <div class="main-text">
                            We're sorry, but your return request for order ID <span class="highlight">#${orderNum}</span> could not be approved.
                        </div>
                        <div class="warning-box">
                            <h3>Reason for Rejection:</h3>
                            <div>${rejectionReason}</div>
                        </div>
                        <div class="main-text">
                            For further clarification, please reach out to our support team.
                        </div>
                        <div style="text-align: center;">
                            <a href="${baseUrl}/contact" style="color: white!important" class="cta-button">Contact Support</a>
                        </div>
                        <div class="signature">
                            Thank you,<br>
                            <strong>${title} Team</strong>
                        </div>
                </div>
            </div>
        </body>
        </html>
    `;
};

exports.returnRequest = ({ baseUrl, name, orderNum, orderId }) => {
    return `
        <!DOCTYPE html>
        <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Order Cancellation - ${title}</title>
                <style>
                    body {
                        margin: 0;
                        padding: 0;
                        font-family: Arial, sans-serif;
                        background-color: #ffffff;
                        color: #333;
                    }
                    
                    .email-container {
                        max-width: 700px;
                        margin: 0 auto;
                        background-color: #ffffff;
                    }
                    
                    .header {
                        background: none;
                        padding: 30px 20px;
                        text-align: center;
                        color: #333;
                    }
                    
                    .logo {
                        font-size: 28px;
                        font-weight: bold;
                        margin-bottom: 10px;
                        color: #000;
                    }
                    
                    .content {
                        padding: 30px 20px;
                    }
                    
                    .greeting {
                        font-size: 14px;
                        font-weight: 600;
                        margin-bottom: 20px;
                        color: #333;
                    }
                    
                    .main-text {
                        font-size: 14px;
                        line-height: 1.6;
                        margin-bottom: 20px;
                        color: #333;
                    }
                    
                    .highlight {
                        font-weight: bold;
                        color: #000;
                    }
                    
                    .cta-button {
                        display: inline-block;
                        background: #000;
                        color: white;
                        padding: 10px 20px;
                        text-decoration: none;
                        border-radius: 5px;
                        font-weight: bold;
                        margin: 20px 0;
                        font-size: 14px;
                        transition: opacity 0.3s;
                    }
                    
                    .cta-button:hover {
                        opacity: 0.8;
                    }
                    
                    .warning-box {
                        background-color: #f8f9fa;
                        padding: 20px;
                        border-radius: 5px;
                        margin: 20px 0;
                        border-left: 4px solid #000;
                        font-size: 14px;
                    }
                    
                    .warning-box h3 {
                        margin-top: 0;
                        color: #333;
                        font-size: 14px;
                    }
                    
                    .footer {
                        background-color: #f8f9fa;
                        padding: 20px;
                        text-align: center;
                        color: #666;
                        font-size: 14px;
                    }
                    
                    .signature {
                        margin-top: 30px;
                        font-size: 14px;
                        color: #333;
                    }
                    .logo img {max-width: 200px;}
                    
                    @media (max-width: 480px) {
                        .email-container {
                            margin: 0 10px;
                        }
                        
                        .content {
                            padding: 20px 15px;
                        }
                        
                        .header {
                            padding: 20px 15px;
                        }
                        
                        .logo {
                            font-size: 24px;
                        }
                        
                        .greeting, .main-text, .signature {
                            font-size: 14px;
                        }
                        
                        .cta-button {
                            margin: 10px 0;
                            display: block;
                        }
                    }
                </style>
            </head>
            <body>
                <div class="email-container">
                    <div class="header">
                        <div class="logo"><img src="${logoUrl}" alt="${title}"></div>
                    </div>
                    
                <div class="content">
                        <div class="greeting">Hi ${name},</div>
                        <div class="main-text">
                            We've received your return request for order ID <span class="highlight">#${orderNum}</span>.
                        </div>
                        <div class="warning-box">
                            <h3>Next Steps:</h3>
                            <div>Our team will review your request and get back to you within <strong>2-3 business days</strong>.</div>
                        </div>
                        <div class="main-text">
                            You can track the return status in your account dashboard.
                        </div>
                        <div style="text-align: center;">
                            <a href="${baseUrl}/order-details?id=${orderId}" style="color: white!important" class="cta-button">View Return Status</a>
                        </div>
                        <div class="signature">
                            Warm regards,<br>
                            <strong>${title} Team</strong>
                        </div>
                    </div>
                </div>
            </body>
        </html>
    `;
};

exports.returnConfirm = ({ baseUrl, name, orderNum, refundDays, orderId }) => {
    return `
        <!DOCTYPE html>
        <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Order Cancellation - ${title}</title>
                <style>
                    body {
                        margin: 0;
                        padding: 0;
                        font-family: Arial, sans-serif;
                        background-color: #ffffff;
                        color: #333;
                    }
                    
                    .email-container {
                        max-width: 700px;
                        margin: 0 auto;
                        background-color: #ffffff;
                    }
                    
                    .header {
                        background: none;
                        padding: 30px 20px;
                        text-align: center;
                        color: #333;
                    }
                    
                    .logo {
                        font-size: 28px;
                        font-weight: bold;
                        margin-bottom: 10px;
                        color: #000;
                    }
                    
                    .content {
                        padding: 30px 20px;
                    }
                    
                    .greeting {
                        font-size: 14px;
                        font-weight: 600;
                        margin-bottom: 20px;
                        color: #333;
                    }
                    
                    .main-text {
                        font-size: 14px;
                        line-height: 1.6;
                        margin-bottom: 20px;
                        color: #333;
                    }
                    
                    .highlight {
                        font-weight: bold;
                        color: #000;
                    }
                    
                    .cta-button {
                        display: inline-block;
                        background: #000;
                        color: white;
                        padding: 10px 20px;
                        text-decoration: none;
                        border-radius: 5px;
                        font-weight: bold;
                        margin: 20px 0;
                        font-size: 14px;
                        transition: opacity 0.3s;
                    }
                    
                    .cta-button:hover {
                        opacity: 0.8;
                    }
                    
                    .warning-box {
                        background-color: #f8f9fa;
                        padding: 20px;
                        border-radius: 5px;
                        margin: 20px 0;
                        border-left: 4px solid #000;
                        font-size: 14px;
                    }
                    
                    .warning-box h3 {
                        margin-top: 0;
                        color: #333;
                        font-size: 14px;
                    }
                    
                    .footer {
                        background-color: #f8f9fa;
                        padding: 20px;
                        text-align: center;
                        color: #666;
                        font-size: 14px;
                    }
                    
                    .signature {
                        margin-top: 30px;
                        font-size: 14px;
                        color: #333;
                    }
                    .logo img {max-width: 200px;}
                    
                    @media (max-width: 480px) {
                        .email-container {
                            margin: 0 10px;
                        }
                        
                        .content {
                            padding: 20px 15px;
                        }
                        
                        .header {
                            padding: 20px 15px;
                        }
                        
                        .logo {
                            font-size: 24px;
                        }
                        
                        .greeting, .main-text, .signature {
                            font-size: 14px;
                        }
                        
                        .cta-button {
                            margin: 10px 0;
                            display: block;
                        }
                    }
                </style>
            </head>
            <body>
                <div class="email-container">
                    <div class="header">
                        <div class="logo"><img src="${logoUrl}" alt="${title}"></div>
                    </div>
                    
                
                    <div class="content">
                        <div class="greeting">Hi ${name},</div>
                        <div class="main-text">
                            Your return for order ID #<span class="highlight">${orderNum}</span> has been  confirmed and will be picked up.
                        </div>
                        <div class="warning-box">
                            <h3>Refund Timeline:</h3>
                            <div>The refund will be initiated shortly and should reflect in your original payment method or wallet (if payment was COD) within ${refundDays} business days."</div>
                        </div>
                        <div class="main-text">
                            Thank you for your patience.
                        </div>
                        <div class="signature">
                            Best wishes,<br>
                            <strong>${title} Team</strong>
                        </div>
                    </div>
                </div>
            </body>
        </html>
    `;
};

exports.refundProcessed = ({ baseUrl, name, orderNum, refundDays, walletAndOriginalSourceDiv }) => {
    return `
        <!DOCTYPE html>
        <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Order Cancellation - ${title}</title>
                <style>
                    body {
                        margin: 0;
                        padding: 0;
                        font-family: Arial, sans-serif;
                        background-color: #ffffff;
                        color: #333;
                    }
                    
                    .email-container {
                        max-width: 700px;
                        margin: 0 auto;
                        background-color: #ffffff;
                    }
                    
                    .header {
                        background: none;
                        padding: 30px 20px;
                        text-align: center;
                        color: #333;
                    }
                    
                    .logo {
                        font-size: 28px;
                        font-weight: bold;
                        margin-bottom: 10px;
                        color: #000;
                    }
                    
                    .content {
                        padding: 30px 20px;
                    }
                    
                    .greeting {
                        font-size: 14px;
                        font-weight: 600;
                        margin-bottom: 20px;
                        color: #333;
                    }
                    
                    .main-text {
                        font-size: 14px;
                        line-height: 1.6;
                        margin-bottom: 20px;
                        color: #333;
                    }
                    
                    .highlight {
                        font-weight: bold;
                        color: #000;
                    }
                    
                    .cta-button {
                        display: inline-block;
                        background: #000;
                        color: white;
                        padding: 10px 20px;
                        text-decoration: none;
                        border-radius: 5px;
                        font-weight: bold;
                        margin: 20px 0;
                        font-size: 14px;
                        transition: opacity 0.3s;
                    }
                    
                    .cta-button:hover {
                        opacity: 0.8;
                    }
                    
                    .warning-box {
                        background-color: #f8f9fa;
                        padding: 20px;
                        border-radius: 5px;
                        margin: 20px 0;
                        border-left: 4px solid #000;
                        font-size: 14px;
                    }
                    
                    .warning-box h3 {
                        margin-top: 0;
                        color: #333;
                        font-size: 14px;
                    }
                    
                    .footer {
                        background-color: #f8f9fa;
                        padding: 20px;
                        text-align: center;
                        color: #666;
                        font-size: 14px;
                    }
                    
                    .signature {
                        margin-top: 30px;
                        font-size: 14px;
                        color: #333;
                    }
                    .logo img {max-width: 200px;}
                    
                    @media (max-width: 480px) {
                        .email-container {
                            margin: 0 10px;
                        }
                        
                        .content {
                            padding: 20px 15px;
                        }
                        
                        .header {
                            padding: 20px 15px;
                        }
                        
                        .logo {
                            font-size: 24px;
                        }
                        
                        .greeting, .main-text, .signature {
                            font-size: 14px;
                        }
                        
                        .cta-button {
                            margin: 10px 0;
                            display: block;
                        }
                    }
                </style>
            </head>
            <body>
                <div class="email-container">
                    <div class="header">
                        <div class="logo"><img src="${logoUrl}" alt="${title}"></div>
                    </div>
            
                    <div class="content">
                        <div class="greeting">Hi ${name},</div>
                        <div class="main-text">
                            Your refund for order ID #<span class="highlight">${orderNum}</span> has been successfully processed.
                        </div>

                        ${walletAndOriginalSourceDiv}

                        <div class="main-text">
                            Please allow up to <strong>${refundDays} business days</strong> for it to reflect in your account.
                        </div>
                        <div class="signature">
                            Warm regards,<br>
                            <strong>${title} Team</strong>
                        </div>
                    </div>
                    
                    
                </div>
            </body>
        </html>
    `;
};

exports.orderShipped = ({ baseUrl, name, orderNum, orderId, courierName }) => {
    return `
        <!DOCTYPE html>
        <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Shipping Notification - ${title}</title>
                <style>
                    body {
                        margin: 0;
                        padding: 0;
                        font-family: Arial, sans-serif;
                        background-color: #ffffff;
                        color: #333;
                        font-size: 14px;
                    }
                    
                    .email-container {
                        max-width: 700px;
                        margin: 0 auto;
                        background-color: #ffffff;
                    }
                    
                    .header {
                        background: none;
                        padding: 30px 20px;
                        text-align: center;
                        color: #333;
                    }
                    
                    .logo {
                        font-size: 28px;
                        font-weight: bold;
                        margin-bottom: 10px;
                        color: #000;
                    }
                    .logo img {max-width: 200px;}
                    
                    .content {
                        padding: 30px 20px;
                    }
                    
                    .greeting {
                        font-size: 14px;
                        margin-bottom: 20px;
                        color: #333;
                    }
                    
                    .main-text {
                        font-size: 14px;
                        line-height: 1.6;
                        margin-bottom: 20px;
                        color: #333;
                    }
                    
                    .highlight {
                        font-weight: bold;
                        color: #000;
                    }
                    
                    .cta-button {
                        display: inline-block;
                        background: #000;
                        color: white;
                        padding: 10px 20px;
                        text-decoration: none;
                        border-radius: 5px;
                        font-weight: bold;
                        margin: 20px 0;
                        font-size: 14px;
                        transition: opacity 0.3s;
                    }
                    
                    .cta-button:hover {
                        opacity: 0.8;
                    }
                    
                    .shipping-info {
                        background-color: #f8f9fa;
                        padding: 20px;
                        border-radius: 5px;
                        margin: 20px 0;
                        border-left: 4px solid #000;
                        font-size: 14px;
                    }
                    
                    .shipping-info h3 {
                        font-size: 14px;
                        margin-top: 0;
                        color: #333;
                    }
                    
                    .order-details {
                        margin: 10px 0;
                        font-size: 14px;
                        color: #666;
                        line-height: 24px;
                    }
                    
                    .footer {
                        background-color: #f8f9fa;
                        padding: 20px;
                        text-align: center;
                        color: #666;
                        font-size: 14px;
                    }
                    
                    .signature {
                        margin-top: 30px;
                        font-size: 14px;
                        color: #333;
                    }
                    
                    .emoji {
                        font-size: 20px;
                        margin-right: 5px;
                    }
                    
                    @media (max-width: 480px) {
                        .email-container {
                            margin: 0 10px;
                        }
                        
                        .content {
                            padding: 20px 15px;
                        }
                        
                        .header {
                            padding: 20px 15px;
                        }
                        
                        .logo {
                            font-size: 24px;
                        }
                        
                        .greeting, .main-text, .signature {
                            font-size: 14px;
                        }
                    }
                </style>
            </head>
            <body>
                <div class="email-container">
                    <div class="header">
                        <div class="logo"><img src="${logoUrl}" alt="${title}"></div>
                    </div>
                    
                    <div class="content">
                        <div class="greeting">Hi ${name},</div>
                        
                        <div class="main-text">
                            Great news! Your order #<span class="highlight">${orderNum}</span> has been dispatched and is now on its way to you. <span class="emoji">🚚</span>
                        </div>
                        
                        <div class="shipping-info">
                            <h3>🚚 Shipping Details:</h3>
                            <div class="order-details">
                                <strong>Courier:</strong> ${courierName}<br>
                                <strong>Estimated Delivery:</strong> 7-8 Days
                            </div>
                        </div>
                        
                        <div style="text-align: center;">
                            <a href="${baseUrl}" style="color: white!important" class="cta-button">
                                Track Your Shipment
                            </a>
                        </div>
                        
                        <div class="main-text" style="margin-top: 20px;">
                            We hope you love your purchase! Let us know if you have any questions.
                        </div>
                        
                        <div class="signature">
                            Warm regards,<br>
                            <strong>${title} Team</strong>
                        </div>
                    </div>
                </div>
            </body>
        </html>
    `;
};

exports.orderDelivered = ({ baseUrl, name, orderNum, orderId }) => {
    return `
        <!DOCTYPE html>
        <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Order Delivered - ${title}</title>
                <style>
                    body {
                        margin: 0;
                        padding: 0;
                        font-family: Arial, sans-serif;
                        background-color: #ffffff;
                        color: #333;
                    }
                    
                    .email-container {
                        max-width: 700px;
                        margin: 0 auto;
                        background-color: #ffffff;
                    }
                    
                    .header {
                        background: none;
                        padding: 30px 20px;
                        text-align: center;
                        color: #333;
                    }
                    
                    .logo {
                        font-size: 28px;
                        font-weight: bold;
                        margin-bottom: 10px;
                        color: #000;
                    }
                    
                    .content {
                        padding: 30px 20px;
                    }
                    
                    .greeting {
                        font-size: 14px;
                        font-weight: 600;
                        margin-bottom: 20px;
                        color: #333;
                    }
                    
                    .main-text {
                        font-size: 14px;
                        line-height: 1.6;
                        margin-bottom: 20px;
                        color: #333;
                    }
                    
                    .highlight {
                        font-weight: bold;
                        color: #000;
                    }
                    
                    .cta-button {
                        display: inline-block;
                        background: #000;
                        color: white;
                        padding: 10px 20px;
                        text-decoration: none;
                        border-radius: 5px;
                        font-weight: bold;
                        margin: 20px 0;
                        font-size: 14px;
                        transition: opacity 0.3s;
                    }
                    
                    .cta-button:hover {
                        opacity: 0.8;
                    }
                    
                    .warning-box {
                        background-color: #f8f9fa;
                        padding: 20px;
                        border-radius: 5px;
                        margin: 20px 0;
                        border-left: 4px solid #000;
                        font-size: 14px;
                    }
                    
                    .warning-box h3 {
                        margin-top: 0;
                        color: #333;
                        font-size: 15px;
                    }
                    
                    .footer {
                        background-color: #f8f9fa;
                        padding: 20px;
                        text-align: center;
                        color: #666;
                        font-size: 14px;
                    }
                    
                    .signature {
                        margin-top: 30px;
                        font-size: 14px;
                        color: #333;
                    }
                    .logo img {max-width: 200px;}
                    
                    @media (max-width: 480px) {
                        .email-container {
                            margin: 0 10px;
                        }
                        
                        .content {
                            padding: 20px 15px;
                        }
                        
                        .header {
                            padding: 20px 15px;
                        }
                        
                        .logo {
                            font-size: 24px;
                        }
                        
                        .greeting, .main-text, .signature {
                            font-size: 14px;
                        }
                        
                        .cta-button {
                            margin: 10px 0;
                            display: block;
                        }
                    }
                </style>
            </head>
            <body>
                <div class="email-container">
                    <div class="header">
                        <div class="logo"><img src="${logoUrl}" alt="${title}"></div>
                    </div>
                    
                    <div class="content">
                        <div class="greeting">Hi ${name},</div>
                        
                        <div class="main-text">
                            Your order #<span class="highlight">${orderNum}</span> has been successfully delivered to your address. We hope you love what you received! <span class="emoji">❤️</span>
                        </div>
                        
                        <div class="success-box">
                            <p class="main-text">We'd love to hear your feedback:</p>
                            <div style="text-align: center;">
                                <a href="${baseUrl}/order-details?id=${orderId}" style="color: white!important" class="cta-button">
                                    Leave a Review
                                </a>
                            </div>
                        </div>
                        
                        <div class="main-text" style="margin-top: 20px;">
                            If you have any issues or need help, feel free to contact our support team at <a href="mailto:truebuymartlimited@gmail.com" class="link">truebuymartlimited@gmail.com</a>.
                        </div>
                        
                        <div class="main-text">
                            Thank you for shopping with us!
                        </div>
                        
                        <div class="signature">
                            Cheers,<br>
                            <strong>${title} Team</strong>
                        </div>
                    </div>
                </div>
            </body>
        </html>
    `;
};

exports.verificationOtp = ({ baseUrl, otp, expiry }) => {
    return `
        <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Order Cancellation - ${title}</title>
                <style>
                    body {
                        margin: 0;
                        padding: 0;
                        font-family: Arial, sans-serif;
                        background-color: #ffffff;
                        color: #333;
                    }
                    
                    .email-container {
                        max-width: 700px;
                        margin: 0 auto;
                        background-color: #ffffff;
                    }
                    
                    .header {
                        background: none;
                        padding: 30px 20px;
                        text-align: center;
                        color: #333;
                    }
                    
                    .logo {
                        font-size: 28px;
                        font-weight: bold;
                        margin-bottom: 10px;
                        color: #000;
                    }
                    
                    .content {
                        padding: 30px 20px;
                    }
                    
                    .greeting {
                        font-size: 14px;
                        font-weight: 600;
                        margin-bottom: 20px;
                        color: #333;
                    }
                    
                    .main-text {
                        font-size: 14px;
                        line-height: 1.6;
                        margin-bottom: 20px;
                        color: #333;
                    }
                    
                    .highlight {
                        font-weight: bold;
                        color: #000;
                    }
                    
                    .cta-button {
                        display: inline-block;
                        background: #000;
                        color: white;
                        padding: 10px 20px;
                        text-decoration: none;
                        border-radius: 5px;
                        font-weight: bold;
                        margin: 20px 0;
                        font-size: 14px;
                        transition: opacity 0.3s;
                    }
                    
                    .cta-button:hover {
                        opacity: 0.8;
                    }
                    
                    .warning-box {
                        background-color: #f8f9fa;
                        padding: 20px;
                        border-radius: 5px;
                        margin: 20px 0;
                        border-left: 4px solid #000;
                        font-size: 14px;
                    }
                    
                    .warning-box h3 {
                        margin-top: 0;
                        color: #333;
                        font-size: 14px;
                    }
                    
                    .footer {
                        background-color: #f8f9fa;
                        padding: 20px;
                        text-align: center;
                        color: #666;
                        font-size: 14px;
                    }
                    
                    .signature {
                        margin-top: 30px;
                        font-size: 14px;
                        color: #333;
                    }
                    .logo img {max-width: 200px;}
                    
                    @media (max-width: 480px) {
                        .email-container {
                            margin: 0 10px;
                        }
                        
                        .content {
                            padding: 20px 15px;
                        }
                        
                        .header {
                            padding: 20px 15px;
                        }
                        
                        .logo {
                            font-size: 24px;
                        }
                        
                        .greeting, .main-text, .signature {
                            font-size: 14px;
                        }
                        
                        .cta-button {
                            margin: 10px 0;
                            display: block;
                        }
                    }
                </style>
            </head>
            <body>
                <div class="email-container">
                    <div class="header">
                        <div class="logo"><img src="${logoUrl}" alt="${title}"></div>
                    </div>
                    
                <div class="content">
                        <div class="greeting">Hi!,</div>
                        <div class="main-text">
                            Your verification code is:
                            <span class="highlight" style="font-size: 16px; margin-top: 10px;">${otp}</span>
                        </div>
                        <div class="warning-box">
                            <h3>Security Tip:</h3>
                            <div>Do not share this code with anyone. It expires in <strong>${expiry} minutes</strong>.</div>
                        </div>
                        <div class="main-text">
                            If you didn’t request this, please ignore this email.
                        </div>
                        <div class="signature">
                            Warm regards,<br>
                            <strong>${title} Team</strong>
                        </div>
                    </div>
                </div>
            </body>
        </html>
    `;
};

exports.orderPlacedAdmin = ({ baseUrl, name, products, subTotal, shippingCharge, totalAmount, paymentStatus, paymentMode, orderId, orderNum, couponDiscount, tax }) => {
    return `
    <!DOCTYPE html>
    <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>New Order Received - ${title}</title>
            <style>
                body {
                    margin: 0;
                    padding: 0;
                    font-family: Arial, sans-serif;
                    background-color: #ffffff;
                    color: #000000;
                }
                .email-container {
                    max-width: 750px;
                    margin: 0 auto;
                    background-color: #ffffff;
                }
                .header {
                    padding: 30px 20px;
                    text-align: center;
                    color: #333;
                }
                .logo img {
                    max-width: 200px;
                }
                .content {
                    padding: 30px 20px;
                }
                .greeting {margin-bottom: 20px;}
                .greeting, .main-text, .signature {
                    font-size: 14px;
                    color: #333;
                }
                .main-text {
                    line-height: 1.6;
                    margin-bottom: 20px;
                }
                .highlight {
                    font-weight: bold;
                    color: #000;
                }
                .cta-button {
                    display: inline-block;
                    background: #000;
                    color: white;
                    padding: 10px 20px;
                    text-decoration: none;
                    border-radius: 5px;
                    font-weight: bold;
                    margin: 20px 0;
                }
                .order-summary {
                    margin: 20px 0;
                    font-size: 14px;
                }
                .order-summary h3 {
                    margin-bottom: 10px;
                }
                .order-summary table {
                    width: 100%;
                    border-collapse: collapse;
                    border: 1px solid #ccc;
                    font-size: 14px;
                }
                .order-summary table .variant{font-size: 12px; margin: 5px 0 0;}
                .order-summary th, .order-summary td {
                    border: 1px solid #ccc;
                    text-align: left;
                    padding: 10px 10px;
                    vertical-align: top;
                }
                .order-summary th {
                    font-size: 13px;
                    color: #343434;
                    background-color: #ddd;
                }
                .order-summary .total-row td {
                    font-weight: bold;
                    background-color: #fff;
                }
                .footer {
                    background-color: #f8f9fa;
                    padding: 20px;
                    text-align: center;
                    color: #666;
                    font-size: 14px;
                }
            </style>
        </head>
        <body>
            <div class="email-container">
                <div class="header">
                    <div class="logo">
                        <img src="${logoUrl}" alt="${title}">
                    </div>
                </div>

                <div class="content">
                    <div class="greeting">Hi Admin,</div>
                    <div class="main-text">
                        A new order #<span class="highlight">${orderNum}</span> has been placed by ${name}.
                    </div>

                    <div class="order-summary">
                        <h3>Order Summary</h3>
                        <table>
                            <tr>
                                <th>S.NO.</th>
                                <th>ITEM</th>
                                <th style="width: 100px;">PRICE</th>
                                <th>QTY</th>
                                <th style="width: 100px;">TOTAL PRICE</th>
                            </tr>

                            ${String(products).replaceAll(",", " ")}

                            <tr>
                                <td colspan="4" style="text-align: right;">
                                    <p>Sub Total</p>
                                    <p>Coupon Discount</p>
                                    <p>Tax</p>
                                    <p>Shipping Charge</p>
                                </td>
                                <td>
                                    <p>₹ ${formatNumberWithCommas(subTotal)}</p>
                                    <p>₹ ${formatNumberWithCommas(couponDiscount)}</p>
                                    <p>₹ ${formatNumberWithCommas(tax)}</p>
                                    <p>₹ ${formatNumberWithCommas(shippingCharge)}</p>
                                </td>
                            </tr>

                            <tr class="total-row">
                                <td colspan="4" style="text-align: right;">Total Amount </td>
                                <td>₹ ${formatNumberWithCommas(totalAmount)}</td>
                            </tr>
                            <tr>
                                <td colspan="5">
                                    <span style="margin-right: 10px;">Payment Type: <strong>${paymentStatus}</strong></span> 
                                    <span style="margin-right: 10px;">Payment Mode: <strong>${paymentMode}</strong></span> 
                                </td>
                            </tr>
                            
                        </table>
                    </div>

                    <div class="signature">
                        Best regards,<br>
                        <strong>${title} System</strong>
                    </div>
                </div>
            </div>
        </body>
    </html>
    `
};

exports.orderDeliveredAdmin = ({ baseUrl, orderNum, orderId, name }) => {
    return `
        <!DOCTYPE html>
        <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Order Delivered - ${title}</title>
                <style>
                    body {
                        margin: 0;
                        padding: 0;
                        font-family: Arial, sans-serif;
                        background-color: #ffffff;
                        color: #333;
                    }
                    
                    .email-container {
                        max-width: 700px;
                        margin: 0 auto;
                        background-color: #ffffff;
                    }
                    
                    .header {
                        background: none;
                        padding: 30px 20px;
                        text-align: center;
                        color: #333;
                    }
                    
                    .logo {
                        font-size: 28px;
                        font-weight: bold;
                        margin-bottom: 10px;
                        color: #000;
                    }
                    
                    .content {
                        padding: 30px 20px;
                    }
                    
                    .greeting {
                        font-size: 14px;
                        font-weight: 600;
                        margin-bottom: 20px;
                        color: #333;
                    }
                    
                    .main-text {
                        font-size: 14px;
                        line-height: 1.6;
                        margin-bottom: 20px;
                        color: #333;
                    }
                    
                    .highlight {
                        font-weight: bold;
                        color: #000;
                    }
                    
                    .cta-button {
                        display: inline-block;
                        background: #000;
                        color: white;
                        padding: 10px 20px;
                        text-decoration: none;
                        border-radius: 5px;
                        font-weight: bold;
                        margin: 20px 0;
                        font-size: 14px;
                        transition: opacity 0.3s;
                    }
                    
                    .cta-button:hover {
                        opacity: 0.8;
                    }
                    
                    .success-box {
                        background-color: #f8f9fa;
                        padding: 20px;
                        border-radius: 5px;
                        margin: 20px 0;
                        border-left: 4px solid #000;
                        font-size: 14px;
                    }
                    
                    .success-box h3 {
                        margin-top: 0;
                        color: #333;
                        font-size: 15px;
                    }
                    
                    .footer {
                        background-color: #f8f9fa;
                        padding: 20px;
                        text-align: center;
                        color: #666;
                        font-size: 14px;
                    }
                    
                    .signature {
                        margin-top: 30px;
                        font-size: 14px;
                        color: #333;
                    }
                    .logo img {max-width: 200px;}
                    
                    @media (max-width: 480px) {
                        .email-container {
                            margin: 0 10px;
                        }
                        
                        .content {
                            padding: 20px 15px;
                        }
                        
                        .header {
                            padding: 20px 15px;
                        }
                        
                        .logo {
                            font-size: 24px;
                        }
                        
                        .greeting, .main-text, .signature {
                            font-size: 14px;
                        }
                        
                        .cta-button {
                            margin: 10px 0;
                            display: block;
                        }
                    }
                </style>
            </head>
            <body>
                <div class="email-container">
                    <div class="header">
                        <div class="logo"><img src="${logoUrl}" alt="${title}"></div>
                    </div>
                    
                    <div class="content">
                        <div class="greeting">Hi Admin,</div>
                        
                        <div class="main-text">
                            Order #<span class="highlight">${orderNum}</span> for customer ${name} has been successfully delivered. <span class="emoji">✅</span>
                        </div>
                        
                        <div class="main-text" style="margin-top: 20px;">
                            You can view the full order details in the admin dashboard.
                        </div>
                        
                        <div class="signature">
                            Cheers,<br>
                            <strong>${title} System</strong>
                        </div>
                    </div>
                </div>
            </body>
        </html>
    `;
};
