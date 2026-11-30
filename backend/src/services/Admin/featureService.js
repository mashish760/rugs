const { fn, col, Op } = require("sequelize");
const Category = require("../../models/categoryModel");
const Feature = require("../../models/featureModel");
const Media = require("../../models/mediaModel");
const Product = require("../../models/productModel");
const path = require('path');
const helpers = require("../../config/helpers.js");
const { sequelize } = require("../../models");
const FeatureProduct = require("../../models/featureProductModel");
const FeatureGroup = require("../../models/featureGroupModel");
const ProductCategory = require("../../models/productCategory");
const { validateProductIds } = require("./productService.js");
const { validateMediaIds } = require("./mediaService.js");

exports.store = async (reqBody) => {
    try {
        const categoryId = reqBody.categoryId || null;
    
        const productIds = Array.isArray(reqBody.productIds)
            ? reqBody.productIds
            : JSON.parse(reqBody.productIds); // Only parse if needed

        if (!categoryId && !productIds.length) {
            return {
                status: false,
                statusCode: 400,
                message: "One of category ID and product ID(s) must be provided!",
                data: {}
            };
        }
    
        const data = Array.isArray(reqBody.data)    // Array of objects expected
            ? reqBody.data
            : JSON.parse(reqBody.data); // Only parse if it's a string
    
        // Checking if category ID is valid
        if (categoryId) {
            const isCategoryValid = await validateCategoryId(categoryId);
            if (!isCategoryValid) {
                return {
                    status: false,
                    statusCode: 400,
                    message: "Category doesn't exist.",
                    data: {}
                };
            }

            // Check if category ID are already associated with another FeatureGroup
            // const categoryIdAlreadyExists = await FeatureGroup.findAll({
            //     where: { category_id: categoryId },
            //     attributes: ["id"],
            // });
        
            // if (categoryIdAlreadyExists.length) {
            //     return {
            //         status: false,
            //         statusCode: 400,
            //         message: `Category ID already exists in feature groups.`,
            //         data: {}
            //     };
            // }
        }
    
        // Checking if product IDs are valid
        if (productIds.length) {
            const missingProductIds = await validateProductIds(productIds);
            if (missingProductIds.length) {
                return {
                    status: false,
                    statusCode: 400,
                    message: `Product ID ${missingProductIds} doesn't exist.`,
                    data: {}
                };
            }

            // Check if product IDs are already associated with another FeatureGroup
            const productIdAlreadyExists = await FeatureProduct.findAll({
                where: { product_id: productIds },
                attributes: ["id"],
            });
        
            if (productIdAlreadyExists.length) {
                return {
                    status: false,
                    statusCode: 400,
                    message: `Product ID(s) already exist in feature groups.`,
                    data: {}
                };
            }
        }

        // Checking if image IDs are valid
        const imageIds = [...new Set(data.map(obj => obj.imageId).filter(id => id !== undefined && id !== null))];

        if (imageIds.length) {
            const missingImageIds = await validateMediaIds(imageIds);
            if (missingImageIds.length) {
                return {
                    status: false,
                    statusCode: 400,
                    message: `Image ID ${missingImageIds} doesn't exist.`,
                    data: {}
                };
            }
        }
    
        // Preparing data
        const transaction = await sequelize.transaction();
        try {
            // Create a new FeatureGroup
            const featureGroup = await FeatureGroup.create({
                category_id: categoryId,
            }, { transaction });

            // Create Features linked to the FeatureGroup
            for (let i = 0; i < data.length; i++) {
                await Feature.create({
                    feature_group_id: featureGroup.id,
                    title: data[i].title,
                    description: data[i].description,
                    image_id: data[i].imageId,
                }, { transaction });
            }

            // Create FeatureProduct entries if productIds are provided
            if (productIds.length) {
                const featureProductData = productIds.map(productId => ({
                    product_id: productId,
                    feature_group_id: featureGroup.id,
                }));
                await FeatureProduct.bulkCreate(featureProductData, { transaction });
            }

            await transaction.commit();
            } catch (err) {
                await transaction.rollback();
                throw err;
            }
        return {
            status: true,
            statusCode: 200,
            message: "New Feature Group and Features Created Successfully.",
            data: {}
        };
    } catch (err) {
        console.log(err);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong during feature creation.",
            data: {}
        };
    }
};

