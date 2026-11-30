const Category = require("../../models/categoryModel");
const Media = require("../../models/mediaModel");
const { Op, fn, col, literal } = require("sequelize");
const path = require('path');
const { getImageUrl, generateSlug } = require('../../config/helpers');
const fs = require('fs');
const ProductCategory = require("../../models/productCategory");
const Product = require("../../models/productModel");

exports.list = async (reqBody) => {
    try {
        const { search, page = 1, limit = 10, flag, parentId = undefined, filterByBrandId } = reqBody;
        const offset = (page - 1) * limit;
        const whereCondition = {};

        // Search filter
        if (search) {
            whereCondition.name = { [Op.like]: `%${search}%` };
        }

        const productWhereCondition = { status: { [Op.ne]: "Archived" } }
        if (filterByBrandId) {
            productWhereCondition.brand_id = filterByBrandId;
        }

        // Flag-based filter
        if (flag === "category") {
            whereCondition.parent_id = null;
            whereCondition.status = "active";
        } else if (flag === "subcategory") {
            whereCondition.parent_id = { [Op.ne]: null };
            whereCondition.status = "active";
        } else if (flag === "subcategoryParent") {
            whereCondition.parent_id = parentId;
            whereCondition.status = "active";
        } else if (flag === "both") {
            whereCondition.status = "active";
        }

        // const categories = await Category.findAll({
        //     where: whereCondition,
        //     attributes: {
        //         include: [
        //             [
        //                 fn("COUNT", col("productCategories->product_id")),
        //                 "product_count"
        //             ]
        //         ]
        //     },
        //     include: [
        //         {
        //             model: ProductCategory,
        //             as: "productCategories",
        //             attributes: [],
        //             include: [
        //                 {
        //                     model: Product,
        //                     attributes: [],
        //                     as: "product",
        //                     where: { status: { [Op.ne]: "Archived" } },
        //                     required: false
        //                 }
        //             ],
        //             required: false
        //         },
        //         {
        //             model: Category,
        //             as: "parent_category",
        //             attributes: ["name"],
        //         },
        //         { model: Media, as: "imageData", attributes: ["id", "file"] },
        //         { model: Media, as: "iconData", attributes: ["id", "file"] },
        //         { model: Media, as: "metaData", attributes: ["id", "file"] },
        //     ],
        //     limit: parseInt(limit),
        //     offset: parseInt(offset),
        //     order: [["created_at", "DESC"]],
        //     group: ["Category.id"],
        //     distinct: true
        // });

        const categories = await Category.findAll({
            where: whereCondition,
            attributes: {
                include: [
                    [
                        literal(`COUNT(productCategories.product_id)`),
                        "product_count"
                    ]
                ]
            },
            include: [
                {
                    model: ProductCategory,
                    as: "productCategories",
                    attributes: [],
                    include: [
                        {
                            model: Product,
                            as: "product",
                            attributes: [],
                            where: productWhereCondition,
                            required: false
                        }
                    ],
                    required: false
                },
                {
                    model: Category,
                    as: "parent_category",
                    attributes: ["name"],
                },
                { model: Media, as: "imageData", attributes: ["id", "file"] },
                { model: Media, as: "iconData", attributes: ["id", "file"] },
                { model: Media, as: "metaData", attributes: ["id", "file"] },
            ],
            group: ["Category.id"],
            order: [
                [fn('ISNULL', col('Category.sequence_number')), 'ASC'],
                [col('Category.sequence_number'), 'ASC'],
                ['created_at', 'ASC']
            ],
            limit: parseInt(limit),
            offset: parseInt(offset),
            subQuery: false,
            distinct: true
        });

        const count = await Category.count({ where: whereCondition });

        const formattedCategories = categories.map((category) => ({
            id: category?.id,
            name: category?.name,
            slug: category?.slug,
            description: category?.description,
            meta_title: category?.meta_title,
            meta_description: category?.meta_description,
            image: getImageUrl(category.imageData?.file),
            icon: getImageUrl(category.iconData?.file),
            meta_icon: getImageUrl(category.metaData?.file),
            status: category?.status,
            parent_category_name: category?.parent_category?.name ?? null,
            product_count: category.get("product_count") ?? 0
        }));

        return {
            status: true,
            statusCode: 200,
            message: "Data retrieved successfully.",
            data: {
                categories: formattedCategories,
                totalRecords: count,
                totalPages: Math.ceil(count / limit),
                currentPage: parseInt(page),
            },
        };

    } catch (error) {
        console.error("Error fetching categories:", error);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong while retrieving categories.",
            data: {},
        };
    }
};

