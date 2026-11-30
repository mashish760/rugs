const Page = require("../../models/pageModel");
const { fn, col, Op } = require("sequelize");
const Media = require("../../models/mediaModel.js");
const Product = require("../../models/productModel.js");
const path = require('path');
const helpers = require("../../config/helpers.js");
const { sequelize } = require("../../models/index.js");
const Homepage = require("../../models/homepageModel.js");
const HotListProduct = require("../../models/hotListProducts.js");
const HotList = require("../../models/hotList.js");
const ProductVariant = require("../../models/productVariantModel.js");
const WishList = require("../../models/wishListModel.js");
const Cart = require("../../models/cartModel.js");
const Brand = require("../../models/brandModel.js");
const Category = require("../../models/categoryModel.js");
const ProductCategory = require("../../models/productCategory.js");

exports.staticPage = async (reqBody, headers) => {
  try {
    const {page } = reqBody;
     const pageData = await Page.findOne({
    where: { slug: page }
        });

    if (!pageData) {
      return {
        status: false,
        statusCode: 404,
        message: "Page not found.",
        data: {},
      };
    }

    return {
      status: true,
      statusCode: 200,
      message: "Page data retrieved successfully.",
      data: {
        pageData,
      },
    };
  } catch (error) {
    console.error("Static page fetch error:", error);
    return {
      status: false,
      statusCode: 500,
      message: "Something went wrong while retrieving the page.",
      data: {},
    };
  }
};

