const { fn, col, Op, Sequelize } = require("sequelize");
const WalletTransaction = require("../../models/walletTransactionModel.js");
const User = require("../../models/userModel.js");
const Order = require("../../models/orderModel.js");

exports.store = async (data, transaction=null) => {
    try {
        // console.log("data:", data)
        const user = await User.findByPk(data.user_id, { attributes: ["id", "wallet"] });
        if (!user) {
            return {
                status: false,
                statusCode: 400,
                message: "User ID not found!",
                data: {}
            };
        }
        const walletTransaction = await WalletTransaction.create(data, { transaction });

        const newBalance = 
            data.type == "Deposit" ||
            data.type == "Refund" ||
            data.type == "Loyalty Points: Added"
                ? parseFloat(user.wallet) + data.amount
                : parseFloat(user.wallet) - data.amount

        await User.update({ wallet: newBalance }, {
            where: { id: data.user_id },
            transaction
        });

        return {
            status: true,
            statusCode: 200,
            message: "Data saved successfully.",
            data: {}
        };
    } catch (err) {
        console.log(err);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong while saving data!",
            data: {}
        };
    }
};

exports.update = async ({data, walletTransactionId}) => {
    try {
        const user = await User.findByPk(data.user_id);
        if (!user) {
            return {
                status: false,
                statusCode: 400,
                message: "User ID not found!",
                data: {}
            };
        }

        const walletTransaction = await WalletTransaction.findByPk(walletTransactionId);
        if (!walletTransaction) {
            return {
                status: false,
                statusCode: 400,
                message: `Wallet transaction not found!`,
                data: {}
            };
        }

        await walletTransaction.update(data);

        return {
            status: true,
            statusCode: 200,
            message: "Data saved Successfully.",
            data: {}
        };
    } catch (err) {
        console.log(err);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong while saving data!",
            data: {}
        };
    }
};

// exports.list = async ({userId,search}) => {
//     try {
//         const includeClause = {
//             model: User,
//             attributes: ["id", [fn("concat", col("first_name"), " ", col("last_name")), "name"]],
//         };

//         const where = {};
//         if (userId) {
//             where.user_id = userId;
//         }

//         // Fetch feature groups
//         const walletTransactions = await WalletTransaction.findAll({
//             where,
//             include: includeClause,
//             raw: true,
//         });

//         // console.log("walletTransactions:", walletTransactions) 
//         const userBalances = walletTransactions.reduce((acc, transaction) => {
//             const userId = transaction['user.id'];
//             const userName = transaction['user.name'];
//             const amount = parseFloat(transaction.amount); // Convert string amount to number
//             const type = transaction.type;

//             // Initialize user in accumulator if not present
//             if (!acc[userId]) {
//                 acc[userId] = {
//                 user_id: userId,
//                 user_name: userName,
//                 deposits: 0,
//                 refunds: 0,
//                 withdrawals: 0,
//                 deductions: 0,
//                 balance: 0
//                 };
//             }

//             // Update transaction type totals and balance
//             if (type === 'Deposit') {
//                 acc[userId].deposits += amount;
//                 acc[userId].balance += amount;
//             } else if (type === 'Refund') {
//                 acc[userId].refunds += amount;
//                 acc[userId].balance += amount;
//             } else if (type === 'Withdrawal') {
//                 acc[userId].withdrawals += amount;
//                 acc[userId].balance -= amount;
//             } else if (type === 'Deduction') {
//                 acc[userId].deductions += amount;
//                 acc[userId].balance -= amount;
//             }

//             return acc;
//         }, {});

//         // Convert to array and format the output
//         const result = Object.values(userBalances).map(user => ({
//             user_id: user.user_id,
//             user_name: user.user_name,
//             deposits: user.deposits.toFixed(2),
//             refunds: user.refunds.toFixed(2),
//             withdrawals: user.withdrawals.toFixed(2),
//             deductions: user.deductions.toFixed(2),
//             balance: user.balance.toFixed(2)
//         }));

//         return {
//             status: true,
//             statusCode: 200,
//             message: "Data fetched successfully!",
//             data: result
//         };
//     } catch (err) {
//         console.error(err);
//         return {
//             status: false,
//             statusCode: 500,
//             message: "Something went wrong while fetching data.",
//             data: [],
//         };
//     }
// };

