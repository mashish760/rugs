const { generateSlug } = require("../../config/helpers");
const Brand = require("../../models/brandModel");
const Media = require("../../models/mediaModel");
const { Op, fn, col } = require("sequelize");
const ProductCategory = require("../../models/productCategory");
const Product = require("../../models/productModel");
// List brands (with search & pagination)
exports.list = async (query) => {
  try {
    const { search, page = 1, limit = 10, filterByCategoryId } = query;
    const offset = (page - 1) * limit;

    const whereCondition = {
      ...(search && {
        name: { [Op.like]: `%${search}%` }
      }),
    };

    if (filterByCategoryId) {
      const productsForCategory = await ProductCategory.findAll({ where: { category_id: filterByCategoryId } });
      const productIdsForCategory = productsForCategory.map(prod => prod.product_id);
      
      const products = await Product.findAll({
        attributes: ["brand_id"],
        where: { id: productIdsForCategory },
        raw: true
      });

      const brandIds = products.map(prod => prod.brand_id);
      const uniqueBrandIds = [...(new Set(brandIds))];
      whereCondition.id = uniqueBrandIds;
    }

    const { rows, count } = await Brand.findAndCountAll({
      where: whereCondition,
      include:{
        model: Media,
        as: "brandImage",
        attributes: ['id', 'name', [fn('CONCAT', process.env.AWS_URL, '/', col('file')), 'file']],
        // attributes: ["id", "file"],
      },
      attributes: ["id", "name", "status", "slug", "sequence_number"],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [
        [fn('ISNULL', col('sequence_number')), 'ASC'],
        [col('sequence_number'), 'ASC'],
        ['created_at', 'ASC']
      ],
    });

    return {
      status: true,
      statusCode: 200,
      message: "Brands retrieved successfully.",
      data: {
        brands: rows,
        totalRecords: count,
        totalPages: Math.ceil(count / limit),
        currentPage: parseInt(page),
      },
    };
} catch (error) {
  console.log(error);
  return { status: false, statusCode: 500, message: "Error retrieving brands", data: {} };
}
};

// Store brand
exports.store = async (reqBody) => {
  try {
    const slug = generateSlug(reqBody.name);
    const newBrand = await Brand.create({
      name: reqBody.name,
      brand_image: reqBody.brand_image, // pass image path or URL
      slug,
      status: reqBody.status || "active",
    });

    return { status: true, statusCode: 201, message: "Brand created successfully.", data: newBrand };
  } catch (error) {
    console.log(error);
    return { status: false, statusCode: 500, message: "Error creating brand", data: {} };
  }
};

// Update brand
exports.update = async (reqBody, reqParam) => {
  try {
    const brand = await Brand.findByPk(reqParam.id);
    if (!brand) {
      return { status: false, statusCode: 404, message: "Brand not found", data: {} };
    }

    await brand.update({
      name: reqBody.name,
      brand_image: reqBody.brand_image,
      status: reqBody.status,
      slug: reqBody.slug
    });

    return { status: true, statusCode: 200, message: "Brand updated successfully.", data: brand };
  } catch (error) {
    console.log(error);
    return { status: false, statusCode: 500, message: "Error updating brand", data: {} };
  }
};

// Update status only
exports.updateStatus = async (reqBody) => {
  try {
    await Brand.update(
      { status: reqBody.status },
      { where: { id: reqBody.id } }
    );
    return { status: true, statusCode: 200, message: "Status updated successfully", data: {} };
  } catch (error) {
    console.log(error);
    return { status: false, statusCode: 500, message: "Error updating status", data: {} };
  }
};

// Delete brand
exports.delete = async (reqParam) => {
  try {
    const brand = await Brand.findByPk(reqParam.id);
    if (!brand) {
      return { status: false, statusCode: 404, message: "Brand not found", data: {} };
    }

    await brand.destroy();

    return { status: true, statusCode: 200, message: "Brand deleted successfully", data: {} };
  } catch (error) {
    console.log(error);
    return { status: false, statusCode: 500, message: "Error deleting brand", data: {} };
  }
};

exports.sequencing = async (brandIds) => {
  try {
    brandIds = Array.isArray(brandIds) ?
      brandIds
      : (() => {
        try { return JSON.parse(brandIds) }
        catch { return null; }
      })();

    // console.log("brandIds:", brandIds)

    if (!brandIds || !brandIds.length ) {
      return { status: false, statusCode: 422, message: "Either array was not provided or an empty array was provided!", data: {} };
    }

    const uniqueBrandIds = Array.from(new Set(brandIds));

    if (brandIds.length != uniqueBrandIds.length) {
      return { status: false, statusCode: 422, message: "Duplicate IDs found in array!", data: {} };
    }

    const brandsUpdate = brandIds.map((id, index) => 
      Brand.update(
        { sequence_number: index + 1 },
        { where: { id: id } }
      )
    );

    await Promise.all(brandsUpdate);

    return { status: true, statusCode: 200, message: "Brands updated successfully", data: {} };
  } catch (error) {
    console.log(error);
    return { status: false, statusCode: 500, message: "Error deleting brand", data: {} };
  }
};
