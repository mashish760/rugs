const { Op } = require("sequelize");
const Warehouse = require("../../models/warehouseModel");
const City = require("../../models/cityModel");
const State = require("../../models/stateModel");
const Country = require("../../models/countryModel");
const Inventory = require("../../models/inventoryModel");
const ProductVariant = require("../../models/productVariantModel");
const Product = require("../../models/productModel");
const Media = require("../../models/mediaModel");
const { sequelize } = require("../../models");
const { getImageUrl } = require("../../config/helpers");

exports.create = async ({ data }) => {
    try {
        const MAX_RETRIES = 3;
        for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
            const transaction = await sequelize.transaction();
            try {
                const product = await Product.findByPk(data.productId, {
                    attributes: ["id", "quantity"],
                    include: {
                        model: ProductVariant,
                        attributes: ["id"],
                    },
                    transaction,
                });
                if (!product)
                    return {
                        status: false,
                        statusCode: 400,
                        message: "Invalid Product ID!",
                        data: {},
                    };
                if (product.ProductVariants && product.ProductVariants.length) {
                    if (!data?.variantId)
                        return {
                            status: false,
                            statusCode: 400,
                            message:
                                "Variant ID must be provided when product contains variants!",
                            data: {},
                        };

                    const variantIds = product.ProductVariants.map(
                        (variant) => variant.id
                    );
                    if (!variantIds.includes(Number(data.variantId)))
                        return {
                            status: false,
                            statusCode: 400,
                            message: "Variant does not belong to the product!",
                            data: {},
                        };

                    var variant = await ProductVariant.findByPk(
                        data.variantId,
                        {
                            attributes: ["id", "stack_quantity"],
                            transaction,
                        }
                    );

                    if (!product)
                        return {
                            status: false,
                            statusCode: 400,
                            message: "Invalid Variant ID!",
                            data: {},
                        };
                }

                const inventoryCreationData = {
                    product_id: data.productId,
                    variant_id: null,
                    type: data.type,
                    source: "Manual",
                    quantity: data.quantity,
                    remarks: data.remarks,
                };
                const inventory = await Inventory.create(
                    inventoryCreationData,
                    { transaction }
                );
                product.quantity =
                    data.type == "Addition"
                        ? parseFloat(product.quantity) +
                        parseFloat(data.quantity)
                        : parseFloat(product.quantity) -
                        parseFloat(data.quantity);

                await product.save({ transaction });

                if (variant) {
                    variant.stack_quantity =
                        data.type == "Addition"
                            ? parseFloat(variant.stack_quantity) +
                            parseFloat(data.quantity)
                            : parseFloat(variant.stack_quantity) -
                            parseFloat(data.quantity);

                    const inventory = await Inventory.create(
                        { ...inventoryCreationData, variant_id: data.variantId },
                    { transaction }
                );

                    await variant.save({ transaction });
                }

                // console.log("variant:", variant)
                // console.log("product:", product)

                await transaction.commit();
                break;
            } catch (err) {
                console.log(err);
                // Retry only on deadlock
                if (err.original?.code === "ER_LOCK_DEADLOCK") {
                    console.warn(
                        `Deadlock detected. Retry attempt ${attempt}...`
                    );
                    if (attempt < MAX_RETRIES) continue;
                }

                await transaction.rollback();
                throw err;
            }
        }

        return {
            status: true,
            statusCode: 200,
            message: "Data updated successfully.",
            data: {},
        };
    } catch (err) {
        console.log(err);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong during updation",
            data: {},
        };
    }
};

