const Product = require("../../models/productModel");
const ProductVariant = require("../../models/productVariantModel");
const Category = require("../../models/categoryModel");
const ProductCategory = require("../../models/productCategory");
const VarientImage = require("../../models/varientImageModel");
const ProductColor = require("../../models/productColorModel");
const ProductAttribute = require("../../models/productAttributeModel");
const ProductAttributeValue = require("../../models/productAttributeValueModel");
const ProductMedia = require("../../models/productMediaModel");
const Media = require("../../models/mediaModel");
const Color = require("../../models/colorModel");
const Attribute = require("../../models/attributeModel");
const WishList = require("../../models/wishListModel");
const AttributeValueModel = require("../../models/attributeValueModel");
const ProductTagModel = require("../../models/ProductTagModel");
const FeatureProductModel = require("../../models/featureProductModel");
const FeatureGroup = require("../../models/featureGroupModel");
const ProductVariantCombination = require("../../models/productVarientCombinationModel"); 
const Cart = require("../../models/cartModel");
const HotList = require("../../models/hotList");
const HotListProduct = require("../../models/hotListProducts");
const Feature = require("../../models/featureModel");
const RecentView = require("../../models/recentViewModel");
const Tag = require("../../models/tagModel");
const { Op, fn, col, literal, Sequelize } = require("sequelize");
const { getImageUrl, getAverageRating, getAverageRatingForBrand } = require('../../config/helpers');
const OrderDetail = require("../../models/oderDetailsModels");
const Brand = require("../../models/brandModel");
const CustomerReview = require("../../models/customerReviewModel");
const sequelize = require("../../config/database");
const { getReviewsByProductId } = require("./reviewService");

