const { fn, col, Op } = require("sequelize");
const Category = require("../../models/categoryModel.js");
const Feature = require("../../models/featureModel.js");
const Media = require("../../models/mediaModel.js");
const Product = require("../../models/productModel.js");
const path = require('path');
const helpers = require("../../config/helpers.js");
const { sequelize } = require("../../models/index.js");
const FeatureProduct = require("../../models/featureProductModel.js");
const FeatureGroup = require("../../models/featureGroupModel.js");
const ProductCategory = require("../../models/productCategory.js");
const Homepage = require("../../models/homepageModel.js");
const HotListProduct = require("../../models/hotListProducts.js");
const HotList = require("../../models/hotList.js");
const Brand = require("../../models/brandModel.js");

exports.storeOrUpdate = async (data, type, id) => {
    try {
        // Parse all array fields and handle rotating_words at the start
        const fieldsToParse = [
            'banner_media_ids',
            'logo_media_ids',
            'grid_media_ids',
            'background_media_ids',
            'hot_list'
            // 'application_mid_season_reduction',
            // 'application_new_arrivals',
            // 'application_best_seller'

        ];

        for (const field of fieldsToParse) {
            if (data[field] !== undefined) {
                try {
                    data[field] = Array.isArray(data[field])
                        ? data[field]
                        : JSON.parse(data[field]);
                } catch (err) {
                    return {
                        status: false,
                        statusCode: 400,
                        message: `Invalid JSON in ${field}: ${err.message}`,
                        data: {}
                    };
                }
            }
        }

        if (data.rotating_words !== undefined) {
            data.rotating_words = Array.isArray(data.rotating_words)
                ? JSON.stringify(data.rotating_words)
                : data.rotating_words;
        }

        // Validate arrays for Carousel or Grid
        if (data.section_name === "Carousel" || data.section_name === "Grid") {
            if (data.hot_list?.length) {
                const hotListIds = data.hot_list.flatMap(hotListObj => hotListObj.hot_list_id);
                const missingHotListIds = await validateHotListIds(hotListIds);
                if (missingHotListIds.length) {
                    return {
                        status: false,
                        statusCode: 400,
                        message: `Host List ID(s) ${missingHotListIds} don't exist.`,
                        data: {}
                    };
                }

                const hotListProductIds = [...new Set(data.hot_list.flatMap(hotListObj => hotListObj.product_ids))];
                const missingProductIds = await validateProductIds(hotListProductIds);
                if (missingProductIds.length) {
                    return {
                        status: false,
                        statusCode: 400,
                        message: `Product ID(s) ${missingProductIds} don't exist.`,
                        data: {}
                    };
                }
            }
        }

        // Validate media IDs for CTA, Banner, Grid, Content, Hero
        if (["CTA", "Banner", "Grid", "Content", "Hero", "SelectProduct"].includes(data.section_name)) {
            if (data.section_name === "Content" && data.logo_media_ids?.length) {
                const missingIds = await validateImageIds(data.logo_media_ids);
                if (missingIds.length) {
                    return {
                        status: false,
                        statusCode: 400,
                        message: `Media ID(s) ${missingIds} don't exist.`,
                        data: {}
                    };
                }
            }

            if (["Content", "CTA"].includes(data.section_name) && data.grid_media_ids?.length) {
                const missingIds = await validateImageIds(data.grid_media_ids);
                if (missingIds.length) {
                    return {
                        status: false,
                        statusCode: 400,
                        message: `Media ID(s) ${missingIds} don't exist.`,
                        data: {}
                    };
                }
            }

            if (["CTA", "Banner", "Grid"].includes(data.section_name) && data.background_media_ids?.length) {
                const missingIds = await validateImageIds(data.background_media_ids);
                if (missingIds.length) {
                    return {
                        status: false,
                        statusCode: 400,
                        message: `Media ID(s) ${missingIds} don't exist.`,
                        data: {}
                    };
                }
            }

            if (data.section_name === "Hero" && data.banner_media_ids?.length) {
                const missingIds = await validateImageIds(data.banner_media_ids);
                if (missingIds.length) {
                    return {
                        status: false,
                        statusCode: 400,
                        message: `Media ID(s) ${missingIds} don't exist.`,
                        data: {}
                    };
                }
            }

            if (data.section_name === "SelectProduct" && data.hot_list?.length) {
                const missingIds = await validateImageIds(data.hot_list);
                if (missingIds.length) {
                    return {
                        status: false,
                        statusCode: 400,
                        message: `Product ${missingIds} don't exist.`,
                        data: {}
                    };
                }
            }
        }

        // Find existing section
        let existingSection = null;
        if (type == "update") {
            existingSection = await Homepage.findOne({
                where: {
                    section_name: data.section_name,
                    ...( id ? { id: id } : {} )
                }
            });
        }

        let result;

        const transaction = await sequelize.transaction();

        try {
            if (!existingSection) {
                result = await Homepage.create({ ...data });
            } else {
                result = await existingSection.update({ ...data });
            }

            if (data.section_name == "Carousel" || data.section_name == "Grid") {
                await HotListProduct.destroy({
                    where: {
                        type: data.section_name, // Exclude the provided type
                    },
                    transaction,
                });

                for (const obj of data.hot_list) {
                    const productIds = Array.isArray(obj.product_ids)
                        ? obj.product_ids
                        : JSON.parse(obj.product_ids);
                    const hotListProduct = await HotListProduct.upsert({
                        hot_list_id: obj.hot_list_id,
                        product_ids: productIds,
                        type: data.section_name
                    }, { transaction });
                }
            }

            await transaction.commit();
        } catch (err) {
            await transaction.rollback();
            throw err;
        }

        return {
            status: true,
            statusCode: 200,
            message: "Home page section saved Successfully.",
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

exports.view = async ({ name }) => {
    try {
        const homepages = await Homepage.findAll({
            where: { section_name: name },
            raw: true,
        });

        if (!homepages.length) {
            return {
                status: true,
                statusCode: 200,
                message: "Homepage section not found.",
                data: [],
            };
        }

        const response = [];

        for (const homepage of homepages) {
            let hotLists = [];
            let productMediaIds = [];
            let categories = [];

            if (name === "Carousel" || name === "Grid") {
                hotLists = await HotList.findAll({
                    attributes: ["id", "name"],
                    include: [{
                        model: HotListProduct,
                        where: { type: name },
                        attributes: ["product_ids"],
                        required: true
                    }],
                    raw: true
                });

                const productIds = [
                    ...new Set(
                        hotLists.flatMap(h => h["HotListProducts.product_ids"] || [])
                    )
                ];

                categories = await Product.findAll({
                    where: { id: productIds },
                    attributes: ['id', 'title', 'thumbnail_image', 'price'],
                    raw: true,
                });

                productMediaIds = categories
                    .map(p => p.thumbnail_image)
                    .filter(Boolean);
            }

            if (name === "SelectProduct") {
                const productIds = Array.isArray(homepage.new_section_product_ids)
                    ? homepage.new_section_product_ids.map(Number)
                    : JSON.parse(homepage.new_section_product_ids).map(Number);

                // console.log("productIds:", productIds)

                categories = await Product.findAll({
                    where: { id: productIds },
                    attributes: ['id', 'title', 'thumbnail_image', 'price'],
                    order: [
                        productIds.length ? [sequelize.literal(`FIELD(id, ${productIds.join(",")})`)] : ["id", "ASC"]
                    ],
                    raw: true,
                });

                productMediaIds = categories
                    .map(p => p.thumbnail_image)
                    .filter(Boolean);
            }

            if (name === "ShopByBrand") {
                const ids = Array.isArray(homepage.new_section_product_ids)
                    ? homepage.new_section_product_ids.map(Number)
                    : JSON.parse(homepage.new_section_product_ids).map(Number);

                // console.log("ids:", ids)

                const brands = await Brand.findAll({
                    where: { id: ids },
                    attributes: ["id", "name", "brand_image"],
                    order: [
                        ids.length ? [sequelize.literal(`FIELD(id, ${ids.join(",")})`)] : ["id", "ASC"]
                    ],
                    raw: true,
                });

                productMediaIds = brands
                    .map(p => p.brand_image)
                    .filter(Boolean);

                const mediaImages = await Media.findAll({
                    where: { id: productMediaIds },
                    attributes: [
                        'id',
                        'name',
                        [fn('CONCAT', process.env.AWS_URL, '/', col('file')), 'file']
                    ],
                    raw: true,
                });

                const resolvedProducts = brands.map(prod => ({
                    ...(mediaImages.find(img => img.id === prod.brand_image) || {
                        file: helpers.getImageUrl()
                    }),
                    ...prod,
                }));

                response.push({
                    ...homepage,
                    new_section_product_ids: resolvedProducts
                });

                return {
                    status: true,
                    statusCode: 200,
                    message: "Homepage sections fetched successfully!",
                    data: response
                };
            }

            if (name === "ShopByCategory") {
                const ids = Array.isArray(homepage.new_section_product_ids)
                    ? homepage.new_section_product_ids.map(Number)
                    : JSON.parse(homepage.new_section_product_ids).map(Number);

                categories = await Category.findAll({
                    where: { id: ids },
                    attributes: ["id", "name", "image"],
                    order: [
                        ids.length ? [sequelize.literal(`FIELD(id, ${ids.join(",")})`)] : ["id", "ASC"]
                    ],
                    raw: true,
                });

                productMediaIds = categories
                    .map(p => p.image)
                    .filter(Boolean);

                const mediaImages = await Media.findAll({
                    where: { id: productMediaIds },
                    attributes: [
                        'id',
                        'name',
                        [fn('CONCAT', process.env.AWS_URL, '/', col('file')), 'file']
                    ],
                    raw: true,
                });

                const resolvedProducts = categories.map(prod => ({
                    ...(mediaImages.find(img => img.id === prod.image) || {
                        file: helpers.getImageUrl()
                    }),
                    ...prod,
                }));

                response.push({
                    ...homepage,
                    new_section_product_ids: resolvedProducts
                });

                return {
                    status: true,
                    statusCode: 200,
                    message: "Homepage sections fetched successfully!",
                    data: response
                };
            }

            const mediaIds = [
                ...(homepage.banner_media_ids || []),
                ...(homepage.logo_media_ids || []),
                ...(homepage.grid_media_ids || []),
                ...(homepage.background_media_ids || []),
                ...productMediaIds
            ];

            const mediaImages = await Media.findAll({
                where: { id: mediaIds },
                attributes: [
                    'id',
                    'name',
                    [fn('CONCAT', process.env.AWS_URL, '/', col('file')), 'file']
                ],
                raw: true,
            });

            const resolvedProducts = categories.map(prod => ({
                ...(mediaImages.find(img => img.id === prod.thumbnail_image) || {
                    file: helpers.getImageUrl()
                }),
                ...prod,
            }));

            const mappedHotLists = hotLists.map(hotList => {
                const productIds = hotList["HotListProducts.product_ids"];
                delete hotList["HotListProducts.product_ids"];

                return {
                    ...hotList,
                    hotListProducts: resolvedProducts.filter(p =>
                        productIds?.includes(p.id)
                    )
                };
            });

            response.push({
                ...homepage,
                banner_media_ids: mediaImages.filter(i => homepage.banner_media_ids?.includes(i.id)),
                logo_media_ids: mediaImages.filter(i => homepage.logo_media_ids?.includes(i.id)),
                grid_media_ids: mediaImages.filter(i => homepage.grid_media_ids?.includes(i.id)),
                background_media_ids: mediaImages.filter(i => homepage.background_media_ids?.includes(i.id)),
                hotLists: mappedHotLists,
                new_section_product_ids: resolvedProducts
            });
        }

        return {
            status: true,
            statusCode: 200,
            message: "Homepage sections fetched successfully!",
            data: response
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

exports.toggleStatus = async ({ name }) => {
    try {
        // Fetch feature groups
        const homepage = await Homepage.findOne({
            where: { section_name: name },
        });

        // If no homepage section found, return early
        if (!homepage) {
            return {
                status: true,
                statusCode: 200,
                message: "Homepage section not found.",
                data: [],
            };
        }

        homepage.status = !homepage.status
        await homepage.save();

        return {
            status: true,
            statusCode: 200,
            message: "Homepage section status toggled successfully!",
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

exports.deleteHomepage = async (id) => {
    try {
        const homepage = await Homepage.findByPk(id);

        if (!homepage) {
            return {
                status: true,
                statusCode: 200,
                message: "Homepage section not found.",
                data: [],
            };
        }

        if (homepage.section_name != "Hero") {
            return {
                status: true,
                statusCode: 200,
                message: "Only Hero section can be deleted.",
                data: [],
            };
        }

        await Homepage.destroy({
            where: { id }
        });

        return {
            status: true,
            statusCode: 200,
            message: "Homepage section deleted successfully!",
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

// Helper Functions
const validateCategoryIds = async (categoryIds) => {
    try {
        const categories = await Category.findAll({
            where: { id: categoryIds },
            attributes: ["id"]
        });

        const foundIds = categories.map(category => category.id);
        const missingIds = categoryIds.filter(id => !foundIds.includes(Number(id)));

        return missingIds;
    } catch (err) {
        throw err;
    }
};

const validateProductIds = async (productIds) => {
    try {
        const products = await Product.findAll({
            where: { id: productIds },
            attributes: ["id"]
        });

        const foundIds = products.map(product => product.id);
        const missingIds = productIds.filter(id => !foundIds.includes(Number(id)));

        return missingIds;
    } catch (err) {
        throw err;
    }
};

const validateHotListIds = async (hotListIds) => {
    try {
        const hotList = await HotList.findAll({
            where: { id: hotListIds },
            attributes: ["id"]
        });

        const foundIds = hotList.map(hotList => hotList.id);
        const missingIds = hotListIds.filter(id => !foundIds.includes(Number(id)));

        return missingIds;
    } catch (err) {
        throw err;
    }
};


const validateImageIds = async (imageIds) => {
    try {
        const mediaImages = await Media.findAll({
            where: { id: imageIds },
            attributes: ["id"]
        });

        const foundIds = mediaImages.map(image => image.id);
        const missingIds = imageIds.filter(id => !foundIds.includes(Number(id)));

        return missingIds;
    } catch (err) {
        throw err;
    }
};