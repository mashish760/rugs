exports.orderPlacedMessage = (name) => {
    return `Hi ${name}, your TrueBuy Mart Order is placed successfully. Thank You for Shopping with Us.`
};

exports.orderConfirmedMessage = (name, orderNo) => {
    return `Hi ${name}, your TrueBuy Mart Order with ID ${orderNo} is confirmed. Thank You for Shopping with Us.`
};

exports.orderRejectedMessage = (name, orderNo, reason) => {
    return `Hi ${name}, we're sorry to inform you that order ID ${orderNo}, can't be fulfilled due to ${reason}. Thank you for understanding. Team- TrueBuy Mart`
};

exports.orderShippedMessage = (name, orderNo) => {
    return `Hi ${name}, your TrueBuy Mart Order with ID ${orderNo} is shipped. Thank You for Shopping with Us.`
};

exports.orderDeliveredMessage = (name, orderNo) => {
    return `Hi ${name}, your TrueBuy Mart Order with ID ${orderNo} is delivered successfully. Thank You for Shopping with Us.`
};

exports.returnPickedUpMessage = (name, orderNo) => {
    return `Hi ${name}, your TrueBuy Mart Order with ID ${orderNo} is picked up for return. Thank You for Shopping with Us.`
};

exports.returnConfirmedMessage = (name, orderNo) => {
    return `Hi ${name}, your TrueBuy Mart Order with ID ${orderNo} is confirmed for return. Thank You for Shopping with Us.`
};

exports.orderPlacedAdminMessage = (name, orderNo) => {
    return `Hi Admin, a new TrueBuy Mart order #${orderNo} has been placed ${name ? `by ${name}` : ""}.`;
};

exports.orderDeliveredAdminMessage = (name, orderNo) => {
    return `Hi Admin, TrueBuy Mart order #${orderNo} for customer ${name ? name : ""} has been successfully delivered.`;
};