exports.list = async (reqBody, userId, headers) => {
  try {
    let {
      search,
      page = 1,
      limit = 10,
      category_id,
      attribute_value_ids,
      sort,
      sub_category_id,
      brand_id = undefined,
      brand_name = undefined,
      trending = null,
      featured = null,
      in_stock_first = null
    } = reqBody;

    if (brand_name) {
      if (!isNaN(brand_name)) {
        brand_id = parseInt(brand_name);
        brand_name = undefined;
      }
    }

    const attributeIdsArray = JSON.parse(attribute_value_ids || "[]");

    const pageNumber = parseInt(page);
    const pageLimit = parseInt(limit);
    const offset = (pageNumber - 1) * pageLimit;
    const platform_id = headers?.platform_id || reqBody?.platform_id || null;

    // Handle both single and array values for brand_id
    let brandCondition = {};
    if (brand_id) {
      if (typeof brand_id === 'string' && brand_id.startsWith('[')) {
        brandCondition = { brand_id: { [Op.in]: JSON.parse(brand_id) } };
      } else {
        brandCondition = { brand_id };
      }
    }

    const whereCondition = {
      status: "active",
      ...brandCondition,
      ...(search && {
        title: {
          [Op.like]: `%${search}%`,
        },
      }),
    };

    if (featured) whereCondition.is_featured = 'yes';
    if (trending) whereCondition.is_trending = 'yes';

    if (sub_category_id) {
      whereCondition.sub_category = sub_category_id;
    }

    // let orderBy = [
    //   [sequelize.literal(`CASE WHEN quantity > 0 THEN 0 ELSE 1 END`), "ASC"],
    //   [Sequelize.literal('(priority = 0)'), 'ASC'],
    //   ['priority', 'ASC']
    // ];
    let orderBy = [
      [sequelize.literal(`CASE WHEN quantity > 0 THEN 0 ELSE 1 END`), "ASC"],
      ['priority', 'ASC'],
      [sequelize.literal('RAND()')]
    ];
    
    if (sort === "price_high_to_low") {
      orderBy = [["price", "DESC"]];
    } else if (sort === "price_low_to_high") {
      orderBy = [["price", "ASC"]];
    } else if (sort === "just_lunch") {
      orderBy = [["created_at", "DESC"]];
    } else if (sort === "a_z") {
      orderBy = [["title", "ASC"]];
    } else if (sort === "z_a") {
      orderBy = [["title", "DESC"]];
    } else if (sort === "best_selling") {
      orderBy = [
        [literal('(SELECT COUNT(*) FROM order_details WHERE order_details.product_id = Product.id)'), 'DESC'],
        ['id', 'DESC']
      ];
    }

    // Handle both single and array values for category_id in include
    let categoryWhereCondition = {};
    if (category_id) {
      if (typeof category_id === 'string' && category_id.startsWith('[')) {
        // console.log("category_id:", category_id)
        categoryWhereCondition = { category_id: { [Op.in]: JSON.parse(category_id) } };
      } else {
        categoryWhereCondition = { category_id };
      }
    }

    // console.log("categoryWhereCondition:", categoryWhereCondition)

    const { rows, count } = await Product.findAndCountAll({
      where: whereCondition,
      attributes: ["id", "title", "thumbnail_image", "price", "sku", "status", "compare_price", "quantity", "created_at", "slug", "priority"],
      include: [
        {
          model: Media,
          as: "Thumbnail",
          attributes: ["id", "file"],
        },
        {
          model: ProductCategory,
          attributes: ["product_id", "category_id"],
          required: !!category_id, // Only require if category_id is provided
          where: category_id ? categoryWhereCondition : undefined,
          include: [
            {
              model: Category,
              attributes: ["id", "name"],
            },
          ],
        },
        {
          model: Media,
          as: "hoverImage",
          attributes: ["id", "file"],
        },
        {
          model: ProductMedia,
          attributes: ["product_id", "media_id"],
          include: [
            {
              model: Media,
              attributes: ["id", "file"],
            },
          ],
        },
        {
          model: ProductAttribute,
          attributes: ["product_id", "attribute_id"],
          required: attributeIdsArray.length > 0,
          include: [
            {
              model: ProductAttributeValue,
              where: attributeIdsArray.length > 0 ? { attribute_value_id: attributeIdsArray } : undefined,
              required: attributeIdsArray.length > 0,
              include: [
                {
                  model: AttributeValueModel,
                  as: "attribute_value",
                  attributes: ["id", "name", "color_code"],
                },
              ],
            },
            {
              model: Attribute,
              as: "attribute",
              attributes: ["id", "name"],
            },
          ],
        },
        {
          model: Brand,
          attributes: ["id", "name"],
          ...(brand_name && {
            where: { name: { [Op.like]: `%${brand_name}%` } }
          }),
        },
        { model: ProductVariant }
      ],
      distinct: true,
      limit: pageLimit,
      offset: offset,
      order: orderBy,
    });

    const productIds = rows.map((product) => product.id);

    // Fetch wishlisted product IDs
    let wishlistedProductIds = new Set();
    if (productIds.length > 0) {
      const wishlistedItems = await WishList.findAll({
        where: {
          ...(platform_id ? { platform_id: platform_id } : { platform_id: userId } ),
          product_id: productIds,
        },
        attributes: ["product_id"],
      });
      wishlistedProductIds = new Set(wishlistedItems.map((item) => item.product_id));
    }

    // Fetch cart quantities for these products
    let cartItemsMap = new Map();
    if ((userId || platform_id) && productIds.length > 0) {
      let cartItems;
      if (userId) {
        cartItems = await Cart.findAll({
          where: {
            user_id: userId,
            product_id: productIds,
          },
          attributes: ["product_id", "total_qtn"],
        });
      } else {
        cartItems = await Cart.findAll({
          where: {
            plat_form_id: platform_id,
            product_id: productIds,
          },
          attributes: ["product_id", "total_qtn"],
        });
      }

      cartItems.forEach((item) => {
        cartItemsMap.set(item.product_id, item.total_qtn);
      });
    }

    const ratingRows = await CustomerReview.findAll({
      where: { is_approved: true, product_id: productIds },
      attributes: [
        "product_id",
        [sequelize.fn("AVG", sequelize.col("rating")), "avgRating"],
        [sequelize.fn("COUNT", sequelize.col("id")), "totalReviews"]
      ],
      group: ["product_id"],
      raw: true
    });

    const ratingMap = new Map();
    ratingRows.forEach(r => {
      ratingMap.set(r.product_id, {
        avgRating: Number(r.avgRating) || 0,
        totalReviews: Number(r.totalReviews) || 0
      });
    });

    const products = rows.map((product) => {
      const mediaId = product?.ProductMedia?.[0]?.Medium?.file || null;
      const total_quantity = product.ProductVariants?.length
        ? product.ProductVariants?.reduce(
          (sum, variant) => sum + (variant.stack_quantity || 0),
          0
        )
        : product.quantity;

      const base_price = product.price;
      const compare_price = product.compare_price || 0;
      const discount =
        compare_price > 0 ? ((compare_price - base_price) / compare_price) * 100 : 0;
      const hasVariants = (product.ProductVariants?.length || 0) > 0;
      const rating = ratingMap.get(product.id) || { avgRating: 0, totalReviews: 0 };

      return {
        id: product.id,
        title: product.title,
        base_price: base_price,
        compare_price: compare_price,
        discount: discount.toFixed(2),
        sku: product.sku,
        priority: product.priority,
        status: product.status,
        thumbnail_url: getImageUrl(product.Thumbnail?.file),
        hover_url: product.hoverImage?.file ? getImageUrl(product.hoverImage?.file) : mediaId ? mediaId : null,
        total_quantity,
        is_variant: hasVariants,
        wishlist: wishlistedProductIds.has(product.id),
        cart_quantity: cartItemsMap.get(product.id) || 0,
        variant_id: product?.ProductVariants?.length === 1 ? product?.ProductVariants?.[0]?.id : null,
        variants: product?.ProductVariants,
        slug: product?.slug,
        brand: product?.Brand,
        avg_rating: rating.avgRating,
        total_reviews: rating.totalReviews
      };
    });

    // console.log("lakjsdhf")

    return {
      status: true,
      statusCode: 200,
      message: "Data retrieved successfully.",
      data: {
        products,
        totalRecords: count,
        totalPages: Math.ceil(count / pageLimit),
        currentPage: pageNumber,
      },
    };
  } catch (error) {
    console.error("Product list error:", error);
    return {
      status: false,
      statusCode: 422,
      message: "Something went wrong while retrieving product.",
      data: {},
    };
  }
};