exports.variantList = async ({ page, pageSize, id, productId = null }) => {
    try {
        let whereClause = {};
        // console.log("productId:", productId)

        if (id) whereClause.id = id;
        whereClause.variant_id = { [Op.ne]: null };
        whereClause.product_id = productId;


        const { rows: inventories, count } = await Inventory.findAndCountAll({
            include: {
                model: ProductVariant,
                as: "Variant",
                attributes: ["id", "name"],
            },
            where: whereClause,
            order: [["created_at", "DESC"]],
            // limit: pageSize,
            // offset: (page - 1) * pageSize,
        });

        // console.log("inventories:", inventories)

        const map = new Map();

        inventories.forEach((inventory) => {
            const { product_id, variant_id, type, quantity, Variant } =
                inventory;

            // Initialize the product entry if it doesn't exist
            if (!map.has(product_id)) {
                map.set(product_id, {
                    variants: new Map(),
                });
            }

            const productData = map.get(product_id);

            // Initialize variant entry
            if (!productData.variants.has(variant_id)) {
                productData.variants.set(variant_id, {
                    "Opening Balance": 0,
                    Additions: 0,
                    Reductions: 0,
                    "Closing Balance": 0,
                    variantName: Variant?.name || "",
                    variantId: Variant?.id || variant_id,
                });
            }

            const variantData = productData.variants.get(variant_id);

            // Update based on inventory type
            switch (type) {
                case "Opening Balance":
                    variantData["Opening Balance"] += parseFloat(quantity);
                    break;
                case "Addition":
                    variantData["Additions"] += parseFloat(quantity);
                    break;
                case "Reduction":
                    variantData["Reductions"] += parseFloat(quantity);
                    break;
                default:
                    console.warn(`Unknown inventory type: ${type}`);
            }

            variantData["Closing Balance"] =
                variantData["Opening Balance"] +
                variantData["Additions"] -
                variantData["Reductions"];
        });

        // Convert Map to structured array
        const mappedArray = Array.from(map.entries()).map(
            ([product_id, productData]) => {
                const variants = Array.from(productData.variants.entries()).map(
                    ([variant_id, variantData]) => ({
                        variant_id,
                        ...variantData,
                    })
                );

                return {
                    product_id,
                    variants,
                };
            }
        );
        return {
            status: true,
            statusCode: 200,
            message: "Data fetched successfully.",
            data: { inventories: mappedArray, count },
        };
    } catch (err) {
        console.error("variantList error:", err);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong while fetching data!",
            data: {},
        };
    }
};

// exports.productList = async ({ page, pageSize, id,search  }) => {
//     try {
//         page = parseInt(page) || 1;
//         pageSize = parseInt(pageSize) || 10;
//         const offset = (page - 1) * pageSize;
//         let searchTerm = search;

//         if (page < 1 || pageSize < 1) {
//             return {
//                 status: false,
//                 statusCode: 400,
//                 message: "Invalid page or pageSize parameters",
//                 data: {},
//             };
//         }
//         let whereClause = {};
//         if (id) whereClause.id = id;
//         const productGroups = await Inventory.findAll({
//             attributes: [
//                 "product_id",
//                 [sequelize.fn("COUNT", sequelize.col("product_id")), "count"],
//             ],
//             where: whereClause,
//             group: ["product_id"],
//             order: [["product_id", "DESC"]],
//             //limit: pageSize,
//             //offset: offset,
//             raw: true,
//         });

//         const totalCount =
//             productGroups.length > 0
//                 ? await Inventory.count({
//                     where: whereClause,
//                     distinct: true,
//                     col: "product_id",
//                 })
//                 : 0;

//         // Then get the full inventory details for these products

//         const inventories = await Inventory.findAll({
//             include: [
//                 {
//                     model: Product,
//                     as: "product",
//                     attributes: ["id", "title", "price", "sku"],
//                     include: [
//                         {
//                             model: Media,
//                             as: "Thumbnail",
//                             attributes: ["id", "file"],
//                         },
//                     ],
//                     where: {
//                         [Op.or]: [
//                             { id: { [Op.like]: `%${searchTerm}%` } }, // search by product ID
//                             { title: { [Op.like]: `%${searchTerm}%` } }, // search by product name/title
//                             { sku: { [Op.like]: `%${searchTerm}%` } } // search by product SKU
//                         ]
//                     }
//                 },
//             ],
//             where: {
//                 product_id: productGroups.map((p) => p.product_id),
//                 ...whereClause,
//             },
//             order: [["created_at", "DESC"]],
//         });

