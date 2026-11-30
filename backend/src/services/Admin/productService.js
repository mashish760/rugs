const Product = require("../../models/productModel");
const ProductVariant = require("../../models/productVariantModel");
const Category = require("../../models/categoryModel");
const Tag = require("../../models/tagModel");
const ProductCategory = require("../../models/productCategory");
const VarientImage = require("../../models/varientImageModel");
const ProductColor = require("../../models/productColorModel");
const { getImageUrl, generateSlug } = require("../../config/helpers");
const sharp = require("sharp");
const { Op, Sequelize } = require("sequelize");
const ProductAttribute = require("../../models/productAttributeModel");
const ProductAttributeValue = require("../../models/productAttributeValueModel");
const ProductMedia = require("../../models/productMediaModel");
const Media = require("../../models/mediaModel");
const Color = require("../../models/colorModel");
const Attribute = require("../../models/attributeModel");
const AttributeValueModel = require("../../models/attributeValueModel");
const ProductTagModel = require("../../models/ProductTagModel");
const ProductVariantCombination = require("../../models/productVarientCombinationModel");
const { Json } = require("sequelize/lib/utils");
const HsnCode = require("../../models/HsnCodeModel");
const OrderDetail = require("../../models/oderDetailsModels");
const Order = require("../../models/orderModel");
const CustomerReview = require("../../models/customerReviewModel");
const Inventory = require("../../models/inventoryModel");
const { sequelize } = require("../../models");
const Cart = require("../../models/cartModel");
const Brand = require("../../models/brandModel");
const path = require("path");
const AWS = require("aws-sdk");
const { google } = require("googleapis");
const ProductFailedOrSkipped = require("../../models/ProductFailedOrSkipped");
const auth = new google.auth.GoogleAuth({
  keyFile: path.join(__dirname, "credentials.json"),
  scopes: ["https://www.googleapis.com/auth/drive.readonly"],
});

const s3 = new AWS.S3({
  accessKeyId: process.env.AWS_ACCESS_KEY,
  secretAccessKey: process.env.AWS_SECRET_KEY,
  region: process.env.AWS_REGION,
});

//const s3 = new AWS.S3();

const drive = google.drive({ version: "v3", auth });
const sanitize = (value, fallback = null) => {
  return value === undefined || value === "" ? fallback : value;
};

