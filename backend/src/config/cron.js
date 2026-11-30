const cron = require("node-cron");
const Order = require("../models/orderModel.js");
const { Op } = require("sequelize");
const Return = require("../models/returnModel.js");
const { trackDeliveryManual } = require("../services/Admin/orderService.js");

// Runs everyday at 1pm and 10pm
cron.schedule("0 13,22 * * *", async () => {
    try {
        console.log("Cron running");
        const orders = await Order.findAll({
            order_status: { [Op.notIn]: ["pending", "cancelled", "rejected", "failed", "delivered", "returned"] },
            raw: true
        });
    
        const returns = await Return.findAll({
            where: {
                request_status: "Confirmed",
                shipment_status: { [Op.ne]: "Returned" }
            },
            raw: true
        });
    
        const orderIds = orders.map(order => order.id);
        const returnIds = returns.map(row => row.id);
    
        for (const orderId of orderIds) await trackDeliveryManual({ id: orderId, type: "Order"});
        for (const returnId of returnIds) await trackDeliveryManual({ id: returnId, type: "Return"});
    } catch (err) {
        
    }
});