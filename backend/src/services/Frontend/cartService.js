const Cart = require("../../models/cartModel");
const Product = require("../../models/productModel");
const Category = require("../../models/categoryModel");
const ProductCategory = require("../../models/productCategory");
const Media = require("../../models/mediaModel");
const ProductVarient = require("../../models/productVariantModel");
const { getImageUrl } = require('../../config/helpers');
const ProductAttribute = require("../../models/productAttributeModel");
const ProductAttributeValue = require("../../models/productAttributeValueModel");
const Attribute = require("../../models/attributeModel");
const AttributeValueModel = require("../../models/attributeValueModel");
const WishList = require("../../models/wishListModel");

const { Op } = require("sequelize");
exports.addtoCart = async (reqBody, user_id) => {
  const { platform_id, product_id, varient_id, quantity } = reqBody;
  console.log(platform_id,"?????")
  if (quantity > 0) {
    const productVariant = await ProductVarient.findOne({
      where: {
        product_id: product_id,
        ...(varient_id ? { id: varient_id } : {}),
      },
    });

    if (productVariant) {
      if (productVariant.stack_quantity < quantity) {
        return {
          status: false,
          statusCode: 400,
          message: `Maximum quantity reached!.`,
          data: [],
        };
      }
    } else {
      const baseProduct = await Product.findOne({
        where: { id: product_id },
      });

      if (!baseProduct || baseProduct.stack_quantity < quantity) {
        return {
          status: false,
          statusCode: 400,
          message: `Maximum quantity reached!.`,
          data: [],
        };
      }
    }
  }

  // First, check if this product has any variants
  const hasVariant = await ProductVarient.count({
    where: { product_id: product_id },
  });

  let product = null;
  let selectedVariantId = varient_id || null;

  if (hasVariant > 0) {
    if (!varient_id) {
      return {
        status: false,
        statusCode: 400,
        message: "Variant is required for this product.",
        data: null,
      };
    }

    product = await ProductVarient.findOne({
      where: {
        product_id: product_id,
        id: varient_id,
      },
    });

    if (!product) {
      return {
        status: false,
        statusCode: 404,
        message: "Selected variant not found or out of stock.",
        data: null,
      };
    }
  } else {
    // Product has no variant, use base product
    const baseProduct = await Product.findOne({
      where: { id: product_id },
    });

    if (!baseProduct) {
      return {
        status: false,
        statusCode: 404,
        message: "Product not found.",
        data: null,
      };
    }

    product = {
      id: product_id,
      price: baseProduct.price,
      stack_quantity: baseProduct.quantity,
    };

    selectedVariantId = null;
  }

  // Remove if quantity is 0
  if (quantity === 0) {
    await Cart.destroy({
      where: {
        ...(user_id ? { user_id } : { plat_form_id: platform_id }),
        product_id: product_id,
        varient_id: selectedVariantId,
      },
    });

    return {
      status: true,
      statusCode: 200,
      message: "Product removed from cart.",
      data: null,
    };
  }

  // Check stock
  if (product.stack_quantity == 0) {
    return {
      status: false,
      statusCode: 200,
      message: `Out of stock.`,
      data: null,
    };
  }

  if (quantity > product.stack_quantity) {
    return {
      status: false,
      statusCode: 200,
      message: `Only ${product.stack_quantity} items available.`,
      data: null,
    };
  }

  // Prepare cart data
  const cartData = {
    user_id: user_id,
    plat_form_id: platform_id,
    product_id: product_id,
    varient_id: selectedVariantId,
    total_qtn: quantity,
    unit_price: product.price,
    total_amount: product.price * quantity,
  };

  // Update or create cart entry
  const existingCart = await Cart.findOne({
    where: {
      ...(user_id ? { user_id } : { plat_form_id: platform_id }),
      product_id: product_id,
      varient_id: selectedVariantId,
    },
  });

  if (existingCart) {
    await Cart.update(cartData, { where: { id: existingCart.id } });
    
    if (existingCart.total_qtn > quantity) {
      return {
        status: true,
        statusCode: 200,
        message: "Item removed from cart.",
        data: {},
      };
    }

  } else {
    await Cart.create(cartData);
  }
  
  return {
    status: true,
    statusCode: 200,
    message: "Item added to cart.",
    data: {},
  };
  // const cartCount = await Cart.count({
  //   where: {
  //     ...(user_id ? { user_id } : { plat_form_id: platform_id }),
  //   },
  // });

};