exports.list = async (reqBody) => {
  try {
    let {
      search,
      page = 1,
      limit = 10,
      flag,
      find_variants = false,
      create_inventory = false,
      sub_category = undefined,
      sub_category_id = undefined,
      category_id = undefined,
    } = reqBody;
    const pageNumber = parseInt(page);
    const pageLimit = parseInt(limit);
    const offset = (pageNumber - 1) * pageLimit;
    if (search) {
      search = search.trimLeft();
    }

    let whereCondition = {};

    if (flag) {
      whereCondition.status = flag;
    } else {
      whereCondition.status = { [Op.in]: ["active", "inactive"] };
    }

    if (find_variants) {
      whereCondition.quantity = { [Op.gt]: 0 };
    }
    if (sub_category_id) {
      whereCondition.sub_category = sub_category_id;
    }
    const includes = [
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
      // {
      //     model: ProductCategory,
      //     attributes: ["product_id", "category_id"],
      //     include: [{
      //         model: Category,
      //         as: "Category",
      //         attributes: ["id", "name"],
      //     }],
      // },
      {
        model: HsnCode,
        attributes: ["id", "code"],
      },
      {
        model: HsnCode,
        attributes: ["id", "code"],
      },
      {
        model: Brand,
        attributes: ["id", "name"],
      },
    ];

    if (find_variants) {
      includes.push(
        {
          model: ProductVariant,
          attributes: ["id", "combination", "stack_quantity"],
          where: { stack_quantity: { [Op.gte]: 1 } },
          required: false,
        },
        {
          model: ProductAttribute,
          attributes: ["product_id", "attribute_id"],
          include: [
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
            {
              model: Attribute,
              as: "attribute",
              attributes: ["id", "name", "style"],
            },
          ],
        },
      );
    } else {
      includes.push({
        model: ProductVariant,
        attributes: ["stack_quantity"],
      });
    }

    if (search && search != "") {
      const productSearchCondition = {
        [Op.or]: [
          {
            id: isNaN(search) ? { [Op.like]: `%${search}%` } : parseInt(search),
          },
          { sku: { [Op.like]: `%${search}%` } },
          { title: { [Op.like]: `%${search}%` } },
        ],
      };

      const categorySearchCondition = {
        [Op.or]: [
          Sequelize.literal(`EXISTS (
                        SELECT 1 FROM product_categories pc
                        JOIN categories c ON pc.category_id = c.id
                        WHERE pc.product_id = Product.id
                        AND c.name LIKE '%${search.replace(/'/g, "''")}%'
                    )`),
        ],
      };

      whereCondition = {
        [Op.and]: [
          whereCondition,
          {
            [Op.or]: [productSearchCondition, categorySearchCondition],
          },
        ],
      };
      includes[1] = {
        ...includes[1],
        required: false,
        include: [
          {
            model: Category,
            as: "Category",
            attributes: ["id", "name"],
            required: false,
          },
        ],
      };
    }

    const { rows, count } = await Product.findAndCountAll({
      where: whereCondition,
      attributes: [
        "id",
        "title",
        "thumbnail_image",
        "price",
        "sku",
        "status",
        "quantity",
        "priority",
        "slug",
      ],
      include: includes,
      distinct: true,
      limit: create_inventory ? undefined : pageLimit,
      offset: offset,
      order: create_inventory ? [["id", "ASC"]] : [["id", "DESC"]],
      // subQuery: false
    });

    let attributes = [];
    if (find_variants) {
      attributes = await Attribute.findAll({
        where: { status: "active" },
        attributes: ["id", "name", "style"],
        include: {
          model: AttributeValueModel,
          attributes: ["id", "name"],
          as: "attribute_values",
        },
      });

      attributes = attributes.map((attr) => ({
        ...attr.get({ plain: true }),
        attribute_values: attr.attribute_values.map((val) =>
          val.get({ plain: true }),
        ),
      }));
    }

    const products = rows.map((product) => {
      const productPlain = product.get({ plain: true });

      const attributesDetails =
        productPlain?.ProductAttributes?.map((attr) => {
          return {
            id: attr.attribute?.id,
            name: attr.attribute?.name,
            style: attr.attribute?.style,
            values:
              attr.ProductAttributeValues?.map((val) => ({
                id: val.attribute_value?.id,
                name: val.attribute_value?.name,
                color_code: val.attribute_value?.color_code,
              })) || [],
          };
        }) || [];

      const categories =
        productPlain.ProductCategories?.filter((pc) => pc.Category)?.map(
          (pc) => ({
            id: pc.Category.id,
            name: pc.Category.name,
          }),
        ) || [];

      const hsnCode = productPlain.HsnCode
        ? {
            id: productPlain.HsnCode.id,
            code: productPlain.HsnCode.code,
          }
        : null;

      const variantsTotal = productPlain.ProductVariants?.reduce(
        (sum, variant) => sum + (variant.stack_quantity || 0),
        0,
      );

      const total_quantity =
        variantsTotal === 0 || variantsTotal == null
          ? (productPlain.quantity ?? 0)
          : variantsTotal;

      let variants = [];

      if (find_variants) {
        variants =
          productPlain.ProductVariants?.filter(
            (v) => v.stack_quantity >= 1,
          )?.map((p) => ({
            id: p.id,
            combination: p.combination ? JSON.parse(p.combination) : null,
            stack_quantity: p.stack_quantity,
          })) || [];
      }

      if (create_inventory) {
        variants = productPlain.ProductVariants;
        createInventory(productPlain.id, productPlain.quantity, variants);
      }

      return {
        id: productPlain.id,
        title: productPlain.title,
        base_price: productPlain.price,
        hsnCode,
        priority: productPlain.priority,
        sku: productPlain.sku,
        status: productPlain.status,
        thumbnail_url: getImageUrl(productPlain.Thumbnail?.file),
        total_quantity,
        categories,
        variants,
        brand: product?.Brand,
        attributesDetails,
        slug: productPlain?.slug,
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
        ...(find_variants && { attributes }),
      },
    };
  } catch (error) {
    console.error("Product list error:", error);
    return {
      status: false,
      statusCode: 422,
      message: "Something went wrong while retrieving products.",
      data: { error: error.message },
    };
  }
};

const createInventory = async (productId, quantity = 0, variants = []) => {
  const quantityToBeSet = 50;
  const totalQuantity = (variants || []).length * quantityToBeSet;

  if (variants.length == 0) {
    const checkInventory = await Inventory.findOne({
      where: { product_id: productId },
    });
    if (!checkInventory) {
      await Inventory.create({
        product_id: productId,
        type: "Opening Balance",
        source: "Auto",
        quantity: quantityToBeSet,
      });

      await Product.update(
        { quantity: quantityToBeSet },
        { where: { id: productId } },
      );
    }
  } else {
    // When there are no variants passed (create inventory for each variant)
    await Promise.all(
      variants.map(async (variant) => {
        const checkInventory = await Inventory.findOne({
          where: {
            product_id: productId,
            variant_id: variant.id,
          },
        });
        if (!checkInventory) {
          await Inventory.create({
            product_id: productId,
            variant_id: variant.id,
            type: "Opening Balance",
            source: "Auto",
            quantity: quantityToBeSet,
          });
        }

        await ProductVariant.update(
          { stack_quantity: quantityToBeSet },
          { where: { product_id: productId, id: variant.id } },
        );
      }),
    );

    await Inventory.create({
      product_id: productId,
      variant_id: null,
      type: "Opening Balance",
      source: "Auto",
      quantity: totalQuantity,
    });

    await Product.update(
      { quantity: totalQuantity },
      { where: { id: productId } },
    );
  }
};

exports.store = async (reqBody, req) => {
  try {
    const totalQuantity = (reqBody?.variants || []).reduce((acc, variant) => {
      return acc + parseFloat(variant.stack_quantity || 0);
    }, 0);
    const title = sanitize(reqBody.title);
    const sku = sanitize(reqBody.sku);
    const slugTitle = generateSlug(title);
    const slugSku = generateSlug(sku);

    const slug = `${slugTitle}-${slugSku}`;
    const products = await Product.create({
      title: sanitize(reqBody.title),
      description: sanitize(reqBody.description),
      tax: reqBody.is_charge_tax,
      detail: sanitize(reqBody.detail),
      technical_detail: sanitize(reqBody.technical_detail),
      thumbnail_image: sanitize(reqBody.thumbnail_image),
      product_video: sanitize(reqBody.product_video),
      price: sanitize(reqBody.price, 0),
      min_purchase_qtn: sanitize(reqBody.min_purchase_qtn, 1),
      max_purchase_qtn: sanitize(reqBody.max_purchase_qtn, 1),
      compare_price: sanitize(reqBody.compare_price, 0),
      cost_per_item: sanitize(reqBody.cost_per_item, 0),
      profit: sanitize(reqBody.profit, 0),
      margin: sanitize(reqBody.margin, 0),
      quantity: totalQuantity || sanitize(reqBody.quantity, 0),
      is_shipping: sanitize(reqBody.is_shipping, 0),
      is_featured: reqBody.is_featured ?? "no",
      is_trending: reqBody.is_trending ?? "no",
      meta_title: sanitize(reqBody.meta_title),
      meta_description: sanitize(reqBody.meta_description),
      meta_image: sanitize(reqBody.meta_image),
      hover_image: sanitize(reqBody.hover_image),
      brand_id: sanitize(reqBody.brand),
      hsn_code: sanitize(reqBody.hsn_code),
      sku: sanitize(reqBody.sku),
      weight: sanitize(reqBody.weight, 0),
      sub_category: sanitize(reqBody.sub_category, null),
      weight_unit: sanitize(reqBody.weight_unit),
      lenght: sanitize(reqBody.lenght, 0),
      lenght_unit: sanitize(reqBody.lenght_unit),
      height: sanitize(reqBody.height, 0),
      height_unit: sanitize(reqBody.height_unit),
      width: sanitize(reqBody.width, 0),
      width_unit: sanitize(reqBody.width_unit),
      status: "active",
      slug,
    });

    // Adding to inventory model
    const inventory = await Inventory.create({
      product_id: products.id,
      type: "Opening Balance",
      source: "Auto",
      quantity: totalQuantity || sanitize(reqBody.quantity, 0),
    });

    const validHsn = await HsnCode.findByPk(reqBody.hsn_code);
    if (!validHsn) {
      return {
        status: false,
        statusCode: 400,
        message: "HSN Code not found!",
        data: {},
      };
    }

    const product_category = (reqBody?.category || []).map((value) => ({
      product_id: products.id,
      category_id: sanitize(value),
    }));

    const product_colors = (reqBody?.colors || []).map((value) => ({
      product_id: products.id,
      color_id: sanitize(value),
    }));

    const product_media = (reqBody?.media || []).map((value) => ({
      product_id: products.id,
      media_id: sanitize(value),
    }));

    const product_tag = (reqBody?.tags || []).map((value) => ({
      product_id: products.id,
      tag_id: sanitize(value),
    }));

    for (const value of reqBody?.attribute || []) {
      const product_attribute = await ProductAttribute.create({
        product_id: products.id,
        attribute_id: sanitize(value.attribute_id),
      });

      const product_attribute_value = (value?.attribute_values || []).map(
        (val) => ({
          product_attribute_id: product_attribute.id,
          attribute_value_id: sanitize(val),
        }),
      );

      await ProductAttributeValue.bulkCreate(product_attribute_value);
    }

    if (product_category.length) {
      await ProductCategory.bulkCreate(product_category);
    }

    if (product_colors.length) {
      await ProductColor.bulkCreate(product_colors);
    }

    if (product_media.length) {
      await ProductMedia.bulkCreate(product_media);
    }

    if (product_tag.length) {
      await ProductTagModel.bulkCreate(product_tag);
    }

    const variantInventory = [];
    for (const variantData of reqBody?.variants || []) {
      const varient = await ProductVariant.create({
        name: sanitize(variantData?.name),
        sku: sanitize(variantData?.sku),
        product_id: products.id,
        stack_quantity: sanitize(variantData?.stack_quantity, 0),
        price: sanitize(variantData?.price, 0),
        stock_status: sanitize(variantData?.stock_status, "no"),
        main_image_id: sanitize(variantData?.main_image_id),
        combination: JSON.stringify((variantData?.valueIds || []).sort()),
      });

      // Adding to inventory model
      const inventory = await Inventory.create({
        product_id: products.id,
        variant_id: varient.id,
        type: "Opening Balance",
        source: "Auto",
        quantity: varient.stack_quantity,
      });

      variantInventory.push(inventory);

      const varient_combination = (variantData?.valueIds || []).map(
        (value) => ({
          product_varient_id: varient.id,
          attribute_value_id: sanitize(value),
          product_id: products.id,
        }),
      );
      if (varient_combination.length) {
        await ProductVariantCombination.bulkCreate(varient_combination);
      }
      const varient_image = (variantData?.varient_images || []).map(
        (value) => ({
          varient_id: varient.id,
          image_id: sanitize(value),
        }),
      );

      if (varient_image.length) {
        await VarientImage.bulkCreate(varient_image);
      }
    }

    return {
      status: true,
      statusCode: 200,
      message: "Product Created Successfully.",
      data: {},
    };
  } catch (error) {
    console.error(error);
    return {
      status: false,
      statusCode: 500,
      message: "Something went wrong during Product creation.",
      data: {},
    };
  }
};

const extractFileId = (url) => {
  const match = url.match(/\/d\/([a-zA-Z0-9-_]+)/);
  return match ? match[1] : null;
};

const appUploadToS3 = async (driveUrl, reqBody = {}, fileType = "media") => {
  try {
    if (!driveUrl) {
      await ProductFailedOrSkipped.create({
        detail: `Google Drive URL is required`,
        sku: reqBody?.sku || null,
        field: reqBody?.driveUrl || null,
        product_name: reqBody?.title || null,
        status: "Failed",
      });
      return null;
    }

    const fileId = extractFileId(driveUrl);

    if (!fileId) {
      throw new Error("Invalid Google Drive URL");
    }

    const fileMetadata = await drive.files.get({
      fileId: fileId,
      fields: "name, mimeType, size",
    });

    const fileName = fileMetadata.data.name;
    const mimeType = fileMetadata.data.mimeType;
    const driveResponse = await drive.files.get(
      {
        fileId: fileId,
        alt: "media",
      },
      { responseType: "stream" },
    );

    const chunks = [];
    for await (const chunk of driveResponse.data) {
      chunks.push(chunk);
    }
    const buffer = Buffer.concat(chunks);
    const folderName = `uploads/${fileType}`;
    const timestamp = Date.now();
    const originalName = path.parse(fileName).name.replace(/\s+/g, "_");

    let filename, fileBuffer, contentType;

    if (mimeType.startsWith("image/")) {
      filename = `${folderName}/${timestamp}_${originalName}.webp`;

      fileBuffer = await sharp(buffer)
        .resize({ width: 1080, withoutEnlargement: true })
        .webp({ quality: 80 })
        .toBuffer();

      contentType = "image/webp";
    } else if (mimeType.startsWith("video/")) {
      const ext = path.extname(fileName);
      filename = `${folderName}/${timestamp}_${originalName}${ext}`;

      fileBuffer = buffer;
      contentType = mimeType;
    } else {
      const ext = path.extname(fileName);
      filename = `${folderName}/${timestamp}_${originalName}${ext}`;

      fileBuffer = buffer;
      contentType = mimeType;
    }

    const params = {
      Bucket: process.env.AWS_USER,
      Key: filename,
      Body: fileBuffer,
      ContentType: contentType,
    };

    const response = await s3.upload(params).promise();

    const media = await Media.create({
      name: "By Bulk Upload",
      file: response.key,
    });

    // Get the inserted ID
    const insertedId = media.id;
    return insertedId;
  } catch (error) {
    console.error("Error uploading to S3:", error);
    throw new Error(`Failed to upload file to S3: ${error.message}`);
  }
};

exports.createBulk = async (reqBodyArray, req) => {
  try {
    const resultStats = {
      totalAttempted: reqBodyArray.length,
      successCount: 0,
      skippedCount: 0,
      skipReasons: {
        missingCategory: [],
        missingBrand: [],
        duplicateSku: [],
        other: [],
      },
      createdProducts: [],
      skippedProducts: [],
    };

    const hsnCodes = await HsnCode.findAll({ raw: true });

    for (const reqBody of reqBodyArray) {
      const productLog = {
        title: reqBody.title,
        sku: reqBody.sku,
        status: "pending",
        reason: "",
      };

      try {
        // Validate category

        const category = await Category.findOne({
          where: { name: reqBody?.category },
        });

        if (!category) {
          productLog.status = "skipped";
          productLog.reason = "Category not found";
          resultStats.skipReasons.missingCategory.push(reqBody.sku);
          resultStats.skippedCount++;
          resultStats.skippedProducts.push(productLog);
          await ProductFailedOrSkipped.create({
            detail: "Category not found",
            sku: reqBody.sku,
            field: reqBody?.category,
            product_name: reqBody?.title,
            status: "Skipped",
          });
          continue;
        }

        const brandData = await Brand.findOne({
          where: { name: reqBody?.brand },
        });

        if (!brandData) {
          productLog.status = "skipped";
          productLog.reason = "Brand not found";
          resultStats.skipReasons.missingBrand.push(reqBody.sku);
          resultStats.skippedCount++;
          resultStats.skippedProducts.push(productLog);

          await ProductFailedOrSkipped.create({
            detail: "Brand not found",
            sku: reqBody.sku,
            field: reqBody?.brand,
            product_name: reqBody?.title,
            status: "Skipped",
          });
          continue;
        }

        // Check for duplicate SKU
        const productCheck = await Product.findOne({
          where: { sku: reqBody?.sku },
        });
        if (productCheck) {
          const sku = sanitize(reqBody?.sku);
          const slugTitle = generateSlug(productCheck?.title);
          const slugSku = generateSlug(sku);

          const slug = `${slugTitle}-${slugSku}`;
          const productIds = await Product.update(
            {
              tax: reqBody.is_charge_tax,
              slug,
            },
            { where: { id: productCheck.id } },
          );

          if (reqBody.quantity > 0) {
            const productQuantity = productCheck?.quantity;
            const totalQuantity = Number(reqBody.quantity) - productQuantity;
            const transactionType =
              Number(totalQuantity) < 0 ? "Reduction" : "Addition";
            const absoluteQuantity = Math.abs(totalQuantity);

            const inventory = await Inventory.create({
              product_id: productCheck.id,
              type: transactionType,
              source: "Auto",
              quantity: absoluteQuantity,
            });

            const finalQuantity = Math.max(productQuantity + totalQuantity, 0);

            await Product.update(
              { quantity: reqBody.quantity },
              { where: { id: productCheck.id } },
            );
          }

          // const product_media = mediaImage
          //   ? [
          //       {
          //         product_id: productCheck.id,
          //         media_id: sanitize(mediaImage),
          //       },
          //     ]
          //   : [];
          // if (product_media.length) {
          //   await ProductMedia.bulkCreate(product_media);
          // }
          productLog.status = "skipped";
          productLog.reason = `SKU already exists: ${reqBody.sku}`;
          resultStats.skipReasons.duplicateSku.push(reqBody.sku);
          resultStats.skippedCount++;
          resultStats.skippedProducts.push(productLog);
          await ProductFailedOrSkipped.create({
            detail: `SKU already exists: ${reqBody.sku}`,
            sku: reqBody.sku,
            field: reqBody?.sku,
            product_name: reqBody?.title,
            status: "Success",
          });
          continue;
        }

        const result = await transformAttributes(
          reqBody?.attribute_attribute_id,
          reqBody?.attribute_attribute_values,
          reqBody?.price,
          reqBody?.sku,
          reqBody?.quantity,
        );

        const totalQuantity = (result?.variants || []).reduce(
          (acc, variant) => {
            return acc + parseFloat(variant.stack_quantity || 0);
          },
          0,
        );

        const hsnCodeFromBody = sanitize(reqBody.hsn_code);

        let hsnCodeId;
        let selectedHsnCode = hsnCodes.find(
          (row) => hsnCodeFromBody == row.code,
        );
        if (!selectedHsnCode?.id) {
          const hsnCode = await HsnCode.create({ code: hsnCodeFromBody });
          hsnCodeId = hsnCode.id;
        } else if (selectedHsnCode?.id && selectedHsnCode?.status) {
          hsnCodeId = selectedHsnCode?.id;
        } else {
          productLog.status = "skipped";
          productLog.reason = "HSN Code deactivated.";
          resultStats.skippedCount++;
          resultStats.skippedProducts.push(productLog);
          await ProductFailedOrSkipped.create({
            detail: "HSN Code deactivated.",
            sku: reqBody.sku,
            field: reqBody?.sku,
            product_name: reqBody?.title,
            status: "Skipped",
          });
          continue;
        }

        let imageData = reqBody?.thumbnail_image
          ? await appUploadToS3(reqBody?.thumbnail_image, reqBody)
          : null;
        let imageHoverImage = reqBody?.hover_image
          ? appUploadToS3(reqBody?.hover_image, reqBody)
          : null;
        let mediaImage = (await appUploadToS3(reqBody?.product_media, reqBody))
          ? await appUploadToS3(reqBody?.product_media, reqBody)
          : null;

        if (!imageData) {
          productLog.status = "skipped";
          productLog.reason = "Thumbnail image is required.";
          resultStats.skippedCount++;
          resultStats.skippedProducts.push(productLog);

          continue;
        }

        // Create product
        const product = await Product.create({
          title: sanitize(reqBody.title),
          description: sanitize(reqBody.description),
          tax: reqBody.is_charge_tax,
          detail: sanitize(reqBody.detail),
          technical_detail: sanitize(reqBody.technical_detail),
          thumbnail_image: sanitize(reqBody.thumbnail_image),
          product_video: sanitize(reqBody.product_video),
          price: sanitize(reqBody.price, 0),
          min_purchase_qtn: sanitize(reqBody.min_purchase_qtn, 1),
          max_purchase_qtn: sanitize(reqBody.max_purchase_qtn, 1),
          compare_price: sanitize(reqBody.compare_price, 0),
          cost_per_item: sanitize(reqBody.cost_per_item, 0),
          profit: sanitize(reqBody.profit, 0),
          margin: sanitize(reqBody.margin, 0),
          quantity: totalQuantity || sanitize(reqBody.quantity, 0),
          is_shipping: sanitize(reqBody.is_shipping, 0),
          is_featured: "yes",
          is_trending: "yes",
          meta_title: sanitize(reqBody.meta_title),
          meta_description: sanitize(reqBody.meta_description),
          meta_image: sanitize(reqBody.meta_image),
          hsn_code: hsnCodeId,
          sku: sanitize(reqBody.sku),
          weight: sanitize(reqBody.weight, 0),
          weight_unit: sanitize(reqBody.weight_unit),
          lenght: sanitize(reqBody.lenght, 0),
          lenght_unit: sanitize(reqBody.lenght_unit),
          height: sanitize(reqBody.height, 0),
          height_unit: sanitize(reqBody.height_unit),
          width: sanitize(reqBody.width, 0),
          width_unit: sanitize(reqBody.width_unit),
          thumbnail_image: imageData,
          hover_image: imageHoverImage,
          brand_id: sanitize(brandData?.id),
          status: "active",
        });

        // Adding to inventory model
        const inventory = await Inventory.create({
          product_id: product.id,
          type: "Opening Balance",
          source: "Auto",
          quantity: totalQuantity || sanitize(reqBody.quantity, 0),
        });
        const product_category = [
          {
            product_id: product.id,
            category_id: sanitize(category?.id),
          },
        ];

        const product_media = mediaImage
          ? [
              {
                product_id: product.id,
                media_id: sanitize(mediaImage),
              },
            ]
          : [];

        reqBody.tags =
          reqBody?.tags || reqBody?.tags != "" ? reqBody?.tags : [];
        const product_tag = (reqBody?.tags || []).map((value) => ({
          product_id: product.id,
          tag_id: sanitize(value),
        }));

        // Process attributes
        for (const value of result?.attributeArrayNew || []) {
          const product_attribute = await ProductAttribute.create({
            product_id: product.id,
            attribute_id: sanitize(value.attribute_id),
          });

          const product_attribute_value = (value?.attribute_values || []).map(
            (val) => ({
              product_attribute_id: product_attribute.id,
              attribute_value_id: sanitize(val),
            }),
          );

          await ProductAttributeValue.bulkCreate(product_attribute_value);
        }

        // Bulk create related records
        if (product_category.length) {
          await ProductCategory.bulkCreate(product_category);
        }

        if (product_media.length) {
          await ProductMedia.bulkCreate(product_media);
        }

        if (product_tag.length) {
          await ProductTagModel.bulkCreate(product_tag);
        }

        // Process variants
        // for (const variantData of result?.variants || []) {
        //   const variant = await ProductVariant.create({
        //     name: sanitize(variantData?.name),
        //     sku: sanitize(variantData?.sku),
        //     product_id: product.id,
        //     stack_quantity: sanitize(variantData?.stack_quantity, 0),
        //     price: sanitize(variantData?.price, 0),
        //     stock_status: sanitize(variantData?.stock_status, "yes"),
        //     main_image_id: sanitize(variantData?.main_image_id),
        //     combination: JSON.stringify((variantData?.valueIds || []).sort()),
        //   });

        //   // Adding to inventory model
        //   const inventory = await Inventory.create({
        //     product_id: product.id,
        //     variant_id: variant.id,
        //     type: "Opening Balance",
        //     source: "Auto",
        //     quantity: variant.stack_quantity,
        //   });

        //   const variant_combination = (variantData?.valueIds || []).map(
        //     (value) => ({
        //       product_varient_id: variant.id,
        //       attribute_value_id: sanitize(value),
        //       product_id: product.id,
        //     })
        //   );

        //   if (variant_combination.length) {
        //     await ProductVariantCombination.bulkCreate(variant_combination);
        //   }

        //   const variant_image = (variantData?.varient_images || []).map(
        //     (value) => ({
        //       varient_id: variant.id,
        //       image_id: sanitize(value),
        //     })
        //   );

        //   if (variant_image.length) {
        //     await VarientImage.bulkCreate(variant_image);
        //   }
        // }

        // Update success stats
        productLog.status = "created";
        resultStats.successCount++;
        resultStats.createdProducts.push({
          id: product.id,
          title: product.title,
          sku: product.sku,
        });
      } catch (error) {
        productLog.status = "skipped";
        productLog.reason = `Processing error: ${error.message}`;
        resultStats.skipReasons.other.push({
          sku: reqBody.sku,
          error: error.message,
        });
        resultStats.skippedCount++;
        resultStats.skippedProducts.push(productLog);
        console.error(`Error processing product ${reqBody.sku}:`, error);
      }
    }

    // Build detailed message
    let message = "";
    if (resultStats.successCount > 0) {
      message = `Bulk upload completed. Success: ${resultStats.successCount}, Skipped: ${resultStats.skippedCount}`;

      if (resultStats.skipReasons.duplicateSku.length > 0) {
        message += ` | Duplicate SKUs (${
          resultStats.skipReasons.duplicateSku.length
        }): ${resultStats.skipReasons.duplicateSku.join(", ")}`;
      }

      if (resultStats.skipReasons.missingCategory.length > 0) {
        message += ` | Missing category (${
          resultStats.skipReasons.missingCategory.length
        }): ${resultStats.skipReasons.missingCategory.join(", ")}`;
      }
      if (resultStats.skipReasons.missingBrand.length > 0) {
        message += ` | Missing category (${
          resultStats.skipReasons.missingBrand.length
        }): ${resultStats.skipReasons.missingBrand.join(", ")}`;
      }

      if (resultStats.skipReasons.other.length > 0) {
        message += ` | Other errors (${resultStats.skipReasons.other.length})`;
      }
    } else {
      message = "Bulk upload failed - all items were skipped";

      if (resultStats.skipReasons.duplicateSku.length > 0) {
        message += ` | Duplicate SKUs (${
          resultStats.skipReasons.duplicateSku.length
        }): ${resultStats.skipReasons.duplicateSku.join(", ")}`;
      }

      if (resultStats.skipReasons.missingCategory.length > 0) {
        message += ` | Missing category (${
          resultStats.skipReasons.missingCategory.length
        }): ${resultStats.skipReasons.missingCategory.join(", ")}`;
      }
      if (resultStats.skipReasons.missingBrand.length > 0) {
        message += ` | Missing Brand (${
          resultStats.skipReasons.missingBrand.length
        }): ${resultStats.skipReasons.missingBrand.join(", ")}`;
      }

      if (resultStats.skipReasons.other.length > 0) {
        message += ` | Other errors (${resultStats.skipReasons.other.length})`;
      }

      // await ProductFailedOrSkipped.create({
      //   detail: message,
      //   sku: null,
      //   product_name: null,
      //   status: "Failed",
      // });
    }

    const response = {
      status: resultStats.successCount > 0,
      statusCode: resultStats.successCount > 0 ? 200 : 400,
      message: message,
      data: {
        statistics: {
          totalAttempted: resultStats.totalAttempted,
          successfullyCreated: resultStats.successCount,
          skipped: resultStats.skippedCount,
          skipReasons: {
            duplicateSkuCount: resultStats.skipReasons.duplicateSku.length,
            duplicateSkus: resultStats.skipReasons.duplicateSku,
            missingCategoryCount:
              resultStats.skipReasons.missingCategory.length,
            missingBrandCount: resultStats.skipReasons.missingBrand.length,
            missingCategorySkus: resultStats.skipReasons.missingCategory,
            otherErrorsCount: resultStats.skipReasons.other.length,
            otherErrors: resultStats.skipReasons.other,
          },
        },
        createdProducts: resultStats.createdProducts,
        skippedProducts: resultStats.skippedProducts,
      },
    };
    return response;
  } catch (error) {
    console.error("Bulk upload failed:", error);

    return {
      status: false,
      statusCode: 500,
      message: "Something went wrong during bulk product creation.",
      data: {
        error: error.message,
      },
    };
  }
};

exports.update = async (reqBody, reqParam) => {
  const MAX_RETRIES = 3;
  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    const transaction = await sequelize.transaction();
    try {
      const product = await Product.findByPk(reqParam.id);
      if (!product) {
        return {
          status: false,
          statusCode: 404,
          message: "Product not found.",
          data: {},
        };
      }

      const newQuantity = (reqBody?.variants || []).reduce((acc, variant) => {
        if (!variant.id) return acc + parseFloat(variant.stack_quantity || 0);
        else return acc;
      }, 0);

      const id = product.id;
      await ProductCategory.destroy({ where: { product_id: id }, transaction });
      if (reqBody?.category?.length) {
        const categories = reqBody.category.map((category_id) => ({
          product_id: id,
          category_id,
        }));
        await ProductCategory.bulkCreate(categories, { transaction });
      }
      await ProductTagModel.destroy({ where: { product_id: id }, transaction });
      if (reqBody?.tags?.length) {
        const tagdata = reqBody.tags.map((tag_id) => ({
          product_id: id,
          tag_id,
        }));
        await ProductTagModel.bulkCreate(tagdata, { transaction });
      }
      await ProductMedia.destroy({ where: { product_id: id }, transaction });
      if (reqBody?.media?.length) {
        const media = reqBody.media.map((media_id) => ({
          product_id: id,
          media_id,
        }));
        await ProductMedia.bulkCreate(media, { transaction });
      }
      const productAttributes = await ProductAttribute.findAll({
        where: { product_id: id },
      });
      for (const attr of productAttributes) {
        await ProductAttributeValue.destroy({
          where: { product_attribute_id: attr.id },
          transaction,
        });
      }
      await ProductAttribute.destroy({
        where: { product_id: id },
        transaction,
      });

      for (const variantData of reqBody?.variants || []) {
      }

      for (const attrValue of reqBody?.attribute || []) {
        const createdAttribute = await ProductAttribute.create(
          {
            product_id: id,
            attribute_id: attrValue.attribute_id,
          },
          { transaction },
        );

        var attributeValues = attrValue.attribute_values.map((val) => ({
          product_attribute_id: createdAttribute.id,
          attribute_value_id: val,
        }));
        await ProductAttributeValue.bulkCreate(attributeValues, {
          transaction,
        });
      }

      const existingVariants = await ProductVariant.findAll({
        where: { product_id: id },
      });

      const variantIdsFromBody =
        reqBody?.variants?.map((variant) => variant?.id) || [];

      for (const variant of existingVariants) {
        if (!variantIdsFromBody.includes(variant.id)) {
          await ProductVariant.destroy({
            where: { id: variant.id },
            transaction,
          });
          await Cart.destroy(
            {
              where: { varient_id: variant.id },
            },
            { transaction },
          );
        }
      }
      const existingVariantMap = new Map();
      for (const variant of existingVariants) {
        existingVariantMap.set(variant.id, variant);
      }
      const incomingVariantIds = new Set();
      const variantInventory = [];
      for (const variantData of reqBody?.variants || []) {
        if (variantData.id) {
          incomingVariantIds.add(variantData.id);
          const existingVariant = existingVariantMap.get(
            Number(variantData.id),
          );
          if (existingVariant) {
            await existingVariant.update(
              {
                name: variantData.name || null,
                sku: variantData.sku || "",
                price: variantData.price || 0,
                stock_status: variantData.stock_status || "no",
                main_image_id: variantData.main_image_id || null,
                combination: JSON.stringify(
                  (variantData?.valueIds || []).sort(),
                ),
              },
              { transaction },
            );
            await ProductVariantCombination.destroy({
              where: { product_varient_id: variantData.id },
              transaction,
            });
            const combinations = (variantData?.valueIds || []).map((value) => ({
              product_varient_id: variantData.id,
              attribute_value_id: sanitize(value),
              product_id: id,
            }));
            if (combinations.length) {
              await ProductVariantCombination.bulkCreate(combinations, {
                transaction,
              });
            }
            await VarientImage.destroy({
              where: { varient_id: variantData.id },
              transaction,
            });
            if (variantData?.varient_images?.length) {
              const images = variantData.varient_images.map((image_id) => ({
                varient_id: variantData.id,
                image_id,
              }));
              await VarientImage.bulkCreate(images, { transaction });
            }
          }
        } else {
          const newVariant = await ProductVariant.create(
            {
              name: variantData.name || null,
              sku: variantData.sku || "",
              product_id: id,
              stack_quantity: variantData.stack_quantity || 0,
              price: variantData.price || 0,
              stock_status: variantData.stock_status || "no",
              main_image_id: variantData.main_image_id || null,
              combination: JSON.stringify((variantData?.valueIds || []).sort()),
            },
            { transaction },
          );

          // Adding to inventory model
          const inventory = await Inventory.create(
            {
              product_id: id,
              variant_id: newVariant.id,
              type: "Opening Balance",
              source: "Auto",
              quantity: variantData.stack_quantity,
            },
            { transaction },
          );

          const combinations = (variantData?.valueIds || []).map((value) => ({
            product_varient_id: newVariant.id,
            attribute_value_id: sanitize(value),
            product_id: id,
          }));
          if (combinations.length) {
            await ProductVariantCombination.bulkCreate(combinations, {
              transaction,
            });
          }

          if (variantData?.varient_images?.length) {
            const images = variantData.varient_images.map((image_id) => ({
              varient_id: newVariant.id,
              image_id,
            }));
            await VarientImage.bulkCreate(images, { transaction });
          }
        }
      }

      let deleteableVariantsQuantity = 0;
      for (const [variantId, variant] of existingVariantMap.entries()) {
        if (incomingVariantIds.has(String(variantId))) {
          await VarientImage.destroy({
            where: { varient_id: variantId },
            transaction,
          });
          await ProductVariantCombination.destroy({
            where: { product_varient_id: variantId },
            transaction,
          });

          const deleteableVariant = await ProductVariant.findByPk(variantId, {
            attributes: ["stack_quantity"],
          });
          deleteableVariantsQuantity += parseFloat(
            deleteableVariant?.stack_quantity || 0,
          );

          await ProductVariant.destroy({
            where: { id: variantId },
            transaction,
          });
          await Cart.destroy(
            {
              where: { varient_id: variantId },
            },
            { transaction },
          );
        }
      }

      await product.update(
        {
          title: sanitize(reqBody.title),
          description: sanitize(reqBody.description),
          tax: reqBody.is_charge_tax,
          detail: sanitize(reqBody.detail),
          technical_detail: sanitize(reqBody.technical_detail),
          thumbnail_image: sanitize(reqBody.thumbnail_image),
          product_video: sanitize(reqBody.product_video),
          price: sanitize(reqBody.price, 0),
          min_purchase_qtn: sanitize(reqBody.min_purchase_qtn, 1),
          max_purchase_qtn: sanitize(reqBody.max_purchase_qtn, 1),
          compare_price: sanitize(reqBody.compare_price, 0),
          cost_per_item: sanitize(reqBody.cost_per_item, 0),
          profit: sanitize(reqBody.profit, 0),
          margin: sanitize(reqBody.margin, 0),
          quantity:
            parseFloat(product.quantity) +
            newQuantity -
            deleteableVariantsQuantity,
          is_shipping: sanitize(reqBody.is_shipping, 0),
          is_featured: reqBody.is_featured ?? "no",
          is_trending: reqBody.is_trending ?? "no",
          meta_title: sanitize(reqBody.meta_title),
          meta_description: sanitize(reqBody.meta_description),
          meta_image: sanitize(reqBody.meta_image),
          hover_image: sanitize(reqBody.hover_image),
          hsn_code: sanitize(reqBody.hsn_code),
          sku: sanitize(reqBody.sku),
          weight: sanitize(reqBody.weight, 0),
          weight_unit: sanitize(reqBody.weight_unit),
          lenght: sanitize(reqBody.lenght, 0),
          lenght_unit: sanitize(reqBody.lenght_unit),
          height: sanitize(reqBody.height, 0),
          height_unit: sanitize(reqBody.height_unit),
          width: sanitize(reqBody.width, 0),
          width_unit: sanitize(reqBody.width_unit),
          sub_category: sanitize(reqBody.sub_category, null),
          status: "active",
          brand_id: sanitize(reqBody.brand),
        },
        { transaction },
      );

      if (newQuantity) {
        // Adding to inventory model
        const inventory = await Inventory.create(
          {
            product_id: id,
            type: "Addition",
            source: "Auto",
            quantity: newQuantity,
            remarks: "Variant Added",
          },
          { transaction },
        );
      }

      if (deleteableVariantsQuantity) {
        // Subtracting from inventory model
        const inventory = await Inventory.create(
          {
            product_id: id,
            type: "Reduction",
            source: "Auto",
            quantity: deleteableVariantsQuantity,
            remarks: "Variant Deleted",
          },
          { transaction },
        );
      }

      await transaction.commit();
      return {
        status: true,
        statusCode: 200,
        message: "Product updated successfully.",
        data: {},
      };
    } catch (error) {
      if (transaction.finished !== "rollback") {
        await transaction.rollback();
      }

      // Retry only on deadlock
      if (error.original?.code === "ER_LOCK_DEADLOCK") {
        console.warn(`Deadlock detected. Retry attempt ${attempt}...`);
        if (attempt < MAX_RETRIES) continue;
      }

      console.error("Product update error:", error);
      return {
        status: false,
        statusCode: 500,
        message: "Something went wrong during product update.",
        data: {},
      };
    }
  }
};