//         // Group and process inventory
//         const productMap = new Map();

//         inventories.forEach((inventory) => {
//             const { product_id, type, quantity } = inventory;
//             const quantityValue = parseFloat(quantity) || 0;
//             const product = inventory.product || {};
//             const thumbnailImage = product.Thumbnail;

//             if (!productMap.has(product_id)) {
//                 productMap.set(product_id, {
//                     product: {
//                         ...product.toJSON(),
//                         thumbnail_image: thumbnailImage
//                             ? {
//                                 file: thumbnailImage.file,
//                                 url: getImageUrl(thumbnailImage.file),
//                             }
//                             : null,
//                     },
//                     openingBalance: 0,
//                     additions: 0,
//                     reductions: 0,
//                     closingBalance: 0,
//                     productId: product_id,
//                     variantId: inventory?.variant_id,
//                 });
//             }

//             const productData = productMap.get(product_id);

//             switch (type) {
//                 case "Opening Balance":
//                     productData.openingBalance += quantityValue;
//                     break;
//                 case "Addition":
//                     productData.additions += quantityValue;
//                     break;
//                 case "Reduction":
//                     productData.reductions += quantityValue;
//                     break;
//                 default:
//                     console.warn(`Unknown inventory type: ${type}`);
//             }

//             // Calculate closing balance
//             productData.closingBalance =
//                 productData.openingBalance +
//                 productData.additions -
//                 productData.reductions;
//         });

//         const result = Array.from(productMap.values());

//         return {
//             status: true,
//             statusCode: 200,
//             message: "Data fetched successfully",
//             data: {
//                 inventories: result,
//                 pagination: {
//                     currentPage: page,
//                     pageSize: pageSize,
//                     totalItems: totalCount,
//                     totalPages: Math.ceil(totalCount / pageSize),
//                 },
//             },
//         };
//     } catch (err) {
//         console.error("Error in productList:", err);
//         return {
//             status: false,
//             statusCode: 500,
//             message: "Something went wrong while fetching data",
//             data: {},
//         };
//     }
// };

// Update inventory function
// exports.productList = async ({ page, pageSize, id, search }) => {
//     try {
//         // Validate and parse pagination parameters

//         page = parseInt(page) || 1;
//         pageSize = parseInt(pageSize) || 10;

//         if (page < 1 || pageSize < 1) {
//             return {
//                 status: false,
//                 statusCode: 400,
//                 message: "Invalid page or pageSize parameters",
//                 data: {},
//             };
//         }

//         const offset = (page - 1) * pageSize;
//         const whereClause = id ? { id } : {};
//         let searchTerm = '';
//         if (search) {
//             searchTerm = search.trimLeft();
//         }
//         let productIdSearch = null;
//         if (searchTerm.toUpperCase().startsWith('DBPRO')) {
//             const numericPart = searchTerm.replace(/^DBPRO/i, '').replace(/\D/g, '');
//             if (numericPart) {
//                 productIdSearch = parseInt(numericPart);
//             }
//         }


//         // First get the product groups with counts
//         const productGroups = await Inventory.findAll({
//             attributes: [
//                 "product_id",
//                 [sequelize.fn("COUNT", sequelize.col("product_id")), "count"],
//             ],
//             where: whereClause,
//             group: ["product_id"],
//             order: [["product_id", "DESC"]],
//             // limit: pageSize,
//             // offset: offset,
//             raw: true,
//         });

//         // Get total count of distinct products
//         const totalCount = await Inventory.count({
//             where: whereClause,
//             distinct: true,
//             col: "product_id",
//         });

//         if (productGroups.length === 0) {
//             return {
//                 status: true,
//                 statusCode: 200,
//                 message: "No products found",
//                 data: {
//                     inventories: [],
//                     pagination: {
//                         currentPage: page,
//                         pageSize: pageSize,
//                         totalItems: totalCount,
//                         totalPages: Math.ceil(totalCount / pageSize),
//                     },
//                 },
//             };
//         }

//         // Get the full inventory details for these products