exports.viewCart = async (query, user_id, headers) => {
  try {
    const platform_id = query.platform_id;
    
    if (!platform_id && !user_id) {
      return {
        status: false,
        statusCode: 400,
        message: "Platform ID or User ID is required",
        data: [],
      };
    }

    const whereCondition = user_id
      ? { user_id }
      : { plat_form_id: platform_id };
    console.log(whereCondition,"???????????????????????")
    const cartItems = await Cart.findAll({
      where: whereCondition,
      include: [
        {
          model: Product,
          as: "Product",
          attributes: [
            "id",
            "title",
            "thumbnail_image",
            "price",
            "slug",
            "sku",
            "status",
            "compare_price",
            "quantity"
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
          ],
        },
        {
          model: ProductVarient,
          as: "varient_data",
        },
      ],
    });


    const allCombinationIds = cartItems.flatMap((item) => {
      const combinationRaw = item.varient_data?.combination;
      if (!combinationRaw) return [];
      try {
        return typeof combinationRaw === "string"
          ? JSON.parse(combinationRaw)
          : combinationRaw;
      } catch {
        return [];
      }
    });

    const uniqueCombinationIds = [...new Set(allCombinationIds)];

    const attributeValues = await AttributeValueModel.findAll({
      where: {
        id: {
          [Op.in]: uniqueCombinationIds,
        },
      },
      include: [
        {
          model: Attribute,
          as: "attribute",
          attributes: ["id", "name"],
        },
      ],
      attributes: ["id", "name", "color_code", "attribute_id"],
    });

    // Map attribute_value_id -> details
    const attrValueMap = {};
    attributeValues.forEach((av) => {
      attrValueMap[av.id] = {
        id: av.id,
        name: av.name,
        color_code: av.color_code,
        attribute_name: av.attribute?.name || null,
      };
    });

    const mapItems = (items, mapper) => items?.map(mapper) || [];

    const data = cartItems.map((item) => {
      const product = item.Product;
      const varient = item.varient_data;

      // Parse combination ids from variant
      let combinationIds = [];
      if (varient?.combination) {
        try {
          combinationIds =
            (varient.combination && (typeof varient.combination == "string"))
              ? ((JSON.parse(varient.combination)[0] >= 1) ? JSON.parse(varient.combination) : JSON.parse(JSON.parse(varient.combination)))
              : (varient.combination || []);
        } catch {
          combinationIds = [];
        }
      }
      // console.log(combinationIds[0]);
      // Map combination ids to detailed objects
      const combination = combinationIds?.map((id) => attrValueMap[id])?.filter(Boolean) || [];

      const attributes = mapItems(item.ProductAttributes, (pa) => ({
        id: pa.attribute?.id,
        name: pa.attribute?.name,
        values: mapItems(pa.ProductAttributeValues, (val) => ({
          id: val.attribute_value?.id,
          name: val.attribute_value?.name,
        }))
      }));

      // 🟡 OUT OF STOCK LOGIC
      let out_of_stock = false;

      // console.log("Item:", item)
      // console.log("--------------------------------------------------------------------------------------------------")

      // console.log("varient:", varient)
      // console.log("--------------------------------------------------------------------------------------------------")

      // console.log("(varient.stack_quantity:", (varient.stack_quantity))
      // console.log("--------------------------------------------------------------------------------------------------")

      // console.log("(item.total_qtn:", (item.total_qtn))
      // console.log("--------------------------------------------------------------------------------------------------")


      if (varient) {
        if (varient.stack_quantity === 0 || varient.stack_quantity < item.total_qtn) {
          out_of_stock = true;
        }
      } else {
        if (product?.quantity === 0 || product?.quantity < item.total_qtn) {
          out_of_stock = true;
        }
      }

      return {
        cart_id: item.id,
        product_id: product?.id,
        title: product?.title,
        slug: product?.slug,
        quantity: item.total_qtn,
        unit_price: item.unit_price,
        total_amount: item.total_amount,
        sku: product?.sku,
        status: product?.status,
        out_of_stock,
        thumbnail_url: getImageUrl(product?.Thumbnail?.file),
        attributes,
        combination_value: typeof item?.varient_data?.combination === "string"
          ? JSON.parse(item.varient_data.combination)
          : item?.varient_data?.combination || [],
        variant: {
          ...varient?.toJSON?.(),
          combination,
        },
      };
    });

    const total_cart_amount = data.reduce(
      (sum, item) => sum + Number(item.total_amount || 0),
      0
    );
    const result = { cart: data, total_cart_amount };

    return {
      status: true,
      statusCode: 200,
      message: "Cart fetched successfully.",
      result,
    };
  } catch (error) {
    console.error("Get Cart Error:", error);
    return {
      status: false,
      statusCode: 500,
      message: "Failed to fetch cart.",
      data: [],
    };
  }
};

exports.allItemsAddtoCart = async (reqBody, req) => {
  try {
    const { platform_id, user_id } = reqBody;

    const wishlistItems = await WishList.findAll({
      where: { platform_id },
      include: [
        {
          model: Product,
          as: "Product",
        },
      ],
    });

    if (wishlistItems.length === 0) {
      return {
        status: false,
        statusCode: 404,
        message: "No items found in wishlist.",
        data: {},
      };
    }

    for (const item of wishlistItems) {
      let unit_price = 0;

      if (item.varient_id) {
        // Get price from ProductVarient if varient_id exists
        const product_varient = await ProductVarient.findOne({
          where: {
            product_id: item.product_id,
            id: item.varient_id,
          },
        });

        if (product_varient) {
          unit_price = product_varient.price;
        } else {
          const product = await Product.findOne({
            where: {
              id: item.product_id,
            },
          });
          unit_price = product?.price || 0;
        }
      } else {
        const product = await Product.findOne({
          where: {
            id: item.product_id,
          },
        });
        unit_price = product?.price || 0;
      }

      const quantity = item.quantity || 1;

      const existingCart = await Cart.findOne({
        where: {
          ...(user_id ? { user_id } : { plat_form_id: platform_id }),
          product_id: item.product_id,
          varient_id: item.varient_id,
        },
      });

      if (existingCart) {
        const updatedQuantity = existingCart.total_qtn + quantity;
        await existingCart.update({
          total_qtn: updatedQuantity,
          total_amount: unit_price * updatedQuantity,
        });
      }
      else {
        await Cart.create({
          user_id,
          plat_form_id: platform_id,
          product_id: item.product_id,
          varient_id: item.varient_id || null,
          total_qtn: quantity,
          unit_price: unit_price,
          total_amount: unit_price * quantity,
        });
      }


    }

    const deleteWishlist = await WishList.destroy({
      where: { platform_id }
    });


    return {
      status: true,
      statusCode: 200,
      message: "All wishlist items added to cart successfully.",
      data: {},
    };
  } catch (error) {
    console.error("Error adding wishlist items to cart:", error);
    return {
      status: false,
      statusCode: 500,
      message: "Something went wrong.",
      data: {},
    };
  }
};
