const { Op } = require("sequelize");
const Warehouse = require("../../models/warehouseModel");
const City = require("../../models/cityModel");
const State = require("../../models/stateModel");
const Country = require("../../models/countryModel");
const { getAuthTokenForShipment } = require("./orderService");
const { default: axios } = require("axios");

exports.store = async (data) => {
    try {
        const existingName = await Warehouse.findOne({
            where: { name: data.name },
            attributes: [ "id"]
        });

        if (existingName) {
            return {
                status: true,
                statusCode: 400,
                message: "Warehouse name already exists!",
                data: {}
            };
        }

        const city = await City.findByPk( data.city, { attributes: ["name"], raw: true } );
        if ( !city ) {
            return {
                status: false,
                statusCode: 400,
                message: "Invalid City ID!",
                data: {}
            };
        }
        data.city = city.name;

        const state = await State.findByPk( data.state, { attributes: ["name"], raw: true } );
        if ( !state ) {
            return {
                status: false,
                statusCode: 400,
                message: "Invalid State ID!",
                data: {}
            };
        }
        data.state = state.name;

        if (data.country) {
            const country = await Country.findByPk( data.country, { attributes: ["name"], raw: true } );
            if ( !country ) {
                return {
                    status: false,
                    statusCode: 400,
                    message: "Invalid Country ID!",
                    data: {}
                };
            }
            data.country = country.name;
        } else {
            data.country = "India"
        }

        // --- CREATE ADDRESS IN SHIPROCKET ---
        const shiprocketData = {
            name: data.name,
            address: data.address,
            city: data.city,
            state: data.state,
            country: data.country,
            pincode: data.pincode,
            phone: data.phone,
        };

        const shipResp = await createAddressInShiprocket(shiprocketData);
        data.shiprocket_address_id = shipResp.address_id;

        const warehouse = await Warehouse.create(data);

        return {
            status: true,
            statusCode: 200,
            message: "Warehouse created successfully.",
            data: {}
        };
    } catch (err) {
        console.log(err);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong during creation.",
            data: {}
        };
    }
};

exports.update = async ({ data, warehouseId }) => {
    try {
        const id = warehouseId;
        // console.log("id:", id)
        const warehouse = await Warehouse.findByPk(id);
        if (!warehouse) {
            return {
                status: true,
                statusCode: 400,
                message: "Data not found!",
                data: {}
            };
        }

        const existingName = await Warehouse.findOne({
            where: {
                name: data.name,
                id: { [Op.ne]: id }
            }
        });

        if (existingName) {
            return {
                status: false,
                statusCode: 400,
                message: `Warehouse name already exists!`,
                data: {}
            };
        }

        const city = await City.findByPk( data.city, { attributes: ["name"], raw: true } );
        if ( !city ) {
            return {
                status: false,
                statusCode: 400,
                message: "Invalid City ID!",
                data: {}
            };
        }
        data.city = city.name;
        // console.log("data.state:",data.statestate)

        const state = await State.findByPk( data.state, { attributes: ["name"], raw: true } );
        // console.log("state:", state)
        if ( !state ) {
            return {
                status: false,
                statusCode: 400,
                message: "Invalid State ID!",
                data: {}
            };
        }
        data.state = state.name;

        if (data.country) {
            const country = await Country.findByPk( data.country, { attributes: ["name"], raw: true } );
            if ( !country ) {
                return {
                    status: false,
                    statusCode: 400,
                    message: "Invalid Country ID!",
                    data: {}
                };
            }
            data.country = country.name;
        }

        // --- UPDATE SHIPROCKET ADDRESS ---
        if (warehouse.shiprocket_address_id) {
            const shiprocketData = {
                name: data.name,
                address: data.address,
                city: data.city,
                state: data.state,
                country: data.country,
                pincode: data.pincode,
                phone: data.phone,
            };
            await updateAddressInShiprocket(warehouse.shiprocket_address_id, shiprocketData);
        }

        await warehouse.update(data);

        return {
            status: true,
            statusCode: 200,
            message: "Data updated successfully",
            data: {}
        };
    } catch (err) {
        console.log(err);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong during updation",
            data: {}
        };
    }
};