exports.updateStatus = async (reqBody) => {
  try {
    const product = await Product.update(
      {
        status: reqBody.status,
      },
      { where: { id: reqBody.id } },
    );
    return {
      status: true,
      statusCode: 200,
      message: "Status Changed Successfully.",
      data: {},
    };
  } catch (error) {
    return {
      status: false,
      statusCode: 422,
      message: "Something went wrong.",
      data: {},
    };
  }
};

exports.setProductPriority = async (reqBody) => {
  try {
    const product = await Product.update(
      {
        priority: reqBody.priority,
      },
      { where: { id: reqBody.product_id } },
    );
    return {
      status: true,
      statusCode: 200,
      message: "Set Priority Successfully.",
      data: {},
    };
  } catch (error) {
    return {
      status: false,
      statusCode: 422,
      message: "Something went wrong.",
      data: {},
    };
  }
};

exports.view = async (reqParam) => {
  try {
    const id = reqParam.id;

    const product = await Product.findOne({
      where: { id },
      include: [
        {
          model: Media,
          as: "Thumbnail",
          attributes: ["id", "file"],
        },
        {
          model: Media,
          as: "video",
          attributes: ["id", "file"],
        },
        {
          model: Media,
          as: "hoverImage",
          attributes: ["id", "file"],
        },
        {
          model: Media,
          as: "metaImage",
          attributes: ["id", "file"],
        },
        {
          model: Brand,
          attributes: ["id", "name"],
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
          model: ProductTagModel,
          attributes: ["product_id", "tag_id"],
          include: [
            {
              model: Tag,
              attributes: ["id", "name"],
            },
          ],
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
          attributes: [
            "id",
            "name",
            "sku",
            "price",
            "stack_quantity",
            "combination",
            "main_image_id",
          ],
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
            },
          ],
        },
        {
          model: HsnCode,
          attributes: ["id", "code"],
        },
        {
          model: Category,
          as: "subCategory",
          attributes: ["id", "name"],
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
    const categories =
      product.ProductCategories?.map((pc) => ({
        id: pc.Category?.id,
        name: pc.Category?.name,
        level: "category",
      })) || [];

    const subCategories = product.subCategory
      ? {
          id: product.subCategory?.id,
          name: product.subCategory?.name,
          level: "subCategory",
        }
      : null;

    const tags =
      product.ProductTagModels?.map((pt) => ({
        id: pt.Tag?.id,
        name: pt.Tag?.name,
      })) || [];

    const hsnCode = {
      id: product?.HsnCode.id,
      code: product?.HsnCode.code,
    };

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
    const mapItems = (items, mapper) => items?.map(mapper) || [];
    const variants = mapItems(product.ProductVariants, (variant) => ({
      id: variant.id,
      name: variant.name,
      sku: variant.sku,
      combination: variant.combination ? JSON.parse(variant.combination) : [],
      price: variant.price,
      stock_quantity: variant.stack_quantity,
      main_image: variant.mainImage
        ? {
            id: variant.mainImage.id,
            file: getImageUrl(variant.mainImage.file),
          }
        : null,
      images: mapItems(variant.VarientImages, (vi) => ({
        id: vi.file?.id,
        file: getImageUrl(vi.file?.file),
      })),
    }));
    const attributes = mapItems(product.ProductAttributes, (pa) => ({
      id: pa.attribute?.id,
      name: pa.attribute?.name,
      values: mapItems(pa.ProductAttributeValues, (val) => ({
        id: val.attribute_value?.id,
        name: val.attribute_value?.name,
      })),
    }));
    const total_quantity_value = product.ProductVariants?.reduce(
      (sum, variant) => sum + (variant.stack_quantity || 0),
      0,
    );

    const total_quantity =
      total_quantity_value === 0 || total_quantity_value == null
        ? (product.quantity ?? "0")
        : total_quantity_value;
    const response = {
      id: product.id,
      title: product.title,
      min_purchase_qtn: product.min_purchase_qtn,
      max_purchase_qtn: product.max_purchase_qtn,
      description: product.description,
      detail: product.detail,
      thumbnail_image_id: product.thumbnail_image,
      product_video_id: product.product_video,
      meta_image_id: product.meta_image,
      technical_detail: product.technical_detail,
      thumbnail_url: {
        file: getImageUrl(product.Thumbnail?.file),
        id: product.thumbnail_image,
      },
      video_url: {
        file: getImageUrl(product.video?.file),
        id: product.product_video,
      },
      meta_image_url: {
        file: getImageUrl(product.metaImage?.file),
        id: product.meta_image,
      },
      hover_image_url: {
        file: getImageUrl(product.hoverImage?.file),
        id: product.hover_image,
      },
      thumbnail_url:
        product.Thumbnail?.file && product.thumbnail_image
          ? {
              file: getImageUrl(product.Thumbnail.file),
              id: product.thumbnail_image,
            }
          : null,

      video_url:
        product.video?.file && product.product_video
          ? {
              file: getImageUrl(product.video.file),
              id: product.product_video,
            }
          : null,

      meta_image_url:
        product.metaImage?.file && product.meta_image
          ? {
              file: getImageUrl(product.metaImage.file),
              id: product.meta_image,
            }
          : null,
      hover_image:
        product.hoverImage?.file && product.hover_image
          ? {
              file: getImageUrl(product.hoverImage.file),
              id: product.hover_image,
            }
          : null,
      price: product.price,
      compare_price: product.compare_price,
      is_featured: product.is_featured,
      is_trending: product.is_trending,
      meta_title: product.meta_title,
      meta_description: product.meta_description,
      // hsn_code: product.hsn_code,
      hsn_code: hsnCode,
      sku: product.sku,
      weight: product.weight,
      tax: product.tax,
      is_shipping: product.is_shipping,
      weight_unit: product.weight_unit,
      lenght: product.lenght,
      lenght_unit: product.lenght_unit,
      height: product.height,
      height_unit: product.height_unit,
      width: product.width,
      width_unit: product.width_unit,
      status: product.status,
      brand: product.Brand,
      quantity: total_quantity,
      categories,
      subCategories,
      tags,
      media,
      variants,
      attributes,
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

const transformAttributes = async (
  attributeIds,
  attributeValues,
  price,
  sku,
  quantity = 1,
) => {
  const ids = attributeIds.split(",");
  const values = attributeValues.split(",");
  const attributes = await Attribute.findAll({
    where: {
      name: ids,
    },
    attributes: ["id"],
  });
  const attributesValues = await AttributeValueModel.findAll({
    where: {
      name: values,
    },
    attributes: ["id", "name", "attribute_id"],
  });
  const mappedAttributes = attributes.map((attr) => attr?.id);
  const mappedAttributesValues = attributesValues.map((attr) => ({
    id: attr?.id,
    name: attr?.name,
    attributeId: attr?.attribute_id,
  }));
  const selectedAttributeIds = mappedAttributes;
  const allValues = mappedAttributesValues;
  const grouped = {};
  allValues.forEach((val) => {
    if (selectedAttributeIds.includes(val.attributeId)) {
      if (!grouped[val.attributeId]) {
        grouped[val.attributeId] = [];
      }
      grouped[val.attributeId].push(val.id);
    }
  });
  const attributeArrays = Object.entries(grouped).map(
    ([attribute_id, attribute_values]) => ({
      attribute_id: Number(attribute_id),
      attribute_values,
    }),
  );
  const attributeArrayNew = await Promise.all(
    attributeArrays.map(async (attributeArray) => {
      const attributesValuesData = await AttributeValueModel.findAll({
        where: {
          id: attributeArray?.attribute_values,
        },
        attributes: ["id", "name"],
      });

      return {
        attribute_id: attributeArray.attribute_id,
        attribute_values: attributesValuesData.map((item) => item?.id),
        attribute_values_new: attributesValuesData.map((item) => ({
          name: item?.name,
          id: item?.id,
        })),
      };
    }),
  );
  const combinations = generateCombinationsWithIdsAndNames(attributeArrayNew);
  const variants = combinations.map((combination, index) => {
    return {
      sku: `${sku}`,
      name: combination.nameCombination,
      price: price || 0,
      stack_quantity: quantity || 1,
      stock_status: "yes",
      main_image_id: null,
      varient_images: [],
      valueIds: combination.idCombination,
    };
  });
  return { variants, attributeArrayNew };
};

function generateCombinationsWithIdsAndNames(attributes) {
  function helper(index, currentIds, currentNames, result) {
    if (index === attributes.length) {
      result.push({
        idCombination: [...currentIds],
        nameCombination: currentNames.join("_"),
      });
      return;
    }

    const attr = attributes[index];
    for (const value of attr.attribute_values_new) {
      currentIds.push(value.id);
      currentNames.push(value.name);
      helper(index + 1, currentIds, currentNames, result);
      currentIds.pop();
      currentNames.pop();
    }
  }
  const result = [];
  helper(0, [], [], result);
  return result;
}

exports.validateProductIds = async (productIds) => {
  try {
    const products = await Product.findAll({
      where: { id: productIds },
      attributes: ["id"],
    });
    const foundIds = products.map((product) => product.id);
    const missingIds = productIds.filter(
      (id) => !foundIds.includes(Number(id)),
    );
    return missingIds;
  } catch (err) {
    throw err;
  }
};

exports.productPerformanceReport = async ({
  page,
  pageSize,
  fromDate,
  toDate,
}) => {
  try {
    // Build date filter for orders (same as before)
    let dateFilter = {};
    if (fromDate && toDate) {
      dateFilter = {
        created_at: {
          [Op.between]: [fromDate, toDate],
        },
      };
    } else if (fromDate) {
      dateFilter = {
        created_at: {
          [Op.gte]: fromDate,
          [Op.lt]: new Date(
            new Date(fromDate).setDate(new Date(fromDate).getDate() + 1),
          ),
        },
      };
    } else if (toDate) {
      dateFilter = {
        created_at: {
          [Op.gte]: toDate,
          [Op.lt]: new Date(
            new Date(toDate).setDate(new Date(toDate).getDate() + 1),
          ),
        },
      };
    }
    // Fetch orders based on date filter (same as before)
    const orders = await Order.findAll({
      where: {
        order_status: { [Op.ne]: "cancelled" },
        ...dateFilter,
      },
      attributes: ["id"],
      include: {
        model: OrderDetail,
        attributes: ["product_id", "total_qtn", "total_amount", "tax"],
        as: "order_details",
      },
    });

    // Extract order details and product IDs (same as before)
    const orderDetails = orders.flatMap((order) => order.order_details || []);
    const productIds = [
      ...new Set(orderDetails.map((detail) => detail.product_id)),
    ];

    // Calculate TOTAL products sold (across all products)
    const totalProductsSold = orderDetails.reduce((acc, detail) => {
      return acc + parseFloat(detail.total_qtn || 0);
    }, 0);

    // Fetch products with pagination (same as before)
    const { rows: products, count } = await Product.findAndCountAll({
      where: {
        id: productIds,
        status: "active",
      },
      limit: pageSize,
      offset: (page - 1) * pageSize,
      order: [["id", "DESC"]],
    });

    // Rest of your code remains the same...
    const productVariants = await ProductVariant.findAll({
      where: { product_id: productIds },
      attributes: ["id", "product_id", "stack_quantity"],
      raw: true,
    });

    const reviews = await CustomerReview.findAll({
      where: { is_approved: true },
      attributes: ["id", "product_ids", "rating"],
      raw: true,
    });

    const mappedProducts = products.map((product) => {
      const productsSold = orderDetails.filter(
        (detail) => detail.product_id === product.id,
      );

      const unitsSold = productsSold.reduce((acc, prod) => {
        return acc + parseFloat(prod.total_qtn || 0);
      }, 0);

      const revenue = productsSold.reduce((acc, prod) => {
        return (
          acc + parseFloat(prod.total_amount || 0) - parseFloat(prod.tax || 0)
        );
      }, 0);

      let stockQty = 0;
      const variants = productVariants.filter(
        (variant) => variant.product_id === product.id,
      );
      if (!variants.length) {
        stockQty = product.quantity;
      } else {
        stockQty = variants.reduce((acc, variant) => {
          return acc + parseFloat(variant.stack_quantity || 0);
        }, 0);
      }

      const ratings = reviews.filter((review) =>
        review.product_ids.includes(product.id),
      );
      const totalRating = ratings.reduce((acc, rating) => {
        return acc + parseFloat(rating.rating || 0);
      }, 0);
      const avgRating = ratings.length
        ? (totalRating / ratings.length).toFixed(1)
        : "0.0";

      return {
        id: product.id,
        name: product.title,
        unitsSold,
        revenue: revenue.toFixed(2),
        stockQty,
        avgRating,
      };
    });

    return {
      status: true,
      statusCode: 200,
      message: "Data retrieved successfully.",
      data: {
        mappedProducts,
        totalRecords: count,
        totalPages: Math.ceil(count / pageSize),
        currentPage: page,
        totalProductsSold, // Add this to the response
      },
    };
  } catch (error) {
    console.error("Product report error:", error);
    return {
      status: false,
      statusCode: 422,
      message: "Something went wrong while retrieving products' data!",
      data: { error: error.message },
    };
  }
};