exports.getCategoryProductCounts = async () => {
  try {
    const categories = await Category.findAll({
      attributes: [
        "id",
        "name",
        [fn("COUNT", col("productCategories->Product.id")), "product_count"] // ✅ FIXED ALIAS
      ],
      include: [
        {
          model: ProductCategory,
          as: "productCategories",
          attributes: [],
          required: false,
          include: [
            {
              model: Product,
              attributes: [],
              where: { status: { [Op.ne]: "Archived" } },
              required: false
            }
          ]
        }
      ],
      group: ["Category.id"],
      order: [["name", "ASC"]],
      raw: true
    });

    return {
      status: true,
      statusCode: 200,
      message: "Category product counts retrieved successfully",
      data: categories
    };

  } catch (error) {
    console.error("Error getting category counts:", error);

    return {
      status: false,
      statusCode: 500,
      message: "Failed to retrieve category product counts",
      data: []
    };
  }
};

exports.store = async (reqBody, req) => {
    try {
        const slug = generateSlug(reqBody.name);
        const category = await Category.create({
            name: reqBody.name,
            description: reqBody.description,
            parent_id: reqBody.parent_id || null,
            meta_title: reqBody.meta_title,
            hover_image: reqBody.hover_image,
            meta_description: reqBody.meta_description,
            image: reqBody.image,
            icon: reqBody.icon,
            meta_image: reqBody.meta_image,
            slug
        });
        return { status: true, statusCode: 200, message: "Category Created Successfully.", data: {} };

    } catch (error) {
        console.log(error);
        return { status: false, statusCode: 500, message: "Something went wrong during category creation.", data: {} };
    }
};

exports.update = async (reqBody, reqParam) => {
    try {
        if (!reqParam.id) {
            return { status: false, statusCode: 400, message: "Invalid category ID.", data: {} };
        }

        const category = await Category.findOne({ where: { id: reqParam.id, status: "active" } });
        if (!category) {
            return { status: false, statusCode: 404, message: "Category not found.", data: {} };
        }

        const [updatedCount] = await Category.update(
            {
                name: reqBody.name,
                description: reqBody.description,
                parent_id: reqBody.parent_id,
                meta_title: reqBody.meta_title,
                hover_image: reqBody.hover_image,
                meta_description: reqBody.meta_description,
                image: reqBody.image,
                icon: reqBody.icon,
                meta_image: reqBody.meta_image,
            },
            { where: { id: reqParam.id } }
        );

        if (updatedCount === 0) {
            return { status: false, statusCode: 400, message: "Update failed.", data: {} };
        }

        return { status: true, statusCode: 200, message: "Category Updated Successfully.", data: {} };

    } catch (error) {
        console.log(error);
        return { status: false, statusCode: 422, message: "Something went wrong.", data: {} };
    }
};

exports.destroy = async (reqParam) => {
    try {
        const getAdminData = await Category.destroy({
            where: { id: reqParam.id }
        });

        return { status: true, statusCode: 200, message: "delete successful", data: {} };
    } catch (error) {
        return { status: false, statusCode: 422, message: "Something went wrong.", data: {} };

    }
};

