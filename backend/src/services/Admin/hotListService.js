const { fn, col, Op } = require("sequelize");
const HotList = require("../../models/hotList.js");

exports.store = async (name) => {
    try {
        const hotListExists = await HotList.findOne({ where: { name } });
        if (hotListExists) {
            return {
                status: false,
                statusCode: 400,
                message: `${name} already exists in hot list!`,
                data: {}
            }
        }

        const hotList = await HotList.create({ name });

        return {
            status: true,
            statusCode: 200,
            message: "Hot list saved Successfully.",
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

exports.update = async (data) => {
    try {
        const hotListId = data.id;
        const name = data.name;

        const hotList = await HotList.findByPk(hotListId);
        if (!hotList) {
            return {
                status: false,
                statusCode: 400,
                message: `No data found!`,
                data: {}
            };
        }

        const nameExists = await HotList.findOne({ where: { name, id: { [Op.not]: hotListId } } });
        if (nameExists) {
            return {
                status: false,
                statusCode: 400,
                message: `${name} already exists in hot list!`,
                data: {}
            }
        }

        await hotList.update({ name });

        return {
            status: true,
            statusCode: 200,
            message: "Hot list saved Successfully.",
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

exports.list = async () => {
    try {
        // Fetch feature groups
        const hotLists = await HotList.findAll({
            raw: true,
        });

        return {
            status: true,
            statusCode: 200,
            message: "Hot Lists fetched successfully!",
            data: hotLists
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

exports.delete = async ({ id }) => {
    try {
        const deletedRows = await HotList.destroy({
            where: { id },
        });

        if (deletedRows == 0) {
            return {
                status: true,
                statusCode: 200,
                message: "Hot List not found or already deleted!",
                data: [],
            };
        }

        return {
            status: true,
            statusCode: 200,
            message: "Hot List deleted successfully!",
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