exports.viewHomePage = async ({ name, headers, query, userId }) => {
    try {
        const platform_id = headers?.platform_id || query?.platform_id;

        /* -------------------- HELPERS -------------------- */
        const normalizeIds = (val) => {
            if (!val) return [];
            if (Array.isArray(val)) return val;
            try {
                return JSON.parse(val);
            } catch (e) {
                return [];
            }
        };

        /* -------------------- FETCH HOMEPAGE -------------------- */
        let homepage = null;

        if (name === "Hero") {
            homepage = await Homepage.findAll({
                where: { section_name: name },
                raw: true,
            });
        } else {
            homepage = await Homepage.findOne({
                where: { section_name: name },
                raw: true,
            });
        }

        if (
            !homepage ||
            (Array.isArray(homepage) && homepage.length === 0)
        ) {
            return {
                status: true,
                statusCode: 200,
                message: "Homepage section not found.",
                data: [],
            };
        }

        const homepages = Array.isArray(homepage) ? homepage : [homepage];

        /* -------------------- HOTLIST / PRODUCT -------------------- */
        let hotLists = [];
        let productMediaIds = [];
        let products = [];

        if (name === "Carousel" || name === "Grid") {
            hotLists = await HotList.findAll({
                attributes: ["id", "name"],
                include: [{
                    model: HotListProduct,
                    where: { type: name },
                    attributes: ["product_ids", "type"],
                    required: true
                }],
                raw: true
            });

            const productIds = [
                ...new Set(
                    hotLists.flatMap(
                        h => normalizeIds(h["HotListProducts.product_ids"])
                    )
                )
            ];

            products = await Product.findAll({
                where: { id: productIds },
                attributes: ["id", "title", "thumbnail_image", "price"],
                raw: true
            });

            productMediaIds = products
                .map(p => p.thumbnail_image)
                .filter(Boolean);
        }

        /* -------------------- SELECT PRODUCT -------------------- */
        if (name === "SelectProduct") {
            const sectionProductIds = normalizeIds(
                homepage.new_section_product_ids
            ).map(Number);

            products = await Product.findAll({
                where: { id: sectionProductIds },
                attributes: [
                    "id",
                    "title",
                    "thumbnail_image",
                    "price",
                    ["quantity", "total_quantity"]
                ],
                order: [
                    sectionProductIds.length ? [sequelize.literal(`FIELD(id, ${sectionProductIds.join(",")})`)] : ["id", "ASC"]
                ],
                raw: true
            });

            const productIds = products.map(p => p.id);

            const variants = await ProductVariant.findAll({
                where: { product_id: productIds },
                raw: true
            });

            /* Wishlist */
            let wishlistedProductIds = new Set();
            if ((platform_id || userId) && productIds.length) {
                const wishlistedItems = await WishList.findAll({
                    where: {
                        platform_id,
                        product_id: productIds
                    },
                    attributes: ["product_id"],
                    raw: true
                });
                wishlistedProductIds = new Set(
                    wishlistedItems.map(i => i.product_id)
                );
            }

            /* Cart */
            let cartItemsMap = new Map();
            if (platform_id && productIds.length) {
                const cartItems = await Cart.findAll({
                    where: {
                        [Op.or]: {
                            user_id: platform_id,
                            plat_form_id: platform_id
                        },
                        product_id: productIds
                    },
                    attributes: ["product_id", "total_qtn"],
                    raw: true
                });

                cartItems.forEach(item => {
                    cartItemsMap.set(item.product_id, item.total_qtn);
                });
            }

            products = products.map(prod => ({
                ...prod,
                is_wishlist: wishlistedProductIds.has(prod.id),
                cart_quantity: cartItemsMap.get(prod.id) || 0,
                is_variant: variants.some(v => v.product_id === prod.id),
                quantity: prod.quantity
            }));

            productMediaIds = products
                .map(p => p.thumbnail_image)
                .filter(Boolean);
        }

        /* -------------------- SHOP BY BRAND -------------------- */
        if (name === "ShopByBrand") {
            const brandIds = normalizeIds(homepage.new_section_product_ids).map(Number);
            // console.log("brandIds:", brandIds)

            const brands = await Brand.findAll({
                where: brandIds.length ? { id: brandIds } : {},
                order: [
                    brandIds.length ? [sequelize.literal(`FIELD(id, ${brandIds.join(",")})`)] : ["id", "ASC"]
                ],
            });

            const mediaIds = brands
                .map(b => b.brand_image)
                .filter(Boolean);

            const mediaImages = await Media.findAll({
                where: { id: mediaIds },
                attributes: [
                    "id",
                    "name",
                    [fn("CONCAT", process.env.AWS_URL, "/", col("file")), "file"]
                ],
                raw: true
            });

            const result = brands.map(brand => ({
                ...brand.dataValues,
                icon:
                    mediaImages.find(m => m.id === brand.brand_image)?.file ||
                    helpers.getImageUrl()
            }));

            return {
                status: true,
                statusCode: 200,
                message: "Brands fetched successfully!",
                data: { brands: result }
            };
        }

        /* -------------------- SHOP BY CATEGORY -------------------- */
        if (name === "ShopByCategory") {
            const categoryIds = normalizeIds(homepage.new_section_product_ids).map(Number);

            const categories = await Category.findAll({
                where: categoryIds.length ? { id: categoryIds } : {},
                attributes: ["id", "name", "image", "slug"],
                order: [
                    categoryIds.length ? [sequelize.literal(`FIELD(id, ${categoryIds.join(",")})`)] : ["id", "ASC"]
                ],
            });

            const mediaIds = categories
                .map(c => c.image)
                .filter(Boolean);

            const productCount = await ProductCategory.findAll({
                where: { category_id: categoryIds },
                raw: true
            })

            const mediaImages = await Media.findAll({
                where: { id: mediaIds },
                attributes: [
                    "id",
                    "name",
                    [fn("CONCAT", process.env.AWS_URL, "/", col("file")), "file"]
                ],
                raw: true
            });

            const result = categories.map(cat => ({
                ...cat.dataValues,
                productCount: productCount.filter(prod => prod.category_id == cat.id ).filter(Boolean)?.length,
                icon:
                    mediaImages.find(m => m.id === cat.image)?.file ||
                    helpers.getImageUrl()
            }));

            return {
                status: true,
                statusCode: 200,
                message: "Categories fetched successfully!",
                data: { categories: result }
            };
        }

        /* -------------------- MEDIA FETCH -------------------- */
        const mediaIds = [
            ...homepages.flatMap(h => normalizeIds(h.banner_media_ids)),
            ...homepages.flatMap(h => normalizeIds(h.logo_media_ids)),
            ...homepages.flatMap(h => normalizeIds(h.grid_media_ids)),
            ...homepages.flatMap(h => normalizeIds(h.background_media_ids)),
            ...productMediaIds
        ];

        const mediaImages = await Media.findAll({
            where: { id: [...new Set(mediaIds)] },
            attributes: [
                "id",
                "name",
                [fn("CONCAT", process.env.AWS_URL, "/", col("file")), "file"]
            ],
            raw: true
        });

        /* -------------------- PRODUCT MEDIA MAP -------------------- */
        products = products.map(prod => ({
            ...prod,
            ...(mediaImages.find(m => m.id === prod.thumbnail_image) || {
                file: helpers.getImageUrl()
            })
        }));

        /* -------------------- HOTLIST MAP -------------------- */
        const mappedHotLists = hotLists.map(h => {
            const productIds = normalizeIds(
                h["HotListProducts.product_ids"]
            );
            delete h["HotListProducts.product_ids"];

            return {
                ...h,
                hotListProducts: products.filter(p =>
                    productIds.includes(p.id)
                )
            };
        });

        /* -------------------- FINAL RESPONSE -------------------- */
        let data;

        if (name === "Hero") {
            data = homepages.map(h => ({
                ...h,
                banner_media_ids: mediaImages.filter(m =>
                    normalizeIds(h.banner_media_ids).includes(m.id)
                ),
                logo_media_ids: mediaImages.filter(m =>
                    normalizeIds(h.logo_media_ids).includes(m.id)
                ),
                grid_media_ids: mediaImages.filter(m =>
                    normalizeIds(h.grid_media_ids).includes(m.id)
                ),
                background_media_ids: mediaImages.filter(m =>
                    normalizeIds(h.background_media_ids).includes(m.id)
                )
            }));
        } else {
            data = {
                ...homepage,
                banner_media_ids: mediaImages.filter(m =>
                    normalizeIds(homepage.banner_media_ids).includes(m.id)
                ),
                logo_media_ids: mediaImages.filter(m =>
                    normalizeIds(homepage.logo_media_ids).includes(m.id)
                ),
                grid_media_ids: mediaImages.filter(m =>
                    normalizeIds(homepage.grid_media_ids).includes(m.id)
                ),
                background_media_ids: mediaImages.filter(m =>
                    normalizeIds(homepage.background_media_ids).includes(m.id)
                ),
                newSectionProducts:
                    name === "SelectProduct" ? products : [],
                hotLists: mappedHotLists
            };
        }

        return {
            status: true,
            statusCode: 200,
            message: "All feature groups fetched successfully!",
            data
        };
    } catch (err) {
        console.error(err);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong while fetching data.",
            data: []
        };
    }
};