exports.updateStatus = async (reqBody) => {
    try {
        const category = await Category.update(
            {
                status: reqBody.status
            },
            { where: { id: reqBody.id } }
        );
        return { status: true, statusCode: 200, message: "Status Changed Successfully.", data: {} };
    } catch (error) {
        return { status: false, statusCode: 422, message: "Something went wrong.", data: {} };

    }
};

exports.view = async (reqParam) => {
    try {
        const id = reqParam.id;

        const category = await Category.findOne({
            where: { id },
            attributes: [
                "id",
                "name",
                "description",
                "parent_id",
                "image",
                "icon",
                "meta_title",
                "meta_description",
                "meta_image",
                "status"
            ],
            include: [
                {
                    model: Category,
                    as: "parent_category",
                    attributes: ["name"],
                },
                { model: Media, as: "imageData", attributes: ["id", "file"] },
                { model: Media, as: "hoverImage", attributes: ["id", "file"] },
                { model: Media, as: "iconData", attributes: ["id", "file"] },
                { model: Media, as: "metaData", attributes: ["id", "file"] },
            ],
        });

        if (!category) {
            return {
                status: false,
                statusCode: 404,
                message: "Category not found.",
                data: {},
            };
        }
        
        const formattedCategory = {
            id: category.id,
            name: category.name,
            description: category.description,
            parent_id: category.parent_id,
            meta_title: category.meta_title,
            meta_description: category.meta_description,
            image: (category.imageData?.file && category.image)
                ? {
                    file: getImageUrl(category.imageData.file),
                    id: category.image
                }
                : null,
            hoverImage: (category.hoverImage?.file && category.hover_image)
                ? {
                    file: getImageUrl(category.hoverImage.file),
                    id: category.hover_image
                }
                : null,
            icon: (category.iconData?.file && category.icon)
                ? {
                    file: getImageUrl(category.iconData.file),
                    id: category.icon
                }
                : null,

            meta_icon: (category.metaData?.file && category.meta_image)
                ? {
                    file: getImageUrl(category.metaData.file),
                    id: category.meta_image
                }
                : null,
            status: category.status,
            parent_category_name: category.parent_category?.name ?? null
        };

        return {
            status: true,
            statusCode: 200,
            message: "Category details fetched successfully.",
            data: formattedCategory,
        };

    } catch (error) {
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong while retrieving Category details.",
            data: {},
        };
    }
};

exports.mainCategorylist = async (reqBody) => {
    try {
        const { search } = reqBody;

        const whereCondition = {
            status: 'active',
            parent_id: null,
            ...(search && {
                name: {
                    [Op.like]: `%${search}%`,
                },
            }),
        };

        const categories = await Category.findAll({
            where: whereCondition,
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
            id: category?.id,
            name: category?.name,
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
        console.error("Error fetching categories:", error);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong while retrieving categories.",
            data: {},
        };
    }
};

exports.sequencing = async (categoryIds) => {
  try {
    categoryIds = Array.isArray(categoryIds) ?
      categoryIds
      : (() => {
        try { return JSON.parse(categoryIds) }
        catch { return null; }
      })();

    if (!categoryIds || !categoryIds.length ) {
      return { status: false, statusCode: 422, message: "Either array was not provided or an empty array was provided!", data: {} };
    }

    const uniqueCategoryIds = Array.from(new Set(categoryIds));

    if (categoryIds.length != uniqueCategoryIds.length) {
      return { status: false, statusCode: 422, message: "Duplicate IDs found in array!", data: {} };
    }

    const categoriesUpdate = categoryIds.map((id, index) => 
      Category.update(
        { sequence_number: index + 1 },
        { where: { id: id } }
      )
    );

    await Promise.all(categoriesUpdate);

    return { status: true, statusCode: 200, message: "Categories updated successfully", data: {} };
  } catch (error) {
    console.log(error);
    return { status: false, statusCode: 500, message: "Error updating category", data: {} };
  }
};
