const Category = require("../../models/categoryModel");
const { Op, fn, col } = require("sequelize");
const { getImageUrl } = require('../../config/helpers');
const Media = require("../../models/mediaModel");
const Product = require("../../models/productModel");
const ProductCategory = require("../../models/productCategory");

exports.list = async (query, reqBody) => {
    try {
        const { search } = reqBody;
        const { filterByBrandId } = query;
        const baseCondition = { status: 'active' };
        const searchCondition = search ? {
            name: { [Op.like]: `%${search}%` }
        } : {};

        const filterByBrandProducts = {}
        if (filterByBrandId) {
            const productsByBrand = await Product.findAll({
                attributes: ["id"],
                where: { brand_id: filterByBrandId },
                raw: true
            });

            const productIds = productsByBrand.map(prod => prod.id);
            filterByBrandProducts.product_id = productIds;
        }

        // console.log("filterByBrandProducts:", filterByBrandProducts)

        const categories = await Category.findAll({
            where: {
                ...baseCondition,
                parent_id: null,
                ...searchCondition
            },
            include: [
                {
                    model: ProductCategory,
                    where: filterByBrandProducts,
                    attributes: ["id"],
                    as: "productCategories",
                    required: true
                },
                {
                    model: Category,
                    as: "subcategories",
                    where: {
                        ...baseCondition,
                        ...searchCondition
                    },
                    required: false,
                    include: [
                        { model: Media, as: "imageData", attributes: ["id", "file"] },
                        { model: Media, as: "iconData", attributes: ["id", "file"] },
                        { model: Media, as: "metaData", attributes: ["id", "file"] }
                    ]
                },
                { model: Media, as: "imageData", attributes: ["id", "file"] },
                { model: Media, as: "hoverImage", attributes: ["id", "file"] },
                { model: Media, as: "iconData", attributes: ["id", "file"] },
                { model: Media, as: "metaData", attributes: ["id", "file"] }
            ],
            order: [
                [fn('ISNULL', col('Category.sequence_number')), 'ASC'],
                [col('Category.sequence_number'), 'ASC'],
                ['created_at', 'ASC']
            ]
        });

        const categoryIds = categories.map(cat => cat.id);
        const productCategories = await ProductCategory.findAll({
            where: { category_id: categoryIds },
            raw: true
        });

        const formatCategory = (category) => ({
            id: category?.id,
            name: category?.name,
            description: category?.description,
            meta_title: category?.meta_title,
            slug: category?.slug,
            meta_description: category?.meta_description,
            image: getImageUrl(category.imageData?.file),
            hover_image:category.hoverImage?.file?getImageUrl(category.hoverImage?.file):null,
            icon: getImageUrl(category.iconData?.file),
            meta_icon: getImageUrl(category.metaData?.file),
            subcategories: category.subcategories?.map(formatCategory) || [],
            productCount: productCategories.filter(pc => pc.category_id == category.id).filter(Boolean)?.length
        });

        const formattedCategories = categories.map(formatCategory);

        return {
            status: true,
            statusCode: 200,
            message: "Data retrieved successfully",
            data: { categories: formattedCategories }
        };

    } catch (error) {
        console.error("Error fetching categories:", error);
        return {
            status: false,
            statusCode: 500,
            message: "Failed to retrieve categories",
            data: {}
        };
    }
};

exports.subcategory = async (reqParam) => {
    try {
        let { id } = reqParam;
        if (isNaN(id)) {
            const categories = await Category.findOne({
                where: {
                    status: 'active',
                    slug: id,
                },
            })
            id = categories?.id || 0
        }
       
        const categories = await Category.findAll({
            where: {
                status: 'active',
                parent_id: id,
            },
            include: [
                {
                    model: Category,
                    as: "parent_category",
                    attributes: ["name"],
                },
                { model: Media, as: "imageData", attributes: ["id", "file"] },
                { model: Media, as: "iconData", attributes: ["id", "file"] },
                { model: Media, as: "metaData", attributes: ["id", "file"] },
            ],
            order: [["created_at", "DESC"]],
        });
        const formattedCategories = categories.map((category) => ({
            id: category.id,
            name: category.name,
            description: category.description,
            meta_title: category.meta_title,
            meta_description: category.meta_description,
            parent_id: category.parent_id,
            slug: category?.slug,
            image: getImageUrl(category.imageData?.file),
            icon: getImageUrl(category.iconData?.file),
            meta_icon: getImageUrl(category.metaData?.file),
            parent_category_name: category?.parent_category?.name ?? null
        }));

        return {
            status: true,
            statusCode: 200,
            message: "Data retrieved successfully.",
            data: {
                categories: formattedCategories,
            },
        };
    } catch (error) {
        console.error("Error fetching subcategories:", error);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong while retrieving subcategories.",
            data: {},
        };
    }
};