//         const orderSearchConditions = [
//             { id: { [Op.like]: `%${searchTerm.replace(/\D/g, '')}%` } },
//             { title: { [Op.like]: `%${searchTerm}%` } },
//             { sku: { [Op.like]: `%${searchTerm}%` } }
//         ];
//         const inventories = await Inventory.findAll({
//             include: [
//                 {
//                     model: Product,
//                     as: "product",
//                     attributes: ["id", "title", "price", "sku"],
//                     where: orderSearchConditions,
//                     include: [
//                         {
//                             model: Media,
//                             as: "Thumbnail",
//                             attributes: ["id", "file"],
//                         },
//                     ],

//                     required: true // Ensure only inventories with products are returned
//                 },
//             ],
//             where: {
//                 product_id: productGroups.map((p) => p.product_id),
//                 ...whereClause,
//             },
//             order: [["created_at", "DESC"]],
//             //raw: true,
//         });
//         const productMap = new Map();

//         inventories.forEach((inventory) => {
//             const { product_id, type, quantity } = inventory;
//             const quantityValue = parseFloat(quantity) || 0;
//             const product = inventory.product || {};
//             const thumbnailImage = product.Thumbnail;

//             if (!productMap.has(product_id)) {
//                 productMap.set(product_id, {
//                     product: {
//                         ...product.toJSON(),
//                         thumbnail_image: thumbnailImage ? {
//                             file: thumbnailImage.file,
//                             url: getImageUrl(thumbnailImage.file),
//                         } : null,
//                     },
//                     openingBalance: 0,
//                     additions: 0,
//                     reductions: 0,
//                     closingBalance: 0,
//                     productId: product_id,
//                     variantId: inventory?.variant_id,
//                 });
//             }

//             const productData = productMap.get(product_id);

//             switch (type) {
//                 case "Opening Balance":
//                     productData.openingBalance += quantityValue;
//                     break;
//                 case "Addition":
//                     productData.additions += quantityValue;
//                     break;
//                 case "Reduction":
//                     productData.reductions += quantityValue;
//                     break;
//                 default:
//                     console.warn(`Unknown inventory type: ${type}`);
//             }

//             // Calculate closing balance
//             productData.closingBalance =
//                 productData.openingBalance +
//                 productData.additions -
//                 productData.reductions;
//         });

//         const result = Array.from(productMap.values());

//         return {
//             status: true,
//             statusCode: 200,
//             message: "Data fetched successfully",
//             data: {
//                 inventories: result,
//                 pagination: {
//                     currentPage: page,
//                     pageSize: pageSize,
//                     totalItems: totalCount,
//                     totalPages: Math.ceil(totalCount / pageSize),
//                 },
//             },
//         };
//     } catch (err) {
//         console.error("Error in productList:", err);
//         return {
//             status: false,
//             statusCode: 500,
//             message: "Something went wrong while fetching data",
//             data: {},
//         };
//     }
// };