exports.view = async (reqParam, reqBody, headers, userId) => {
  try {

    let { id } = reqParam;

    let query = {};
    if (!isNaN(id)) {
      query.id = parseInt(id);
    } else {
      query.slug = id;
    }

    const platform_id = headers?.['platform-id'] || reqBody?.platform_id || userId;
    const varient_id = headers?.['varient_id'] || reqBody?.varient_id || null;

    const product = await Product.findOne({
      where: query,
      include: [
        { model: Media, as: "Thumbnail", attributes: ["id", "file"] },
        { model: Media, as: "video", attributes: ["id", "file"] },
        { model: Media, as: "metaImage", attributes: ["id", "file"] },
        {
          model: ProductCategory,
          attributes: ["product_id", "category_id"],
          include: [{ model: Category, attributes: ["id", "name"] }],
        },
        {
          model: ProductMedia,
          attributes: ["product_id", "media_id"],
          include: [{ model: Media, attributes: ["id", "file"] }],
        },
        {
          model: ProductAttribute,
          attributes: ["product_id", "attribute_id"],
          include: [
            {
              model: Attribute,
              as: "attribute",
              attributes: ["id", "name"],
            },
            {
              model: ProductAttributeValue,
              attributes: ["product_attribute_id", "attribute_value_id"],
              include: [
                {
                  model: AttributeValueModel,
                  as: "attribute_value",
                  attributes: ["id", "name", "color_code"],
                },
              ],
            },
          ],
        },
        {
          model: ProductVariant,
          attributes: ["id", "name", "sku", "price", "stack_quantity", "combination", "main_image_id"],
          include: [
            {
              model: VarientImage,
              include: [
                {
                  model: Media,
                  as: "file",
                  attributes: ["id", "file"],
                },
              ],
            },
            {
              model: Media,
              as: "mainImage",
              attributes: ["id", "file"],
            }
          ],
        },
      ],
    });

    if (!product) {
      return {
        status: false,
        statusCode: 404,
        message: "Product not found.",
        data: {},
      };
    }

    id = product?.id;
    let isWishlisted = false;
    let select_varient = "[]";
    if (platform_id) {
      const wishlistItem = await WishList.findOne({
        where: { platform_id, product_id: id },
      });
      isWishlisted = !!wishlistItem;
      select_varient = wishlistItem?.combination;
    }

    const mapItems = (items, mapper) => items?.map(mapper) || [];

    const categories = mapItems(product.ProductCategories, (pc) => ({
      id: pc.Category?.id,
      name: pc.Category?.name,
    }));

    const media = (product.ProductMedia || [])
      .map((pm) => {
        if (pm.Medium?.id && pm.Medium?.file) {
          return {
            id: pm.Medium.id,
            file: getImageUrl(pm.Medium.file),
          };
        }
        return null;
      })
      .filter(Boolean);

    const variants = mapItems(product.ProductVariants, variant => {
      let combination;
      if (variant.combination) {
        try {
          combination = JSON.parse(JSON.parse(variant.combination))
        } catch (err) {
          combination = [];
        }
      }

      return {
        id: variant.id,
        name: variant.name,
        sku: variant.sku,
        combination1: variant.combination,
        combination,
        price: variant.price,
        stock_quantity: variant.stack_quantity,
        main_image: variant.mainImage
          ? {
            id: variant.mainImage.id,
            file: getImageUrl(variant.mainImage.file),
          }
          : null,
        images: mapItems(variant.VarientImages, vi => ({
          id: vi.file?.id,
          file: getImageUrl(vi.file?.file),
        })),
      }
    });

    const attributes = mapItems(product.ProductAttributes, (pa) => ({
      id: pa.attribute?.id,
      name: pa.attribute?.name,
      values: mapItems(pa.ProductAttributeValues, (val) => ({
        id: val.attribute_value?.id,
        name: val.attribute_value?.name,
        color_code: val.attribute_value?.color_code,
      })),
    }));

    const hasVariants = (product.ProductVariants?.length || 0) > 0;

    const productID = product.id;
    const first_category_id = categories.length > 0 ? categories[0].id : null;
    const feature_product = await FeatureProductModel.findOne({
      where: { product_id: productID },
    });

    let groupID = null;

    if (feature_product) {
      groupID = feature_product.feature_group_id;
    } else {
      const featureGroup = await FeatureGroup.findOne({
        where: { category_id: first_category_id },
      });
      groupID = featureGroup?.id || null;
    }

    const featureData = await Feature.findAll({
      where: {
        feature_group_id: groupID,
      },
      include: [{
        model: Media,
        as: 'media',
        attributes: ["id", "file"]
      }],
    });

    const feature_data = featureData.map((feature) => ({
      id: feature.id,
      title: feature.title,
      description: feature.description,
      media: feature.media ? {
        id: feature.media.id,
        file: getImageUrl(feature.media.file),
      } : null,
    }));

    const combinations = await ProductVariantCombination.findAll({
      where: { product_id: id },
      attributes: ['product_varient_id', 'attribute_value_id'],
      include: [
        {
          model: AttributeValueModel,
          as: 'attribute_value',
          required: true,
          attributes: [],
          include: [
            {
              model: Attribute,
              as: 'attribute',
              where: { name: 'Color' },
              required: true,
              attributes: [],
            },
          ],
        },
      ],
      raw: true,
    });

    const uniqueMap = new Map();
    for (const item of combinations) {
      if (!uniqueMap.has(item.attribute_value_id)) {
        uniqueMap.set(item.attribute_value_id, item.product_varient_id);
      }
    }

    const reverseMap = new Map();
    for (const [attributeValueId, productVariantId] of uniqueMap.entries()) {
      reverseMap.set(productVariantId, attributeValueId);
    }

    const uniqueProductVariantIds = [...reverseMap.keys()];
    const mainImages = await ProductVariant.findAll({
      where: { id: uniqueProductVariantIds },
      include: [
        {
          model: Media,
          as: 'mainImage',
          attributes: ['id', 'file'],
        },
      ],
    });

    const colorImages = mainImages.map(variant => {
      const attributeValueId = reverseMap.get(variant.id);
      return {
        color_id: attributeValueId,
        main_image_url: variant.mainImage?.file
          ? getImageUrl(variant.mainImage.file)
          : null,
      };
    });

    const colorAttribute = attributes.find(attr => attr.name.toLowerCase() === "color");
    if (colorAttribute && colorImages) {
      colorAttribute.values = colorAttribute.values.map(colorValue => {
        const matchingImage = colorImages.find(
          img => img.color_id === colorValue.id
        );
        return {
          ...colorValue,
          image_url: matchingImage ? matchingImage.main_image_url : null
        };
      });
    }

    const cartWhereClause = {
      product_id: id,
      varient_id: varient_id
    };

    if (userId) cartWhereClause.user_id = userId;
    else cartWhereClause.plat_form_id = platform_id;
    const cartData = await Cart.findOne({ where: cartWhereClause });
    // console.log("cartData:", cartData);

    let cartVarient = null;
    if (cartData && cartData.varient_id) {
      cartVarient = await ProductVariant.findOne({
        where: {
          id: cartData.varient_id
        },
      });
    }

    const existingView = await RecentView.findOne({
      where: {
        platform_id: platform_id,
        product_id: id
      }
    });

    if (existingView) {
      await existingView.destroy();
    }
    
    const recentView = await RecentView.create({
      platform_id: platform_id,
      product_id: id
    });

    const { data: reviews } = await getReviewsByProductId(productID);

    let brand;
    let brandMedia;
    if (product.brand_id) brand = await Brand.findByPk(product.brand_id, { raw: true });
    if (brand) brandMedia = await Media.findByPk(brand.brand_image, { raw: true });

    const brandRating = await getAverageRatingForBrand({ productId: product.id });
    // console.log("brandRating:", brandRating)

    const cart_select_varient = cartVarient?.combination;
    const response = {
      id: product.id,
      title: product.title,
      description: product.description,
      min_purchase_qtn: product.min_purchase_qtn,
      max_purchase_qtn: product.max_purchase_qtn,
      detail: product.detail,
      technical_detail: product.technical_detail,
      thumbnail_url: getImageUrl(product.Thumbnail?.file),
      video_url: getImageUrl(product.video?.file, true),
      meta_image_url: getImageUrl(product.metaImage?.file),
      price: product.price,
      compare_price: product.compare_price,
      is_featured: product.is_featured,
      is_trending: product.is_trending,
      quantity: product.quantity,
      meta_title: product.meta_title,
      meta_description: product.meta_description,
      hsn_code: product.hsn_code,
      sku: product.sku,
      weight: product.weight,
      weight_unit: product.weight_unit,
      lenght: product.lenght,
      lenght_unit: product.lenght_unit,
      height: product.height,
      height_unit: product.height_unit,
      width: product.width,
      width_unit: product.width_unit,
      status: product.status,
      categories,
      media,
      variants,
      is_variant: hasVariants,
      attributes,
      wishlist: isWishlisted,
      select_varient:
        typeof select_varient === "string" && select_varient?.trim()
          ? JSON.parse(select_varient)
          : Array.isArray(select_varient)
            ? select_varient
            : [],
      feature_data,
      cart_added_qtn: cartData?.total_qtn,
      cart_data: cartData,
      cart_select_varient:
        typeof cart_select_varient === "string" && cart_select_varient?.trim()
          ? JSON.parse(cart_select_varient)
          : Array.isArray(cart_select_varient)
            ? cart_select_varient
            : [],
      reviews,
      brand: {
        id: brand.id,
        slug: brand.slug,
        name: brand.name,
        logo: getImageUrl(brandMedia?.file),
        rating: parseFloat(brandRating?.avgRating || 0).toFixed(2)
      }
    };

    return {
      status: true,
      statusCode: 200,
      message: "Product details fetched successfully.",
      data: response,
    };
  } catch (error) {
    console.error("Product view error:", error);
    return {
      status: false,
      statusCode: 500,
      message: "Something went wrong while retrieving product details.",
      data: {},
    };
  }
};