// exports.list = async ({ page, pageSize, id }) => {
//     try {
//         let whereClause = {};
//         if ( id ) whereClause.id = id;

//         const { rows: warehouses, count} = await Warehouse.findAndCountAll({
//             where: whereClause,
//             order: [["created_at", "DESC"]],
//             limit: pageSize,
//             offset: (page - 1) * pageSize,
//             raw: true,
//         });

//         return {
//             status: true,
//             statusCode: 200,
//             message: "Data fetched successfully.",
//             data: { warehouses, count }
//         };
//     } catch (err) {
//         console.log(err);
//         return {
//             status: false,
//             statusCode: 500,
//             message: "Something went wrong while fetching data!",
//             data: {}
//         };
//     }
// };

exports.delete = async (warehouseId) => {
    try {
        const warehouse = await Warehouse.findByPk(warehouseId);
        if (!warehouse) return { status: false, statusCode: 404, message: "Data not found!", data: {} };

        // --- DELETE FROM SHIPROCKET ---
        if (warehouse.shiprocket_address_id) {
            await deleteAddressInShiprocket(warehouse.shiprocket_address_id);
        }

        await Warehouse.destroy({ where: { id: warehouseId } });

        return { status: true, statusCode: 200, message: "Data deleted successfully.", data: {} };
    } catch (err) {
        console.error(err);
        return { status: false, statusCode: 500, message: "Something went wrong during deletion!", data: {} };
    }
};

exports.list = async ({}) => {
    try {
        const token = await getAuthTokenForShipment();
        const { data } = await axios.get(
            "https://apiv2.shiprocket.in/v1/external/settings/company/pickup",
            { headers: { Authorization: `Bearer ${token}` } }
        );

        // console.log("data:", data)

        return {
            status: true,
            statusCode: 200,
            message: "Data fetched successfully.",
            data: { warehouses: data.data.shipping_address, count: data?.data?.shipping_address?.length }
        };
    } catch (err) {
        console.log(err);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong while fetching data!",
            data: {}
        };
    }
};


// exports.delete = async (warehouseId) => {
//     try {
//         const deletedCount = await Warehouse.destroy({ where: { id: warehouseId } });
//         if ( deletedCount === 0 ) {
//             return {
//                 status: false,
//                 statusCode: 404,
//                 message: "Data not found or already deleted!",
//                 data: {}
//             };
//         }

//         return {
//             status: true,
//             statusCode: 200,
//             message: "Data deleted successfully.",
//             data: {}
//         };
//     } catch (err) {
//         console.log(err);
//         return {
//             status: false,
//             statusCode: 500,
//             message: "Something went wrong during deletion!",
//             data: {}
//         };
//     }
// };

// Shiprocket address APIs

// create address

async function createAddressInShiprocket(data) {
    const t = await getAuthTokenForShipment();
    const res = await axios.post(
        `https://apiv1.shiprocket.in/v1/external/settings/merchant/address`,
        data,
        { headers: { Authorization: `Bearer ${t}` } }
    );
    return res.data;
}

// update address
async function updateAddressInShiprocket(addressId, data) {
    const t = await getAuthTokenForShipment();
    const res = await axios.put(
        `https://apiv1.shiprocket.in/v1/external/settings/merchant/address/${addressId}`,
        data,
        { headers: { Authorization: `Bearer ${t}` } }
    );
    return res.data;
}

// delete address
async function deleteAddressInShiprocket(addressId) {
    const t = await getAuthTokenForShipment();
    const res = await axios.delete(
        `https://apiv1.shiprocket.in/v1/external/settings/merchant/address/${addressId}`,
        { headers: { Authorization: `Bearer ${t}` } }
    );
    return res.data;
}