exports.productList = async ({ page, pageSize, id, search }) => {
    try {
        // Validate and parse pagination parameters
        page = parseInt(page) || 1;
        pageSize = parseInt(pageSize) || 10;

        if (page < 1 || pageSize < 1) {
            return {
                status: false,
                statusCode: 400,
                message: "Invalid page or pageSize parameters",
                data: {},
            };
        }

        const offset = (page - 1) * pageSize;
        const whereClause = id ? { id } : {};

        // Prepare search term
        let searchTerm = search?.trimLeft() || "";
        let productIdSearch = null;

        if (searchTerm.toUpperCase().startsWith("DBPRO")) {
            const numericPart = searchTerm.replace(/^DBPRO/i, "").replace(/\D/g, "");
            if (numericPart) {
                productIdSearch = parseInt(numericPart);
            }
        }
        const productSearchFilter = searchTerm
            ? {
                [Op.or]: [
                    productIdSearch ? { id: productIdSearch } : null,
                    { title: { [Op.like]: `%${searchTerm}%` } },
                    { sku: { [Op.like]: `%${searchTerm}%` } }
                ].filter(Boolean)
            }
            : {};

        const totalCount = await Inventory.count({
            where: whereClause,
            distinct: true,
            col: "product_id",
        });
       
        const productGroups = await Inventory.findAll({
            attributes: [
                "product_id",
                [sequelize.fn("COUNT", sequelize.col("product_id")), "count"]
            ],
            where: {...whereClause},
            group: ["product_id"],
            order: [["product_id", "DESC"]],
           // offset,
           // limit: pageSize,
            raw: true,
        });
        //  console.log("totalCount:", whereClause)

        if (productGroups.length === 0) {
            return {
                status: true,
                statusCode: 200,
                message: "No products found",
                data: {
                    inventories: [],
                    pagination: {
                        currentPage: page,
                        pageSize,
                        totalItems: totalCount,
                        totalPages: Math.ceil(totalCount / pageSize),
                    },
                },
            };
        }

        const productIds = productGroups.map((p) => p.product_id);

        // Get inventory records for the fetched products
        const inventories = await Inventory.findAll({
            include: [
                {
                    model: Product,
                    as: "product",
                    attributes: ["id", "title", "price", "sku"],
                    where: productSearchFilter,
                    include: [
                        {
                            model: Media,
                            as: "Thumbnail",
                            attributes: ["id", "file"],
                        },
                    ],
                    required: true
                },
            ],
            where: {
                product_id: productIds,
                variant_id: null,
                ...whereClause,
            },
            order: [["created_at", "DESC"]],
        });
        const productsWithVariantsList = await ProductVariant.findAll({
            where: {
                product_id: productIds,
            },
            attributes: ["product_id"],
        });
        productsWithVariantsListIds=productsWithVariantsList.map(productsWithVariant=>productsWithVariant.product_id);
        const productMap = new Map();

        inventories.forEach((inventory) => {
            
            const { product_id, type, quantity} = inventory?.dataValues;
            
            const quantityValue = parseFloat(quantity) || 0;
            
            const product = inventory.product || {};
            const thumbnailImage = product.Thumbnail;

            if (!productMap.has(product_id)) {
                productMap.set(product_id, {
                    product: {
                        ...product.toJSON(),
                        thumbnail_image: thumbnailImage
                            ? {
                                file: thumbnailImage.file,
                                url: getImageUrl(thumbnailImage.file),
                            }
                            : null,
                    },
                    openingBalance: 0,
                    additions: 0,
                    reductions: 0,
                    closingBalance: 0,
                    productId: product_id,
                    hasVariants: productsWithVariantsListIds.includes(product_id),
                });
            }

            const productData = productMap.get(product_id);

            switch (type) {
                case "Opening Balance":
                    productData.openingBalance += quantityValue;
                    break;
                case "Addition":
                    productData.additions += quantityValue;
                    break;
                case "Reduction":
                    productData.reductions += quantityValue;
                    break;
            }

            productData.closingBalance =
                productData.openingBalance +
                productData.additions -
                productData.reductions;
        });

        const result = Array.from(productMap.values());

        return {
            status: true,
            statusCode: 200,
            message: "Data fetched successfully",
            data: {
                inventories: result,
                pagination: {
                    currentPage: page,
                    pageSize,
                    totalItems: totalCount,
                    totalPages: Math.ceil(totalCount / pageSize),
                },
            },
        };
    } catch (err) {
        console.error("Error in productList:", err);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong while fetching data",
            data: {},
        };
    }
};

exports.updateInventory = async (id, updateData) => {
    try {
        const inventory = await Inventory.findByPk(id);
        if (!inventory) {
            return {
                status: false,
                statusCode: 404,
                message: "Inventory record not found",
                data: {},
            };
        }

        const updatedInventory = await inventory.update(updateData);

        return {
            status: true,
            statusCode: 200,
            message: "Inventory updated successfully",
            data: updatedInventory,
        };
    } catch (err) {
        console.error("Error updating inventory:", err);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong while updating inventory",
            data: {},
        };
    }
};