exports.addWishlist = async (reqBody, req) => {
  // const { platform_id, product_id, combination_value ,varient_id} = reqBody;
  const { platform_id, product_id } = reqBody;

  // const combination = JSON.stringify((combination_value || []).sort((a, b) => a - b));

  const existingItem = await WishList.findOne({
    where: { platform_id, product_id },
  });

  if (existingItem) {
    return {
      status: true,
      statusCode: 208,
      message: "Item already added to wishlist!",
      data: {
        id: existingItem.id,
        platform_id,
        product_id,
      },
    };
  } else {
    // const newItem = await WishList.create({ platform_id, product_id, combination,varient_id });
    const newItem = await WishList.create({ platform_id, product_id });

    return {
      status: true,
      statusCode: 201,
      message: "Added to wishlist",
      data: newItem,
    };
  }
};

exports.RemoveWishlist = async (reqBody, req) => {
  const { platform_id, product_id } = reqBody;
  const existingItem = await WishList.findOne({
    where: {
      platform_id,
      product_id,
    },
  });

  if (existingItem) {
    await WishList.destroy({ where: { id: existingItem.id } });

    return {
      status: true,
      statusCode: 200,
      message: "Removed from wishlist",
      data: { id: existingItem.id },
    };
  } else {
    return {
      status: false,
      statusCode: 404,
      message: "Item not found in wishlist",
      data: null,
    };
  }
};