exports.view = async ({ type, id, page, pageSize }) => {
    try {
        // Build where condition based on type and id
        const featureGroupWhere = {};
        if (type === 'featureGroup' && id) {
            featureGroupWhere.id = id;
        }

        // console.log("pageSize", pageSize)

        // Fetch feature groups
        const { rows: featureGroups, count } = await FeatureGroup.findAndCountAll({
            where: featureGroupWhere,
            attributes: ['id', 'category_id'],
            order: [["created_at", "ASC"]],
            limit: pageSize,
            offset: (page - 1) * pageSize,
            raw: true,
        });

        // If no feature groups found, return early
        if (!featureGroups.length) {
            return {
                status: true,
                statusCode: 200,
                message: "No feature groups found.",
                data: [],
            };
        }

        const featureGroupIds = featureGroups.map((fg) => fg.id);

        // Fetch categories for feature groups
        const categoryIds = [...new Set(featureGroups.map((fg) => fg.category_id).filter(id => id))];
        const categories = await Category.findAll({
            where: { id: categoryIds },
            attributes: ['id', 'name'],
            raw: true,
        });

        // Fetch features associated with feature groups
        const features = await Feature.findAll({
            where: { feature_group_id: featureGroupIds },
            attributes: ['id', 'title', 'description', 'image_id', 'feature_group_id'],
            raw: true,
        });

        // Fetch media images
        const featureImageIds = [...new Set(features.map((feature) => feature.image_id).filter(id => id))];
        const mediaImages = await Media.findAll({
            where: { id: featureImageIds },
            attributes: ['id', 'name', [fn('CONCAT', process.env.AWS_URL, '/', col('file')), 'file']],
            raw: true,
        });

        // Fetch feature products and their product details
        const featureProducts = await FeatureProduct.findAll({
            where: { feature_group_id: featureGroupIds },
            attributes: ['feature_group_id', 'product_id'],
            raw: true,
        });

        // Fetch product details
        const productIds = [...new Set(featureProducts.map((fp) => fp.product_id))];
        const products = await Product.findAll({
            where: { id: productIds },
            attributes: ['id', 'title'],
            raw: true,
        });

        // Map feature groups to the desired output format
        const mappedFeatureGroups = featureGroups.map((featureGroup) => {
            // Get features for this feature group
            const groupFeatures = features.filter((f) => f.feature_group_id === featureGroup.id);

            const groupFeatureProducts = featureProducts.filter((fp) => fp.feature_group_id === featureGroup.id);

            const featureGroupData = {
                id: featureGroup.id,
                categoryData: featureGroup.category_id
                    ? categories
                        .filter((cat) => cat.id === featureGroup.category_id)
                        .map((cat) => ({ id: cat.id, name: cat.name }))
                    : [],
                selectedProducts: groupFeatureProducts
                    .map((fp) => {
                        const product = products.find((p) => p.id === fp.product_id);
                        return product ? { id: product.id, name: product.title } : null;
                    })
                    .filter((p) => p), // Remove null entries
                data: groupFeatures.map((feature) => ({
                    id: feature.id,
                    title: feature.title || '',
                    description: feature.description || '',
                    imageId: feature.image_id
                        ? mediaImages
                            .filter((media) => media.id === feature.image_id)
                            .map((media) => ({
                                id: media.id,
                                name: media.name,
                                file: media.file,
                            }))[0] || null
                        : null,
                })),
            };

            return featureGroupData;
        });

        return {
            status: true,
            statusCode: 200,
            message: "All feature groups fetched successfully!",
            data: {count, mappedFeatureGroups},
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

exports.update = async (reqBody) => {
    try {
        const featureGroupId = reqBody.id;
        const categoryId = reqBody.categoryId || null;
        const productIds = Array.isArray(reqBody.productIds)
            ? reqBody.productIds
            : JSON.parse(reqBody.productIds);
        const data = Array.isArray(reqBody.data)
            ? reqBody.data
            : JSON.parse(reqBody.data);

        // Check if FeatureGroup exists
        const featureGroup = await FeatureGroup.findByPk(featureGroupId);
        if (!featureGroup) {
            return {
                status: false,
                statusCode: 400,
                message: "Feature Group ID does not exist.",
                data: {},
            };
        }

        // Validate at least one of categoryId or productIds is provided
        if (!categoryId && !productIds.length) {
            return {
                status: false,
                statusCode: 400,
                message: "One of category ID and product ID(s) must be provided!",
                data: {},
            };
        }

        // Validate categoryId
        if (categoryId) {
            const isCategoryValid = await validateCategoryId(categoryId);
            if (!isCategoryValid) {
                return {
                    status: false,
                    statusCode: 400,
                    message: "Category doesn't exist.",
                    data: {},
                };
            }

            // Check if categoryId is already associated with another FeatureGroup
            // const categoryIdAlreadyExists = await FeatureGroup.findAll({
            //     where: {
            //         category_id: categoryId,
            //         id: { [Op.ne]: featureGroupId }, // Exclude current FeatureGroup
            //     },
            //     attributes: ["id"],
            // });
            // if (categoryIdAlreadyExists.length) {
            //     return {
            //         status: false,
            //         statusCode: 400,
            //         message: "Category ID already exists in another feature group.",
            //         data: {},
            //     };
            // }
        }

        // Validate productIds
        if (productIds.length) {
            const missingProductIds = await validateProductIds(productIds);
            if (missingProductIds.length) {
                return {
                    status: false,
                    statusCode: 400,
                    message: `Product ID(s) ${missingProductIds} don't exist.`,
                    data: {},
                };
            }

            // Check if productIds are already associated with another FeatureGroup
            const productIdAlreadyExists = await FeatureProduct.findAll({
                where: {
                    product_id: productIds,
                    feature_group_id: { [Op.ne]: featureGroupId }, // Exclude current FeatureGroup
                },
                attributes: ["id"],
            });
            if (productIdAlreadyExists.length) {
                return {
                    status: false,
                    statusCode: 400,
                    message: "Product ID(s) already exist in another feature group.",
                    data: {},
                };
            }
        }

        // Validate imageIds
        const imageIds = [...new Set(data.map(obj => obj.imageId).filter(id => id !== undefined && id !== null))];
        if (imageIds.length) {
            const missingImageIds = await validateMediaIds(imageIds);
            if (missingImageIds.length) {
                return {
                    status: false,
                    statusCode: 400,
                    message: `Image ID(s) ${missingImageIds} don't exist.`,
                    data: {},
                };
            }
        }

        // Start transaction
        const transaction = await sequelize.transaction();
        try {
            // Update FeatureGroup
            await featureGroup.update({
                category_id: categoryId,
            }, { transaction });

            // Fetch existing features for this FeatureGroup
            const existingFeatures = await Feature.findAll({
                where: { feature_group_id: featureGroupId },
                attributes: ['id'],
                raw: true,
            });
            const existingFeatureIds = existingFeatures.map(f => f.id);
            const providedFeatureIds = data.map(d => d.id).filter(id => id);

            // Update or create features
            for (const featureData of data) {
                if (featureData.id && existingFeatureIds.includes(featureData.id)) {
                    // Update existing feature
                    await Feature.update({
                        title: featureData.title,
                        description: featureData.description,
                        image_id: featureData.imageId,
                    }, {
                        where: { id: featureData.id, feature_group_id: featureGroupId },
                        transaction,
                    });
                } else {
                    // Create new feature
                    await Feature.create({
                        feature_group_id: featureGroupId,
                        title: featureData.title,
                        description: featureData.description,
                        image_id: featureData.imageId,
                    }, { transaction });
                }
            }

            // Delete features not in provided data
            const featuresToDelete = existingFeatureIds.filter(id => !providedFeatureIds.includes(id));
            if (featuresToDelete.length) {
                await Feature.destroy({
                    where: { id: featuresToDelete, feature_group_id: featureGroupId },
                    transaction,
                });
            }

            // Delete old FeatureProduct entries
            await FeatureProduct.destroy({
                where: { feature_group_id: featureGroupId },
                transaction,
            });

            // Create new FeatureProduct entries
            if (productIds.length) {
                const featureProductData = productIds.map(productId => ({
                    product_id: productId,
                    feature_group_id: featureGroupId,
                }));
                await FeatureProduct.bulkCreate(featureProductData, { transaction });
            }

            await transaction.commit();

            return {
                status: true,
                statusCode: 200,
                message: "Feature Group and Features updated successfully.",
                data: {},
            };
        } catch (err) {
            await transaction.rollback();
            throw err;
        }
    } catch (err) {
        console.error(err);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong during feature group update.",
            data: {},
        };
    }
};

exports.delete = async (featureGroupId) => {
    try {
        // Check if FeatureGroup exists
        const existingFeatureGroup = await FeatureGroup.findByPk(featureGroupId);
        if (!existingFeatureGroup) {
            return {
                status: false,
                statusCode: 400,
                message: "Feature Group ID does not exist.",
                data: {},
            };
        }

        // Start transaction
        const transaction = await sequelize.transaction();
        try {
            // Delete related FeatureProducts
            await FeatureProduct.destroy({
                where: { feature_group_id: featureGroupId },
                transaction,
            });

            // Delete related Features
            await Feature.destroy({
                where: { feature_group_id: featureGroupId },
                transaction,
            });

            // Delete the FeatureGroup
            await FeatureGroup.destroy({
                where: { id: featureGroupId },
                transaction,
            });

            await transaction.commit();

            return {
                status: true,
                statusCode: 200,
                message: "Feature Group deleted successfully.",
                data: {},
            };

        } catch (err) {
            await transaction.rollback();
            throw err;
        }

    } catch (err) {
        console.error(err);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong during feature group deletion.",
            data: {},
        };
    }
};

exports.getProductsForCategory = async (categoryId) => {
    try {
        // Check if FeatureGroup exists
        const productsFromCategory = await ProductCategory.findAll({
            where: { category_id: categoryId },
            attributes: ["product_id"],
            raw: true
        });

        if (!productsFromCategory.length) {
            return {
                status: true,
                statusCode: 200,
                message: "No products belong to this category.",
                data: {},
            };
        }

        const productIds = productsFromCategory.map(prod => prod.product_id);

        // Removing product IDs that already have features
        const featuredProducts = await FeatureProduct.findAll({
            where: { product_id: productIds },
            attributes: ["product_id"],
            raw: true
        });
        const featuredProductIds = featuredProducts.map(fp => fp.product_id);
        const unFeaturedProductIds = productIds.filter(id => !featuredProductIds.includes(id));

        const products = await Product.findAll({
            where: { id: unFeaturedProductIds },
            attributes: ["id", "title", "price", "thumbnail_image"],
            raw: true
        });

        const mediaIds = products.map(prod => prod.thumbnail_image).filter(prod => prod != null && prod != undefined);
        const mediaImages = await Media.findAll({
            where: { id: mediaIds },
            attributes: ["id", [fn('CONCAT', process.env.AWS_URL, '/', col('file')), 'thumbnail']],
            raw: true,
        });

        const mappedProducts = products.map(prod => {
            const image = mediaImages.find(image => image.id === prod.thumbnail_image)?.thumbnail || helpers.getImageUrl()
            return {
                ...prod,
                thumbnail_image: image
            }
        });
        // console.log("mappedProducts", mappedProducts)


        return {
            status: true,
            statusCode: 200,
            message: "Products fetched successfully.",
            data: mappedProducts,
        };
        
    } catch (err) {
        console.error(err);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong!.",
            data: {},
        };
    }
};

// Helper Functions
const validateCategoryId = async (categoryId) => {
    try {
        const categoryExists = await Category.findByPk( categoryId, { attributes: ["id"] } );
        if (!categoryExists) return false;

        return true;
    } catch (err) {
        throw err;
    }
};