exports.list = async ({ userId, search }) => {
    try {
        const includeClause = {
            model: User,
            attributes: ["id", [fn("concat", col("first_name"), " ", col("last_name")), "name"]],
            where: {} // Add where clause for user model
        };

        const where = {};
        if (userId) {
            where.user_id = userId;
        }

        // Add search condition if search parameter is provided
        if (search) {
            includeClause.where = {
                [Op.or]: [
                    { first_name: { [Op.like]: `%${search}%` } },
                    { last_name: { [Op.like]: `%${search}%` } },
                    // Alternative way to search concatenated name
                    Sequelize.where(
                        Sequelize.fn('concat', Sequelize.col('first_name'), ' ', Sequelize.col('last_name')),
                        { [Op.like]: `%${search}%` }
                    )
                ]
            };
        }

        // Fetch wallet transactions
        const walletTransactions = await WalletTransaction.findAll({
            where,
            include: includeClause,
            raw: true,
        });

        const userBalances = walletTransactions.reduce((acc, transaction) => {
            const userId = transaction['user.id'];
            const userName = transaction['user.name'];
            const amount = parseFloat(transaction.amount);
            const type = transaction.type;

            if (!acc[userId]) {
                acc[userId] = {
                    user_id: userId,
                    user_name: userName,
                    deposits: 0,
                    refunds: 0,
                    withdrawals: 0,
                    deductions: 0,
                    balance: 0
                };
            }

            if (type === 'Deposit') {
                acc[userId].deposits += amount;
                acc[userId].balance += amount;
            } else if (type === 'Refund') {
                acc[userId].refunds += amount;
                acc[userId].balance += amount;
            } else if (type === 'Withdrawal') {
                acc[userId].withdrawals += amount;
                acc[userId].balance -= amount;
            } else if (type === 'Deduction') {
                acc[userId].deductions += amount;
                acc[userId].balance -= amount;
            } else if (type === 'Loyalty Points: Added') {
                acc[userId].loyaltyPointsAdded += amount;
                acc[userId].balance += amount;
            } else if (type === 'Loyalty Points: Redeemed') {
                acc[userId].loyaltyPointsRedeemed += amount;
                acc[userId].balance -= amount;
            } else if (type === 'Loyalty Points: Returned') {
                acc[userId].loyaltyPointsReturned += amount;
                acc[userId].balance -= amount;
            } else if (type === 'Loyalty Points: Cancelled') {
                acc[userId].loyaltyPointsCancelled += amount;
                acc[userId].balance -= amount;
            }

            return acc;
        }, {});

        const result = Object.values(userBalances).map(user => ({
            user_id: user.user_id,
            user_name: user.user_name,
            deposits: user.deposits.toFixed(2),
            refunds: user.refunds.toFixed(2),
            withdrawals: user.withdrawals.toFixed(2),
            deductions: user.deductions.toFixed(2),
            loyaltyPointsAdded: user.loyaltyPointsAdded?.toFixed(2),
            loyaltyPointsRedeemed: user.loyaltyPointsRedeemed?.toFixed(2),
            loyaltyPointsReturned: user.loyaltyPointsReturned?.toFixed(2),
            loyaltyPointsCancelled: user.loyaltyPointsCancelled?.toFixed(2),
            balance: user.balance?.toFixed(2)
        }));

        return {
            status: true,
            statusCode: 200,
            message: "Data fetched successfully!",
            data: result
        };
    } catch (err) {
        console.error(err);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong while fetching data.",
            data: [],
        };
    }
};

exports.transactions = async ({ userId }) => {
    try {
        /// Fetch wallet transactions in ascending order by created_at
        const walletTransactions = await WalletTransaction.findAll({
            where: { user_id: userId },
            include: {
                model: User,
                attributes: ["id", [fn("concat", col("first_name"), " ", col("last_name")), "name"]]
            },
            raw: true,
            order: [["created_at", "ASC"]] // Order by created_at ascending for correct balance calculation
        });

        // Calculate running balance
        let balance = 0;
        let usedAmount = 0;
        const statement = walletTransactions.map(transaction => {
            const amount = parseFloat(transaction.amount); // Convert string amount to number
            const type = transaction.type;

            if (type === 'Deposit' || type === 'Refund' || type === 'Loyalty Points: Added') {
                balance += amount;
            } else if (type === 'Withdrawal' || type === 'Deduction' || type === 'Loyalty Points: Redeemed' || type === 'Loyalty Points: Cancelled' || type === 'Loyalty Points: Returned') {
                balance -= amount;
                usedAmount += amount;
            }

            return {
                id: transaction.id,
                user_id: transaction.user_id,
                user_name: transaction['user.name'],
                type: transaction.type,
                amount: amount.toFixed(2),
                date: transaction.date,
                created_at: transaction.created_at,
                balance: balance.toFixed(2)
            };
        });

        const reversedStatement = statement.reverse();

        return {
            status: true,
            statusCode: 200,
            message: "Data fetched successfully!",
            data: {transactions: reversedStatement, balance, usedAmount}
        };
    } catch (err) {
        console.error(err);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong while fetching data.",
            data: [],
        };
    }
};

exports.getUserBalance = async ({ userId }) => {
    try {
        const transactions = await WalletTransaction.findAll({
            where: { user_id: userId },
            attributes: ["type", "amount"]
        });

        let balance = 0;

        for (const txn of transactions) {
            const amount = parseFloat(txn.amount);
            switch (txn.type) {
                case "Deposit":
                case "Refund":
                case "Loyalty Points: Added":
                    balance += amount;
                    break;
                case "Withdrawal":
                case "Deduction":
                case "Loyalty Points: Redeemed":
                case "Loyalty Points: Cancelled":
                case "Loyalty Points: Returned":
                    balance -= amount;
                    break;
            }
        }

        return {
            status: true,
            statusCode: 200,
            message: "Balance calculated successfully!",
            data: { balance: balance.toFixed(2) }
        };
    } catch (error) {
        console.error(error);
        return {
            status: false,
            statusCode: 500,
            message: "Failed to calculate balance.",
            data: { balance: "0.00" }
        };
    }
};

exports.delete = async ({ id }) => {
    try {
        const deletedRows = await WalletTransaction.destroy({
            where: { id },
        });

        if (deletedRows == 0) {
            return {
                status: true,
                statusCode: 200,
                message: "Data not found or already deleted!",
                data: [],
            };
        }

        return {
            status: true,
            statusCode: 200,
            message: "Wallet Transaction deleted successfully!",
            data: {}
        };
    } catch (err) {
        console.error(err);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong while fetching data.",
            data: [],
        };
    }
};