exports.clearWishlist = async (reqBody, req) => {
  const { platform_id } = reqBody;

  await WishList.destroy({ where: { platform_id: platform_id } });
  return {
    status: true,
    statusCode: 200,
    message: "wishlist cleared successfully.",
    data: {},
  };
};

exports.getWishlist = async (query, headers, userId) => {
  try {
    const platform_id = userId || headers["platform-id"] || query.platform_id;
    const category_id = query.category_id;

    if (!platform_id) {
      return {
        status: false,
        statusCode: 400,
        message: "Platform ID is required",
        data: [],
      };
    }

    // ✅ Fetch wishlist → product → categories only
    const wishlistItems = await WishList.findAll({
      where: { platform_id },
      include: [
        {
          model: Product,
          as: "Product",
          attributes: [
            "id",
            "title",
            "thumbnail_image",
            "price",
            "sku",
            "status",
            "compare_price",
            "quantity",
            "slug"
          ],
          include: [
            {
              model: Media,
              as: "Thumbnail",
              attributes: ["id", "file"],
            },
            {
              model: ProductCategory,
              attributes: ["product_id", "category_id"],
              required: !!category_id,
              where: category_id ? { category_id } : undefined,
              include: [
                {
                  model: Category,
                  attributes: ["id", "name"],
                },
              ],
            },
          ],
        },
      ],
    });

    // ✅ Cart lookup (product only)
    const cartItems = await Cart.findAll({
      where: { plat_form_id: platform_id },
    });

    const cartMap = {};
    cartItems.forEach(cart => {
      const key = `${cart.product_id}`;
      cartMap[key] = cart.total_qtn;
    });

    // ✅ Prepare final output
    const data = wishlistItems.map(item => {
      const product = item.Product;

      const discount =
        product.compare_price && product.compare_price > 0
          ? (((product.compare_price - product.price) / product.compare_price) * 100).toFixed(2)
          : 0;

      const added_qtn = cartMap[product?.id] || 0;

      return {
        wishlist_id: item.id,
        product_id: product?.id,
        title: product?.title,
        price: product?.price,
        compare_price: product?.compare_price,
        slug: product?.slug,
        discount,
        sku: product?.sku,
        status: product?.status,
        thumbnail_url: getImageUrl(product?.Thumbnail?.file),
        total_quantity: product?.quantity || 0, // ✅ use product stock
        added_qtn,
        categories: (product?.ProductCategories || []).map((pc) => ({
          id: pc.Category?.id,
          name: pc.Category?.name,
        })),
      };
    });

    return {
      status: true,
      statusCode: 200,
      message: "Wishlist fetched successfully.",
      data,
    };
  } catch (error) {
    console.error("Get Wishlist Error:", error);
    return {
      status: false,
      statusCode: 500,
      message: "Failed to fetch wishlist.",
      data: [],
    };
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

// exports.checkCart = async (reqBody) => {
//     try {
//         const { platform_id, product_id, varient_id, user_id } = reqBody;

//         const cartData = await Cart.findOne({
//             where: {
//                 ...(user_id ? { user_id } : { plat_form_id: platform_id }),
//                 product_id: product_id,
//                 varient_id: varient_id,
//             },
//         });

//         return {
//             status: true,
//             statusCode: 200,
//             message: "Cart Quandity fetched successfully.",
//             data: cartData,
//         };

//     } catch (error) {
//         console.error("Error in cart view:", error);
//         return {
//             status: false,
//             statusCode: 500,
//             message: "Something went wrong while retrieving cart item.",
//             data: {},
//         };
//     }
// };
exports.checkCart = async (reqBody, user_id) => {
  try {
    const { platform_id, product_id, varient_id } = reqBody;

    const cartData = await Cart.findOne({
      where: {
        ...(user_id ? { user_id } : { plat_form_id: platform_id }),
        product_id: product_id,
        varient_id: varient_id,
      },
      include: [
        {
          model: Product,
          as: 'Product',
        },
        {
          model: ProductVariant,
          as: 'varient_data',
        },
      ],
    });

    if (!cartData) {
      return {
        status: true,
        statusCode: 200,
        message: 'Cart item not found.',
        data: null,
      };
    }

    // 🟡 Out-of-stock check
    let out_of_stock = false;
    const product = cartData.Product;
    const variant = cartData.varient_data;

    if (variant) {
      const availableStock = variant.stack_quantity || 0;
      if (availableStock === 0 || availableStock < cartData.total_qtn) {
        out_of_stock = true;
      }
    } else {
      const availableStock = product?.quantity || 0;
      if (availableStock === 0 || availableStock < cartData.total_qtn) {
        out_of_stock = true;
      }
    }

    // 🟡 Only include required fields
    const cartJson = cartData.toJSON?.() || {};

    const data = {
      id: cartJson.id,
      plat_form_id: cartJson.plat_form_id,
      user_id: cartJson.user_id,
      product_id: cartJson.product_id,
      varient_id: cartJson.varient_id,
      unit_price: cartJson.unit_price,
      total_qtn: cartJson.total_qtn,
      total_amount: cartJson.total_amount,
      out_of_stock,
    };

    return {
      status: true,
      statusCode: 200,
      message: 'Cart Quandity fetched successfully.',
      data,
    };
  } catch (error) {
    console.error('Error in cart view:', error);
    return {
      status: false,
      statusCode: 500,
      message: 'Something went wrong while retrieving cart item.',
      data: {},
    };
  }
};

exports.hostlist = async (reqBody) => {
  try {
    const type = reqBody.type;
    const hostlistproduct = await HotListProduct.findAll({
      where: {
        type: type,
      },
      attributes: ["hot_list_id"],
    });
    const hotListIds = hostlistproduct.map((item) => item.hot_list_id).filter((id) => id != null);

    let whereConditionHotList = {};
    if (hotListIds.length > 0) {
      whereConditionHotList.id = hotListIds;
    }

    const hotList = await HotList.findAll({
      attributes: ["id", "name"],
      where: whereConditionHotList,
      order: [["created_at", "DESC"]],
    });

    return {
      status: true,
      statusCode: 200,
      message: "Data retrieved successfully.",
      data: {
        hotList: hotList,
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

exports.hostlistProduct = async (reqBody, headers) => {
  try {
    const { search, page = 1, limit = 10, id, type } = reqBody;
    const pageNumber = parseInt(page);
    const pageLimit = parseInt(limit);
    const offset = (pageNumber - 1) * pageLimit;
    const platform_id = headers?.platform_id || reqBody?.platform_id;

    // First, fetch the HotListProduct to get the product_ids
    const hotList = await HotListProduct.findOne({
      where: {
        hot_list_id: id,
        type: type
      },
    });

    if (!hotList) {
      return {
        status: false,
        statusCode: 404,
        message: "HotList not found.",
        data: {},
      };
    }

    // Get the product_ids array from the HotListProduct
    const productIds = hotList.product_ids;

    // Prepare the where condition to include only products in productIds
    const whereCondition = {
      status: "active",
      id: productIds, // Filter by productIds
      ...(search && {
        title: {
          [Op.like]: `%${search}%`,
        },
      }),
    };

    const { rows, count } = await Product.findAndCountAll({
      where: whereCondition,
      attributes: ["id", "title", "thumbnail_image", "price", "sku", "status", "compare_price"],
      include: [
        {
          model: Media,
          as: "Thumbnail",
          attributes: ["id", "file"],
        },
        {
          model: ProductVariant,
          attributes: ["stack_quantity"],
        },
        {
          model: ProductCategory,
          attributes: ["product_id", "category_id"],
          include: [
            {
              model: Category,
              attributes: ["id", "name"],
            },
          ],
        },
        {
          model: ProductAttribute,
          attributes: ["product_id", "attribute_id"],
        },
      ],
      distinct: true,
      limit: pageLimit,
      offset: offset,
      //order: [["id", "DESC"]],
    });

    // Wishlist logic
    let wishlistedProductIds = new Set();
    if (platform_id && rows.length > 0) {
      const wishlistedItems = await WishList.findAll({
        where: {
          platform_id,
          product_id: rows.map((product) => product.id),
        },
        attributes: ["product_id"],
      });
      wishlistedProductIds = new Set(wishlistedItems.map((item) => item.product_id));
    }

    // Cart logic
    let cartItemsMap = new Map();
    if (platform_id && rows.length > 0) {
      const cartItems = await Cart.findAll({
        where: {
          plat_form_id: platform_id,
          product_id: rows.map((product) => product.id),
        },
        attributes: ["product_id", "total_qtn"],
      });
      cartItems.forEach((item) => {
        cartItemsMap.set(item.product_id, item.total_qtn);
      });
    }

    // Final product mapping
    const products = rows.map((product) => {
      // const total_quantity = product.ProductVariants?.reduce(
      //   (sum, variant) => sum + (variant.stack_quantity || 0),
      //   0
      // );

      const total_quantity = product.ProductVariants?.length
        ? product.ProductVariants?.reduce(
          (sum, variant) => sum + (variant.stack_quantity || 0),
          0
        )
        : product.quantity;

      const base_price = product.price;
      const compare_price = product.compare_price || 0;
      const discount = compare_price > 0 ? ((compare_price - base_price) / compare_price) * 100 : 0;
      const hasVariants = (product.ProductVariants?.length || 0) > 0;

      return {
        id: product.id,
        title: product.title,
        base_price: base_price,
        compare_price: compare_price,
        discount: discount.toFixed(2),
        sku: product.sku,
        status: product.status,
        thumbnail_url: getImageUrl(product.Thumbnail?.file),
        total_quantity,
        is_variant: hasVariants,
        wishlist: wishlistedProductIds.has(product.id),
        cart_quantity: cartItemsMap.get(product.id) || 0,
      };
    });

    return {
      status: true,
      statusCode: 200,
      message: "Data retrieved successfully.",
      data: {
        products,
        totalRecords: count,
        totalPages: Math.ceil(count / pageLimit),
        currentPage: pageNumber,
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

exports.recentView = async (reqBody, headers) => {
  try {
    const { search, page = 1, limit = 10, id } = reqBody;
    const pageNumber = parseInt(page);
    const pageLimit = parseInt(limit);
    const offset = (pageNumber - 1) * pageLimit;
    const platform_id = headers?.platform_id || reqBody?.platform_id;

    const recentView = await RecentView.findAll({
      where: {
        platform_id: platform_id,
      },
    });

    if (!recentView) {
      return res.status(404).json({
        status: false,
        msg: "recent view product not found",
        data: [],
      });
    }
    const productIds = recentView.map((item) => item.product_id);
    const whereCondition = {
      status: "active",
      id: productIds,
      ...(search && {
        title: {
          [Op.like]: `%${search}%`,
        },
      }),
    };

    const { rows, count } = await Product.findAndCountAll({
      where: whereCondition,
      attributes: ["id", "title", "thumbnail_image", "price", "sku", "status", "compare_price"],
      include: [
        {
          model: Media,
          as: "Thumbnail",
          attributes: ["id", "file"],
        },
        {
          model: ProductVariant,
          attributes: ["stack_quantity"],
        },
        {
          model: ProductCategory,
          attributes: ["product_id", "category_id"],
          include: [
            {
              model: Category,
              attributes: ["id", "name"],
            },
          ],
        },
        {
          model: ProductAttribute,
          attributes: ["product_id", "attribute_id"],
        },
      ],
      distinct: true,
      limit: pageLimit,
      offset: offset,
      order: [["id", "DESC"]],
    });

    // Wishlist logic
    let wishlistedProductIds = new Set();
    if (platform_id && rows.length > 0) {
      const wishlistedItems = await WishList.findAll({
        where: {
          platform_id,
          product_id: rows.map((product) => product.id),
        },
        attributes: ["product_id"],
      });
      wishlistedProductIds = new Set(wishlistedItems.map((item) => item.product_id));
    }

    // Cart logic
    let cartItemsMap = new Map();
    if (platform_id && rows.length > 0) {
      const cartItems = await Cart.findAll({
        where: {
          plat_form_id: platform_id,
          product_id: rows.map((product) => product.id),
        },
        attributes: ["product_id", "total_qtn"],
      });
      cartItems.forEach((item) => {
        cartItemsMap.set(item.product_id, item.total_qtn);
      });
    }

    // Final product mapping
    const products = rows.map((product) => {
      const total_quantity = product.ProductVariants?.reduce(
        (sum, variant) => sum + (variant.stack_quantity || 0),
        0
      );

      const base_price = product.price;
      const compare_price = product.compare_price || 0;
      const discount =
        compare_price > 0 ? ((compare_price - base_price) / compare_price) * 100 : 0;
      const hasVariants = (product.ProductVariants?.length || 0) > 0;

      return {
        id: product.id,
        title: product.title,
        base_price: base_price,
        compare_price: compare_price,
        discount: discount.toFixed(2),
        sku: product.sku,
        status: product.status,
        thumbnail_url: getImageUrl(product.Thumbnail?.file),
        total_quantity,
        is_variant: hasVariants,
        wishlist: wishlistedProductIds.has(product.id),
        cart_quantity: cartItemsMap.get(product.id) || 0,
      };
    });

    return {
      status: true,
      statusCode: 200,
      message: "Data retrieved successfully.",
      data: {
        products,
        totalRecords: count,
        totalPages: Math.ceil(count / pageLimit),
        currentPage: pageNumber,
      },
    };

  } catch (error) {
    console.error("Error fetching product:", error);
    return {
      status: false,
      statusCode: 500,
      message: "Something went wrong while retrieving product.",
      data: {},
    };
  }
};

// exports.filterAttribute = async (reqBody) => {
//   try {
//     const categoryId = reqBody.category_id || null;
//     const brandId = reqBody.brand_id || null;

//     if (categoryId) {
//       let productIds = [];
//       if (categoryId) {
//         const products = await ProductCategory.findAll({
//           attributes: ["product_id"],
//           where: { category_id: categoryId },
//           include: {
//             model: Product,
//             where: { status: { [Op.ne]: "Archived" } },
//             required: true
//           },
//           raw: true
//         });

//         productIds = products.map(prod => prod.product_id);
//       }
//       const productAttributes = await ProductAttribute.findAll({
//         where: { product_id: productIds },
//         raw: true
//       });
//       const attributeIds = productAttributes.map(pa => pa.attribute_id);
//       const productAttributeIds = productAttributes.map(pa => pa.id);
//       const productAttributeValues = await ProductAttributeValue.findAll({
//         where: { product_attribute_id: productAttributeIds },
//         raw: true
//       });

//       const productAttributeValueIds = productAttributeValues.map(pav => pav.attribute_value_id);
//       const attributes = await Attribute.findAll({
//         where: { id: attributeIds },
//         include: [
//           {
//             model: AttributeValueModel,
//             where: { id: productAttributeValueIds },
//             required: true,
//             as: "attribute_values",
//             attributes: ["id", "name"],
//           },
//         ],
//         order: [["created_at", "DESC"]],
//       });
//       return {
//         status: true,
//         statusCode: 200,
//         message: "Data retrieved successfully.",
//         data: {
//           attributes,
//         },
//       };
//     }
//     else if (brandId) {
//       let productIds = [];
//       if (brandId) {
//         const products = await ProductCategory.findAll({
//           attributes: ["product_id"],
//           where: { brand_id: brandId },
//           include: {
//             model: Product,
//             where: { status: { [Op.ne]: "Archived" } },
//             required: true
//           },
//           raw: true
//         });

//         productIds = products.map(prod => prod.product_id);
//       }
//       const productAttributes = await ProductAttribute.findAll({
//         where: { product_id: productIds },
//         raw: true
//       });
//       const attributeIds = productAttributes.map(pa => pa.attribute_id);
//       const productAttributeIds = productAttributes.map(pa => pa.id);
//       const productAttributeValues = await ProductAttributeValue.findAll({
//         where: { product_attribute_id: productAttributeIds },
//         raw: true
//       });

//       const productAttributeValueIds = productAttributeValues.map(pav => pav.attribute_value_id);
//       const attributes = await Attribute.findAll({
//         where: { id: attributeIds },
//         include: [
//           {
//             model: AttributeValueModel,
//             where: { id: productAttributeValueIds },
//             required: true,
//             as: "attribute_values",
//             attributes: ["id", "name"],
//           },
//         ],
//         order: [["created_at", "DESC"]],
//       });
//       return {
//         status: true,
//         statusCode: 200,
//         message: "Data retrieved successfully.",
//         data: {
//           attributes,
//         },
//       };
//     }

//     const attributes = await Attribute.findAll({
//       include: [
//         {
//           model: AttributeValueModel,
//           as: "attribute_values",
//           attributes: ["id", "name"],
//         },
//       ],
//       order: [["created_at", "DESC"]],
//     });

//     return {
//       status: true,
//       statusCode: 200,
//       message: "Data retrieved successfully.",
//       data: { attributes },
//     };
//   } catch (error) {
//     console.log(error);
//     return {
//       status: false,
//       statusCode: 422,
//       message: "Something went wrong while retrieving attributes.",
//       data: {},
//     };
//   }
// };

exports.filterAttribute = async (reqBody) => {
  try {
    const categoryId = reqBody.category_id || null;
    const brandId = reqBody.brand_id || null;

    let productFilter = {};
    let includeFilter = { status: { [Op.ne]: "Archived" } };

    // Apply filter based on request
    if (categoryId) productFilter.category_id = categoryId;
    if (brandId) productFilter.brand_id = brandId;

    let productIds = [];
    let applicableBrandIds = [];
    let applicableCategoryIds = [];

    // If user sent category or brand, get matching products
    if (categoryId || brandId) {
      const products = await ProductCategory.findAll({
        attributes: ["product_id", "category_id"],
        where: productFilter,
        include: {
          model: Product,
          where: includeFilter,
          required: true,
          as: "product",
          attributes: ["brand_id"]   // FIXED
        },
        raw: true,
      });

      productIds = products.map(p => p.product_id);

      // Collect applicable brand/category IDs
      applicableBrandIds = [
        ...new Set(products.map(p => p["product.brand_id"]).filter(Boolean))
      ];

      applicableCategoryIds = [
        ...new Set(products.map(p => p.category_id).filter(Boolean))
      ];
    }

    // If no productIds found, return empty attributes
    if (productIds.length === 0 && (categoryId || brandId)) {
      return {
        status: true,
        statusCode: 200,
        message: "No products found for filter.",
        data: {
          attributes: [],
          applicable_brands: applicableBrandIds,
          applicable_categories: applicableCategoryIds,
        },
      };
    }

    // ---- COMMON ATTRIBUTE FETCHING LOGIC ---- //
    let attributes;
    if (categoryId || brandId) {
      const productAttributes = await ProductAttribute.findAll({
        where: { product_id: productIds },
        raw: true,
      });

      const attributeIds = [...new Set(productAttributes.map(pa => pa.attribute_id))];
      const productAttributeIds = productAttributes.map(pa => pa.id);

      const productAttributeValues = await ProductAttributeValue.findAll({
        where: { product_attribute_id: productAttributeIds },
        raw: true,
      });

      const attributeValueIds = [
        ...new Set(productAttributeValues.map(pav => pav.attribute_value_id))
      ];

      attributes = await Attribute.findAll({
        where: { id: attributeIds },
        include: [
          {
            model: AttributeValueModel,
            as: "attribute_values",
            where: { id: attributeValueIds },
            attributes: ["id", "name"],
            required: true,
          },
        ],
        order: [["created_at", "DESC"]],
      });
    } else {
      // If no category/brand filter → return all attributes
      attributes = await Attribute.findAll({
        include: [
          {
            model: AttributeValueModel,
            as: "attribute_values",
            attributes: ["id", "name"],
          },
        ],
        order: [["created_at", "DESC"]],
      });
    }

    return {
      status: true,
      statusCode: 200,
      message: "Data retrieved successfully.",
      data: {
        attributes,
        applicable_brands: applicableBrandIds,
        applicable_categories: applicableCategoryIds,
      },
    };
  } catch (error) {
    console.log(error);
    return {
      status: false,
      statusCode: 422,
      message: "Something went wrong while retrieving attributes.",
      data: {},
    };
  }
};

