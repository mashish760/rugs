const Joi = require("joi");
const { getUserInfo, response } = require("../../config/helpers");
const { body, validationResult } = require('express-validator');
const commonValidaion = require("./commonValidation");
const Category = require("../../models/categoryModel");
const Color = require("../../models/colorModel");
const Attribute = require("../../models/attributeModel");
const Tag = require("../../models/tagModel");
const User = require("../../models/userModel");
const Product = require("../../models/productModel");
const AttributeValueModel = require("../../models/attributeValueModel");
const { Op } = require("sequelize");

exports.validateLogin = async (req, res, next) => {
  try {
    let schema;

    schema = Joi.object({
      type: Joi.string().valid("email", "phone").required(),
      emailOrPhone: Joi.string().required(),
      platformId: Joi.string().required(),
      otp: Joi.string().required(),
      source: Joi.string().valid("Mobile", "Web", "Admin").optional(),
      role: Joi.string().valid("b2b", "b2c").required()
    });

    if (schema) {
      const { error } = schema.validate(req.body);
      if (error) {
        return response(res, req, 400, false, error.details[0].message, {});
      }
    }
    next();
  } catch (error) {
    return response(res, req, 400, false, error.message, {});
  }
};

exports.validateLoginWithPassword = async (req, res, next) => {
  try {
    let schema;

    // console.log("req:", req)

    schema = Joi.object({
      type: Joi.string().valid("email", "phone").required(),
      emailOrPhone: Joi.string().required(),
      platformId: Joi.string().required(),
      password: Joi.string().required(),
      role: Joi.string().required(),
    });

    if (schema) {
      const { error } = schema.validate(req.body);
      if (error) {
        return response(res, req, 400, false, error.details[0].message, {});
      }
    }
    next();
  } catch (error) {
    return response(res, req, 400, false, error.message, {});
  }
};

exports.validateAdminLogin = async (req, res, next) => {
  try {
    let schema;

    schema = Joi.object({
      ...commonValidaion.emailRequired('email'),
      ...commonValidaion.addressValidation('platform_id', false),
      ...commonValidaion.passwordRequired('password'),

    });

    if (schema) {
      const { error } = schema.validate(req.body);
      if (error) {
        return response(res, req, 400, false, error.details[0].message, {});
      }
    }
    next();
  } catch (error) {
    return response(res, req, 400, false, error.message, {});
  }
};

exports.validateCategory = async (req, res, next) => {
  try {
    let schema;

    schema = Joi.object({
      ...commonValidaion.CategoryNameValidation('name'),
      ...commonValidaion.addressValidation('description', false),
      ...commonValidaion.NumberValidation('parent_id', false),
      ...commonValidaion.NumberValidation('image', false),
      ...commonValidaion.NumberValidation('hover_image', false),
      ...commonValidaion.NumberValidation('icon', false),
      ...commonValidaion.addressValidation('meta_title', false),
      ...commonValidaion.addressValidation('meta_description', false),
      ...commonValidaion.NumberValidation('meta_image', false),
      ...commonValidaion.addressValidation('status', false)
    });

    if (schema) {
      const { error } = schema.validate(req.body);
      if (error) {
        commonValidaion.removeFiles(req?.files);
        return response(res, req, 400, false, error.details[0].message, {});
      }
    }
    await checkExistenceOnCreateOrUpdateCategory(req.body.name, 'name', Category, req.params.id, req, req.body.parent_id,);
    next();
  } catch (error) {
    return response(res, req, 400, false, error.message, {});
  }
};

exports.colorValidation = async (req, res, next) => {
  try {
    let schema;

    schema = Joi.object({
      ...commonValidaion.NameValidation('name'),
      ...commonValidaion.addressValidation('color_code'),
    });

    if (schema) {
      const { error } = schema.validate(req.body);
      if (error) {
        commonValidaion.removeFiles(req?.files);
        return response(res, req, 400, false, error.details[0].message, {});
      }
    }
    await checkExistenceOnCreateOrUpdate(req.body.name, 'name', AttributeValueModel, req.params.id, req);
    next();
  } catch (error) {
    return response(res, req, 400, false, error.message, {});
  }
};

exports.signupValidation = async (req, res, next) => {
  try {
    let schema;

    schema = Joi.object({
      ...commonValidaion.NameValidation('first_name'),
      ...commonValidaion.NameValidation('last_name', false),
      ...commonValidaion.emailRequired('email'),
      ...commonValidaion.mobileValidation('mobile_number'),
      ...commonValidaion.passwordRequired('password'),
      source: Joi.string().valid("Mobile", "Web", "Admin").optional(),
      platformId: Joi.string().optional(),
    });

    if (schema) {
      const { error } = schema.validate(req.body);
      if (error) {
        commonValidaion.removeFiles(req?.files);
        return response(res, req, 400, false, error.details[0].message, {});
      }
    }
    await checkExistenceOnCreateOrUpdate(req.body.mobile_number, 'mobile_number', User, req.params.id, req);
    next();
  } catch (error) {
    return response(res, req, 400, false, error.message, {});
  }
};

exports.validatePassword = async (req, res, next) => {
  try {
    let schema;

    schema = Joi.object({
      ...commonValidaion.passwordRequired('new_password'),
      ...commonValidaion.passwordRequired('confirm_new_password'),
    });

    if (schema) {
      const { error } = schema.validate(req.body);
      if (error) {
        commonValidaion.removeFiles(req?.files);
        return response(res, req, 400, false, error.details[0].message, {});
      }
    }
    next();
  } catch (error) {
    return response(res, req, 400, false, error.message, {});
  }
};

exports.validateResetPassword = async (req, res, next) => {
  try {
    let schema;

    schema = Joi.object({
      ...commonValidaion.passwordRequired('new_password'),
      ...commonValidaion.passwordRequired('confirm_new_password'),
      otp: Joi.string().required(),
      email: Joi.string().required()
    });

    if (schema) {
      const { error } = schema.validate(req.body);
      if (error) {
        commonValidaion.removeFiles(req?.files);
        return response(res, req, 400, false, error.details[0].message, {});
      }
    }
    next();
  } catch (error) {
    return response(res, req, 400, false, error.message, {});
  }
};

exports.validateContact = async (req, res, next) => {
  try {
    let schema;

    schema = Joi.object({
      ...commonValidaion.NameValidation('name'),
      ...commonValidaion.emailRequired('email'),
      ...commonValidaion.mobileValidation('mobile_number'),
      ...commonValidaion.addressValidation('message'),
    });

    if (schema) {
      const { error } = schema.validate(req.body);
      if (error) {
        commonValidaion.removeFiles(req?.files);
        return response(res, req, 400, false, error.details[0].message, {});
      }
    }
    next();
  } catch (error) {
    return response(res, req, 400, false, error.message, {});
  }
};

exports.attributeValidation = async (req, res, next) => {
  try {
    let schema;

    schema = Joi.object({
      ...commonValidaion.NameValidation('name'),
      ...commonValidaion.arrayValidation('values'),
    });

    if (schema) {
      const { error } = schema.validate(req.body);
      if (error) {
        commonValidaion.removeFiles(req?.files);
        return response(res, req, 400, false, error.details[0].message, {});
      }
    }
    await checkExistenceOnCreateOrUpdate(req.body.name, 'name', Attribute, req.params.id, req);
    next();
  } catch (error) {
    return response(res, req, 400, false, error.message, {});
  }
};

exports.tagValidation = async (req, res, next) => {
  try {
    let schema;

    schema = Joi.object({
      ...commonValidaion.NameValidation('name'),
    });

    if (schema) {
      const { error } = schema.validate(req.body);
      if (error) {
        commonValidaion.removeFiles(req?.files);
        return response(res, req, 400, false, error.details[0].message, {});
      }
    }
    await checkExistenceOnCreateOrUpdate(req.body.name, 'name', Tag, req.params.id, req);
    next();
  } catch (error) {
    return response(res, req, 400, false, error.message, {});
  }
};

exports.addressValidation = async (req, res, next) => {
  try {
    let schema;

    schema = Joi.object({
      ...commonValidaion.NumberValidation('user_id'),
      ...commonValidaion.NameValidation('first_name'),
      ...commonValidaion.NameValidation('last_name', false),
      ...commonValidaion.addressValidation('country'),
      ...commonValidaion.pincodeValidation('pincode'),
      ...commonValidaion.addressValidation('address'),
      aportment: Joi.string().optional(),
      ...commonValidaion.addressValidation('city'),
      ...commonValidaion.addressValidation('state'),
      ...commonValidaion.mobileValidation('phone_number'),

      email: Joi.string().email().required()
    });
    if (schema) {
      const { error } = schema.validate(req.body);
      if (error) {
        commonValidaion.removeFiles(req?.files);
        return response(res, req, 400, false, error.details[0].message, {});
      }
    }
    next();
  } catch (error) {
    return response(res, req, 400, false, error.message, {});
  }
};
exports.updateAddressValidation = async (req, res, next) => {
  try {
    let schema;

    schema = Joi.object({
      ...commonValidaion.NumberValidation('id'),
      ...commonValidaion.NameValidation('first_name'),
      ...commonValidaion.NameValidation('last_name', false),
      ...commonValidaion.addressValidation('country'),
      ...commonValidaion.pincodeValidation('pincode'),
      ...commonValidaion.addressValidation('address'),
      ...commonValidaion.addressValidation('city'),
      ...commonValidaion.addressValidation('state'),
      ...commonValidaion.mobileValidation('phone_number'),
      aportment: Joi.string().optional(),
      default: Joi.string().optional(),
      email: Joi.string().email().required()
    });
    if (schema) {
      const { error } = schema.validate(req.body);
      if (error) {
        commonValidaion.removeFiles(req?.files);
        return response(res, req, 400, false, error.details[0].message, {});
      }
    }
    next();
  } catch (error) {
    return response(res, req, 400, false, error.message, {});
  }
};

exports.userValidation = async (req, res, next) => {
  try {
    let schema;
    schema = Joi.object({
      ...commonValidaion.NameValidation('first_name'),
      ...commonValidaion.NameValidation('last_name', false),
      ...commonValidaion.emailRequired('email'),
      ...commonValidaion.mobileValidation('mobile_number'),
      ...commonValidaion.TrueFalseValidation('received_sms', false),
      ...commonValidaion.TrueFalseValidation('received_email', false),

    });
    if (schema) {
      const { error } = schema.validate(req.body);
      if (error) {
        commonValidaion.removeFiles(req?.files);
        return response(res, req, 400, false, error.details[0].message, {});
      }
    }
    await checkExistenceOnCreateOrUpdate(req.body.email, 'email', User, req.params.id, req);
    await checkExistenceOnCreateOrUpdate(req.body.mobile_number, 'mobile_number', User, req.params.id, req);
    next();
  } catch (error) {
    return response(res, req, 400, false, error.message, {});
  }
};

exports.adminUserValidation = async (req, res, next) => {
  try {
    let schema;
    schema = Joi.object({
      ...commonValidaion.NameValidation('name'),
      ...commonValidaion.emailRequired('email'),
      password: Joi.string()
        .min(8)
        .pattern(new RegExp('^(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{8,}$'))
        .required()
        .messages({
          'string.pattern.base': 'Password must be at least 8 characters long and include 1 uppercase letter, 1 number, and 1 special character'
        }), roleId: Joi.number().required()

    });
    if (schema) {
      const { error } = schema.validate(req.body);
      if (error) {
        commonValidaion.removeFiles(req?.files);
        return response(res, req, 400, false, error.details[0].message, {});
      }
    }

    next();
  } catch (error) {
    return response(res, req, 400, false, error.message, {});
  }
};

exports.adminUserUpdateValidation = async (req, res, next) => {
  try {
    let schema;
    schema = Joi.object({
      ...commonValidaion.NameValidation('name'),
      ...commonValidaion.emailRequired('email'),
      password: Joi.string().optional(),
      roleId: Joi.number().required()

    });
    if (schema) {
      const { error } = schema.validate(req.body);
      if (error) {
        commonValidaion.removeFiles(req?.files);
        return response(res, req, 400, false, error.details[0].message, {});
      }
    }

    next();
  } catch (error) {
    return response(res, req, 400, false, error.message, {});
  }
};

exports.roleValidation = async (req, res, next) => {
  try {
    let schema;
    schema = Joi.object({
      ...commonValidaion.NameValidation('name'),
      permissionIds: Joi.array().required()
    });

    if (schema) {
      const { error } = schema.validate(req.body);
      if (error) {
        commonValidaion.removeFiles(req?.files);
        return response(res, req, 400, false, error.details[0].message, {});
      }
    }

    next();
  } catch (error) {
    return response(res, req, 400, false, error.message, {});
  }
};

exports.validateMedia = async (req, res, next) => {
  try {
    let schema;
    schema = Joi.object({
      ...commonValidaion.NameValidation('name', false),
      ...commonValidaion.fileValidation('file', false, req?.files),
    });
    if (schema) {
      const { error } = schema.validate(req.body);
      if (error) {
        commonValidaion.removeFiles(req?.files);
        return response(res, req, 400, false, error.details[0].message, {});
      }
    }
    next();
  } catch (error) {
    return response(res, req, 400, false, error.message, {});
  }
};

exports.validateProduct = async (req, res, next) => {
  try {
    // console.log("Body:", req.body)
    // Variant-level schema
    const variantSchema = Joi.object({
      name: Joi.string().allow('', null),
      sku: Joi.string().max(100).required().messages({
        'string.base': 'Variant SKU must be a string',
        'string.empty': 'Variant SKU is required',
        'string.max': 'Variant SKU must not exceed 100 characters',
        'any.required': 'Variant SKU is required'
      }),
      price: Joi.number().greater(0).required().messages({
        'number.base': 'Variant price must be a number',
        'number.greater': 'Variant price must be greater than 0',
        'any.required': 'Variant price is required'
      }),
      stack_quantity: Joi.number().integer().min(0).allow(null),
      stock_status: Joi.string().valid('yes', 'no').allow('', null),
      main_image_id: Joi.number().allow(null),
      varient_images: Joi.array().items(Joi.number()).allow(null),
      valueIds: Joi.array().items(Joi.number()).allow(null)
    });

    // Product-level schema
    const schema = Joi.object({
      title: Joi.string().required().messages({
        'string.base': 'Title must be a string',
        'string.empty': 'Title is required',
        'any.required': 'Title is required'
      }),
      description: Joi.string().required().messages({
        'string.base': 'Description must be a string',
        'string.empty': 'Description is required',
        'any.required': 'Description is required'
      }),
      price: Joi.number().greater(0).required().messages({
        'number.base': 'Product price must be a number',
        'number.greater': 'Product price must be greater than 0',
        'any.required': 'Product price is required'
      }),
      compare_price: Joi.number().allow('', null),
      cost_per_item: Joi.number().allow('', null),
      profit: Joi.number().allow('', null),
      margin: Joi.number().allow('', null),
      min_purchase_qtn: Joi.number().allow('', null),
      max_purchase_qtn: Joi.number().allow('', null),
      sku: Joi.string().max(100).required().messages({
        'string.base': 'Product SKU must be a string',
        'string.empty': 'Product SKU is required',
        'string.max': 'Product SKU must not exceed 100 characters',
        'any.required': 'Product SKU is required'
      }),
      category: Joi.array().items(Joi.number()).min(1).required().messages({
        'array.base': 'Category must be an array',
        'array.min': 'At least one category is required',
        'any.required': 'Category is required'
      }),
      sub_category: Joi.number().integer().positive().optional(),
      variants: Joi.array().items(variantSchema).messages({
        'array.base': 'Variants must be an array'
      }),
      weight: Joi.number().allow('', null),
      weight_unit: Joi.string().allow('', null),
      detail: Joi.string().allow('', null),
      is_charge_tax: Joi.string().allow('', null),
      quantity: Joi.number().allow('', null),
      is_shipping: Joi.number().allow('', null),

      technical_detail: Joi.string().allow('', null),
      lenght: Joi.number().allow('', null),
      lenght_unit: Joi.string().allow('', null),
      height: Joi.number().allow('', null),
      height_unit: Joi.string().allow('', null),
      width: Joi.number().allow('', null),
      width_unit: Joi.string().allow('', null),
      is_featured: Joi.string().allow(null),
      is_trending: Joi.string().allow(null),
      tags: Joi.array().items(Joi.number()).allow(null),
      meta_title: Joi.string().allow('', null),
      meta_description: Joi.string().allow('', null),
      meta_image: Joi.any().allow('', null),
      hover_image: Joi.any().allow('', null),
      brand: Joi.any().allow('', null),
      hsn_code: Joi.number().positive().required(),
      media: Joi.array().items(Joi.number()).allow(null),
      thumbnail_image: Joi.any().allow('', null),
      product_video: Joi.any().allow('', null),
      colors: Joi.array().items(Joi.number()).allow(null),
      attribute: Joi.array().items(
        Joi.object({
          attribute_id: Joi.number().required(),
          attribute_values: Joi.array().items(Joi.number()).required()
        })
      ).allow(null),
      status: Joi.string().valid('active', 'draft', 'archived', 'trashed', '').required().messages({
        'string.empty': 'Status is required',
        'any.only': 'Status must be vaild',
        'any.required': 'Status is required'
      })
    });



    const { error } = schema.validate(req.body, { abortEarly: true });

    if (error) {
      return response(res, req, 400, false, error.details[0].message, {});
    }
    await checkExistenceOnCreateOrUpdate(req.body.sku, 'sku', Product, req.params.id, req);

    next();
  } catch (error) {
    return response(res, req, 400, false, error.message, {});
  }
};

exports.validateUpdateProduct = async (req, res, next) => {
  try {
    // Variant-level schema
    const variantSchema = Joi.object({
      name: Joi.string().allow('', null),
      id: Joi.allow('', null),
      sku: Joi.string().max(100).required().messages({
        'string.base': 'Variant SKU must be a string',
        'string.empty': 'Variant SKU is required',
        'string.max': 'Variant SKU must not exceed 100 characters',
        'any.required': 'Variant SKU is required'
      }),
      price: Joi.number().greater(0).required().messages({
        'number.base': 'Variant price must be a number',
        'number.greater': 'Variant price must be greater than 0',
        'any.required': 'Variant price is required'
      }),
      stack_quantity: Joi.number().integer().min(0).allow(null),
      stock_status: Joi.string().valid('yes', 'no').allow('', null),
      main_image_id: Joi.number().allow(null),
      varient_images: Joi.array().items(Joi.number()).allow(null),
      valueIds: Joi.array().items(Joi.number()).allow(null)
    });

    // Product-level schema
    const schema = Joi.object({
      title: Joi.string().required().messages({
        'string.base': 'Title must be a string',
        'string.empty': 'Title is required',
        'any.required': 'Title is required'
      }),
      description: Joi.string().required().messages({
        'string.base': 'Description must be a string',
        'string.empty': 'Description is required',
        'any.required': 'Description is required'
      }),
      price: Joi.number().greater(0).required().messages({
        'number.base': 'Product price must be a number',
        'number.greater': 'Product price must be greater than 0',
        'any.required': 'Product price is required'
      }),
      compare_price: Joi.number().allow('', null),
      cost_per_item: Joi.number().allow('', null),
      profit: Joi.number().allow('', null),
      margin: Joi.number().allow('', null),
      min_purchase_qtn: Joi.number().allow('', null),
      max_purchase_qtn: Joi.number().allow('', null),
      sku: Joi.string().max(100).required().messages({
        'string.base': 'Product SKU must be a string',
        'string.empty': 'Product SKU is required',
        'string.max': 'Product SKU must not exceed 100 characters',
        'any.required': 'Product SKU is required'
      }),
      category: Joi.array().items(Joi.number()).min(1).required().messages({
        'array.base': 'Category must be an array',
        'array.min': 'At least one category is required',
        'any.required': 'Category is required'
      }),
      sub_category: Joi.number().integer().positive().optional(),
      variants: Joi.array().items(variantSchema).messages({
        'array.base': 'Variants must be an array'
      }),
      weight: Joi.number().allow('', null),
      id: Joi.number().allow('', null),
      weight_unit: Joi.string().allow('', null),
      detail: Joi.string().allow('', null),
      is_charge_tax: Joi.string().allow('', null),
      quantity: Joi.number().allow('', null),
      is_shipping: Joi.number().allow('', null),

      technical_detail: Joi.string().allow('', null),
      lenght: Joi.number().allow('', null),
      lenght_unit: Joi.string().allow('', null),
      height: Joi.number().allow('', null),
      height_unit: Joi.string().allow('', null),
      width: Joi.number().allow('', null),
      width_unit: Joi.string().allow('', null),
      is_featured: Joi.string().allow(null),
      is_trending: Joi.string().allow(null),
      tags: Joi.array().items(Joi.number()).allow(null),
      meta_title: Joi.string().allow('', null),
      meta_description: Joi.string().allow('', null),
      meta_image: Joi.any().allow('', null),
      hsn_code: Joi.number().positive().required(),
      media: Joi.array().items(Joi.number()).allow(null),
      thumbnail_image: Joi.any().allow('', null),
      hover_image: Joi.any().allow('', null),
      brand: Joi.any().allow('', null),
      product_video: Joi.any().allow('', null),
      colors: Joi.array().items(Joi.number()).allow(null),
      attribute: Joi.array().items(
        Joi.object({
          attribute_id: Joi.number().required(),
          attribute_values: Joi.array().items(Joi.number()).required()
        })
      ).allow(null),
      status: Joi.string().valid('active', 'draft', 'archived', 'trashed', '').required().messages({
        'string.empty': 'Status is required',
        'any.only': 'Status must be vaild',
        'any.required': 'Status is required'
      })
    });



    const { error } = schema.validate(req.body, { abortEarly: true });

    if (error) {
      return response(res, req, 400, false, error.details[0].message, {});
    }
    await checkExistenceOnCreateOrUpdate(req.body.sku, 'sku', Product, req.params.id, req);

    next();
  } catch (error) {
    return response(res, req, 400, false, error.message, {});
  }
};

exports.featureStoreValidationSchema = Joi.object({
  categoryId: Joi.number().required().allow('').messages({
    'any.required': 'Category ID is required.',
    'number.base': 'Category ID must be a number.',
  }),
  productIds: Joi.alternatives()
    .try(
      Joi.array().items(Joi.number()).messages({
        'array.includes': 'Product IDs must be numbers.',
      }),
      Joi.string()
    )
    .required()
    .messages({
      'any.required': 'Product IDs are required.',
      'alternatives.match': 'Product IDs must be an array of numbers or a JSON string.',
    }),
  data: Joi.alternatives()
    .try(Joi.array().items(
      Joi.object({
        title: Joi.string().allow('').required().messages({
          'any.required': 'Title key is required.',
          'string.base': 'Title must be a string.',
        }),
        description: Joi.string().allow('').required().messages({
          'any.required': 'Description key is required.',
          'string.base': 'Description must be a string.',
        }),
        imageId: Joi.number().allow(null).required().messages({
          'any.required': 'Image ID key is required.',
          'number.base': 'Image ID must be a number or null.',
        }),
      })
    ), Joi.string())
    .required()
    .messages({
      'any.required': 'Feature data is required.',
      'alternatives.match': 'Data must be an array of objects or a JSON string.',
    }),
});

exports.featureUpdateValidationSchema = Joi.object({
  id: Joi.alternatives()
    .try(Joi.number(), Joi.string().regex(/^[0-9]+$/))
    .custom((value) => Number(value))
    .required(),

  productIds: Joi.alternatives()
    .try(Joi.array().items(Joi.number()), Joi.string())
    .required()
    .custom((value, helpers) => {
      if (typeof value === 'string') {
        try {
          const parsed = JSON.parse(value);
          if (!Array.isArray(parsed)) throw new Error();
          return parsed;
        } catch {
          return helpers.message('productIds must be a valid JSON array string.');
        }
      }
      return value;
    }),

  categoryId: Joi.alternatives()
    .try(Joi.number(), Joi.string().valid('null'))
    .custom((value) => (value === 'null' ? null : Number(value)))
    .allow(null),

  data: Joi.alternatives()
    .try(
      Joi.array().items(
        Joi.object({
          id: Joi.number().required(),
          title: Joi.string().allow('', null),
          description: Joi.string().allow('', null),
          imageId: Joi.number().allow(null),
        })
      ),
      Joi.string()
    )
    .required()
    .custom((value, helpers) => {
      if (typeof value === 'string') {
        try {
          const parsed = JSON.parse(value);
          if (!Array.isArray(parsed)) throw new Error();
          return parsed;
        } catch {
          return helpers.message('data must be a valid JSON array string.');
        }
      }
      return value;
    }),
}).custom((value, helpers) => {
  const { productIds, categoryId } = value;

  const hasProductIds = Array.isArray(productIds) && productIds.length > 0;
  const hasCategory = categoryId !== null;

  if (!hasProductIds && !hasCategory) {
    return helpers.message('At least one of productIds (non-empty) or categoryId (non-null) is required.');
  }

  return value;
});

exports.featureDeleteValidationSchema = Joi.object({
  featureId: Joi.number().required().messages({
    'any.required': 'Feature ID is required.',
    'number.base': 'Feature ID must be a number.',
  }),
});

const JoiExtended = Joi.extend((joi) => ({
  type: 'arrayOrStringifiedArray',
  base: joi.array(),
  coerce: (value, helpers) => {
    if (typeof value === 'string') {
      try {
        // console.log("Value:", value)
        const parsed = JSON.parse(value);
        // console.log("parsed:", value)
        if (Array.isArray(parsed)) return { value: parsed };
      } catch {
        return { value, errors: helpers.error('arrayOrStringifiedArray.invalid') };
      }
    }
    return { value };
  },
  messages: {
    'arrayOrStringifiedArray.invalid': '{{#label}} must be a valid array or stringified array'
  }
}));

// Allow empty arrays for application_* fields
const idArray = JoiExtended.arrayOrStringifiedArray()
  .items(Joi.number().integer().positive());

// Require at least one element for other ID arrays
const nonEmptyIdArray = JoiExtended.arrayOrStringifiedArray()
  .items(Joi.number().integer().positive())
  .min(1);

// const stringArray = JoiExtended.arrayOrStringifiedArray()
//   .items(Joi.string().min(1))
//   .min(1)
//   .optional();

const stringArray = JoiExtended.arrayOrStringifiedArray()
  .items(Joi.string().allow(''))
  .min(1)
  .optional();

const hotListProductSchema = JoiExtended.arrayOrStringifiedArray().items(
  Joi.object({
    hot_list_id: Joi.number().integer().min(0).required(),
    product_ids: Joi.array().items(
      Joi.number().integer().min(1)  // assuming product IDs are positive integers
    ).min(1).required()  // at least one product ID required
  })
).min(1);

const hotListProductIdSchema = Joi.alternatives().try(
  Joi.array().items(Joi.number().integer().min(1)).min(1),
  Joi.string().custom((value, helpers) => {
    try {
      const parsed = JSON.parse(value);

      if (!Array.isArray(parsed)) throw new Error();
      const allValid = parsed.every(num => Number.isInteger(num) && num >= 1);
      if (!allValid) throw new Error();
      return parsed;
    } catch {
      return helpers.error('any.invalid');
    }
  }, 'Stringified array of product IDs')
);

exports.homepageSchema = JoiExtended.object({
  section_name: Joi.string()
    .valid('Hero', 'Content', 'Carousel', 'Banner', 'CTA', 'Grid', 'SelectProduct', 'ShopByBrand', 'ShopByCategory', 'TopSellingProducts')
    .required(),

  // CONDITIONAL FIELDS BASED ON section_name
  banner_style: Joi.string().valid('Image', 'Video', 'Slider')
    .when('section_name', { is: 'Hero', then: Joi.required(), otherwise: Joi.optional() }),

  banner_media_ids: nonEmptyIdArray.when('section_name', {
    is: 'Hero',
    then: nonEmptyIdArray.required(),
    otherwise: nonEmptyIdArray.optional()
  }),

  heading: Joi.string()
    .allow("")
    .when('section_name', {
      is: Joi.valid('Content', 'Carousel', 'Banner', 'CTA', 'SelectProduct', 'Grid', 'ShopByBrand'),
      then: Joi.required(),
      otherwise: Joi.optional()
    }),

  right_heading: Joi.string()
    .allow("")
    .when('section_name', {
      is: Joi.valid('Banner'),
      then: Joi.required(),
      otherwise: Joi.optional()
    }),

  sub_heading: Joi.string()
    .allow("")
    .when('section_name', {
      is: Joi.valid('Content', 'Carousel', 'SelectProduct', 'Grid',),
      then: Joi.required(),
      otherwise: Joi.optional()
    }),

  description: Joi.string()
    .allow("")
    .when('section_name', {
      is: Joi.valid('Banner', 'CTA'),
      then: Joi.required(),
      otherwise: Joi.optional()
    }),
  right_subheading: Joi.string()
    .allow("")
    .when('section_name', {
      is: Joi.valid('Banner'),
      then: Joi.required(),
      otherwise: Joi.optional()
    }),

  button_text: Joi.string().optional(),
  button_url: Joi.string().uri().optional(),
  button_style: Joi.string().optional(),

  rotating_words: stringArray.optional(),
  // rotating_words: Joi.array().items(Joi.string().allow('')).optional(),

  hot_list: hotListProductSchema.when('section_name', {
    is: Joi.valid('Carousel', 'Grid'),
    then: hotListProductSchema.required(),
    otherwise: hotListProductSchema.optional()
  }),

  new_section_product_ids: hotListProductIdSchema.when('section_name', {
    is: Joi.valid('SelectProduct'),
    then: hotListProductIdSchema.required(),
    otherwise: hotListProductIdSchema.optional()
  }),

  new_section_product_ids: hotListProductIdSchema.when('section_name', {
    is: Joi.valid('ShopByBrand'),
    then: hotListProductIdSchema.required(),
    otherwise: hotListProductIdSchema.optional()
  }),


  logo_media_ids: nonEmptyIdArray.when('section_name', {
    is: 'Content',
    then: nonEmptyIdArray.required(),
    otherwise: nonEmptyIdArray.optional()
  }),

  grid_media_ids: nonEmptyIdArray.when('section_name', {
    is: Joi.valid('Content', 'CTA'),
    then: nonEmptyIdArray.required(),
    otherwise: nonEmptyIdArray.optional()
  }),

  background_media_ids: nonEmptyIdArray.when('section_name', {
    is: Joi.valid('Banner', 'CTA', 'Grid'),
    then: nonEmptyIdArray.required(),
    otherwise: nonEmptyIdArray.optional()
  }),

  type: Joi.string().valid("add", "update").required(),

  id: Joi.number()
    .integer()
    .positive()
    .when('type', {
      is: 'update',
      then: Joi.when('section_name', {
        is: 'Hero',
        then: Joi.required(),
        otherwise: Joi.optional()
      }),
      otherwise: Joi.optional()
    }),
});

exports.idSchema = Joi.object({
  id: Joi.number().integer().positive().required(),
});

exports.pageStoreSchema = Joi.object({
  title: Joi.string().required(),
  slug: Joi.string().required(),
  content: Joi.string().required(),
  isVisible: Joi.boolean().required(),
  template: Joi.string().required(),
  searchEnginePageTitle: Joi.string().allow(null, ''),
  searchEngineMetaDescription: Joi.string().allow(null, ''),
  searchEngineUrlHandle: Joi.string().allow(null, ''),
});

exports.pageUpdateSchema = this.idSchema.concat(this.pageStoreSchema);

exports.currencyStoreSchema = Joi.object({
  currency: Joi.string().required().length(3),
  symbol: Joi.string().required().length(1),
});

exports.currencyUpdateSchema = this.idSchema.concat(this.currencyStoreSchema);

// Hot List
exports.hotListStoreSchema = Joi.object({
  name: Joi.string().required()
});
exports.hotListUpdateSchema = this.idSchema.concat(this.hotListStoreSchema);
// ----------

// Payment method
exports.paymentMethodStoreSchema = Joi.object({
  name: Joi.string().required()
});
exports.paymentMethodUpdateSchema = this.idSchema.concat(this.paymentMethodStoreSchema);

// Payment method
exports.deliveryPartnerStoreSchema = Joi.object({
  name: Joi.string().required()
});

exports.deliveryPartnerUpdateSchema = this.idSchema.concat(this.deliveryPartnerStoreSchema);

// Taxes
exports.globalTaxStoreSchema = Joi.object({
  name: Joi.string().required(),
  description: Joi.string().optional(),
  cgstRate: Joi.number().min(1).max(100).required(),
  sgstRate: Joi.number().min(1).max(100).required(),
  igstRate: Joi.number().min(1).max(100).required(),
}).custom((object, helpers) => {
  if (object.cgstRate !== object.sgstRate) {
    return helpers.message('CGST and SGST rates must be equal');
  }
  return object;
});

exports.hsnTaxStoreSchema = Joi.object({
  hsnCodeId: Joi.number().min(1).required(),
  cgstRate: Joi.number().min(1).max(100).required(),
  sgstRate: Joi.number().min(1).max(100).required(),
  igstRate: Joi.number().min(1).max(100).required(),
}).custom((object, helpers) => {
  if (object.cgstRate !== object.sgstRate) {
    return helpers.message('CGST and SGST rates must be equal');
  }
  return object;
});

// Shipping Charges
exports.shippingChargeStoreSchema = Joi.object({
  name: Joi.string().required(),
  description: Joi.string().optional(),
  price: Joi.number().required(),
  cashOnDelivery: Joi.boolean().required().allow(null),
  prepaid: Joi.boolean().required().allow(null),
  outOfState: Joi.boolean().required().allow(null),
  minPrice: Joi.number().positive().optional(),
  maxPrice: Joi.number().positive().optional(),
});

exports.shippingChargeupdateSchema = this.idSchema.concat(this.shippingChargeStoreSchema);
// ------------

exports.customerReviewStoreSchema = Joi.object({
  review: Joi.string().required(),
  description: Joi.string().optional(),
  customerId: Joi.number().positive().optional(),
  customerName: Joi.string().optional(),
  rating: Joi.number().min(1).max(5).required(),
  isApproved: Joi.boolean().optional(),
  productIds: nonEmptyIdArray.required(),
  mediaIds: idArray.optional(),
}).xor('customerId', 'customerName').messages({
  'object.xor': 'Either "customerId" or "customerName" must be provided',
});

exports.customerReviewUpdateSchema = this.idSchema.concat(this.customerReviewStoreSchema);

// Wallet Transaction
exports.walletTransactionStoreSchema = Joi.object({
  userId: Joi.number().positive().required(),
  type: Joi.string().valid("Deposit", "Refund", "Withdrawal", "Deduction").required(),
  orderId: Joi.number().positive()
    .when("type", {
      is: ["Refund", "Deduction"],
      then: Joi.required(),
      otherwise: Joi.optional()
    }),
  ref_num: Joi.number().positive().optional(),
  status: Joi.string().allow("Pending", "Rejected", "Completed").optional(),
  amount: Joi.number().positive().required(),
  date: Joi.string()
    .pattern(/^\d{4}-\d{2}-\d{2}$/) // DD/MM/YYYY
    .custom((value, helpers) => {
      const [day, month, year] = value.split('/');
      const inputDate = new Date(`${year}-${month}-${day}`);
      const today = new Date();
      today.setHours(0, 0, 0, 0); // Reset time to compare only dates

      if (inputDate > today) {
        return helpers.error('date.future');
      }
      return value;
    })
    .messages({
      'date.future': 'Date cannot be in the future',
      'string.pattern.base': 'Date must be in DD/MM/YYYY format',
    }),
  // date: Joi.string()
  //   .pattern(/^\d{4}-\d{2}-\d{2}$/) // YYYY-MM-DD
  //   .message('Date must be in YYYY-MM-DD format')
  //   .required(),
  remarks: Joi.string().optional(),
  createdBy: Joi.string().allow("Admin", "User").optional()
});
exports.walletTransactionUpdateSchema = this.idSchema.concat(this.walletTransactionStoreSchema);
// -----------------

// Coupon Code
exports.couponCodeStoreSchema = Joi.object({
  code: Joi.string().required(),
  type: Joi.string().valid("Fixed", "Percentage").required(),
  minOrderAmount: Joi.number().positive().required(),
  amount: Joi.number().positive().required(),
  maxAmount: Joi.number().positive().optional(),
  status: Joi.boolean().optional(),
  heading: Joi.string().required(),
  description: Joi.string().required(),
  startDate: Joi.string().required().custom((value, helpers) => {
    const date = new Date(value);
    if (isNaN(date.getTime())) {
      return helpers.error('any.invalid', { message: 'must be a valid date string (YYYY-MM-DD)' });
    }
    return value;
  }, 'Date validation'),
  endDate: Joi.string().required().custom((value, helpers) => {
    const date = new Date(value);
    if (isNaN(date.getTime())) {
      return helpers.error('any.invalid', { message: 'must be a valid date string (YYYY-MM-DD)' });
    }
    return value;
  }, 'Date validation'),
  imageId: Joi.number().positive().required(),
});

exports.couponCodeUpdateSchema = this.idSchema.concat(this.couponCodeStoreSchema);
// ---------

// HSN Code
exports.hsnCodeStoreSchema = Joi.object({
  code: Joi.string()
    .pattern(/^\d{4,8}$/)
    .required()
    .messages({
      'string.base': 'HSN code must be a string.',
      'string.empty': 'HSN code is required.',
      'string.pattern.base': 'HSN code must be a numeric string between 4 and 8 digits.',
      'any.required': 'HSN code is required.'
    })
});

exports.hsnCodeUpdateSchema = this.idSchema.concat(this.hsnCodeStoreSchema);
// ----------

// HSN Code
exports.warehouseStoreSchema = Joi.object({
  name: Joi.string().required(),
  cityId: Joi.number().positive().required(),
  stateId: Joi.number().positive().required(),
  pin: Joi.string()
    .pattern(/^\d{6}$/)
    .required()
    .messages({
      'string.base': 'PIN must be a string.',
      'string.empty': 'Pin is required.',
      'string.pattern.base': 'PIN must be a 6 digits long.',
      'any.required': 'Pin is required.'
    }),
  countryId: Joi.number().positive().optional(),
  phone: Joi.string().required(),
  email: Joi.string().required(),
  address: Joi.string().required(),

});

exports.warehouseUpdateSchema = this.idSchema.concat(this.warehouseStoreSchema);
// ----------

// Order
const orderProductSchema = JoiExtended.arrayOrStringifiedArray().items(
  Joi.object({
    // product_id: Joi.number().integer().min(1).required(),
    product_id: Joi.number().integer().min(1).required(),

    variant_id: Joi.number().integer().min(1).optional(),
    quantity: Joi.number().integer().min(1).required(),
  })
).min(1);

exports.orderStoreSchema = Joi.object({
  userId: Joi.number().positive().required(),
  billingAddressId: Joi.number().positive().required(),
  shippingAddressId: Joi.number().positive().required(),
  paymentStatus: Joi.string().valid("Paid", "Unpaid", "COD").required(),
  paymentMode: Joi.string().required(),
  utrNumber: Joi.string().optional(),
  additionalDiscount: Joi.number().positive().optional(),
  isShippingApplicable: Joi.number().valid(0, 1).required(),
  walletDeduction: Joi.number().positive().optional(),
  // deliveryPartner: Joi.string().optional(),
  couponCode: Joi.string().optional(),
  products: orderProductSchema.required()
});

exports.orderConfirmSchema = Joi.object({
  id: Joi.number().positive().required(),
  paymentStatus: Joi.string().valid("Paid", "COD").optional(),
  paymentMode: Joi.string().optional(),
  utrNumber: Joi.string()
    .when("paymentStatus", { is: "Paid", then: Joi.required(), otherwise: Joi.optional() }),
  isShippingApplicable: Joi.number().valid(0, 1).required(),
  pickupLocation: Joi.string().required()

  // walletDeduction: Joi.number().positive().optional(),
  // deliveryPartner: Joi.string()
  //   .when( "isShippingApplicable", { is: 1, then: Joi.required(), otherwise: Joi.optional() } ),
});

// exports.orderCalculationSchema = Joi.object({
//   products: orderProductSchema.required(),
//   shippingAddressId: Joi.number().positive().optional(),
//   additionalDiscount: Joi.number().positive().optional(),
//   isShippingApplicable: Joi.number().valid(0, 1).optional(),
//   walletDeduction: Joi.number().positive().optional(),
//   userId: Joi.number().positive().optional(),
//   iswalletcharge: Joi.boolean().optional(),
// });
exports.orderCalculationSchema = Joi.object({
  products: orderProductSchema.required(),
  shippingAddressId: Joi.number().positive().optional(),
  additionalDiscount: Joi.number().positive().optional(),
  isShippingApplicable: Joi.number().valid(0, 1).optional(),
  walletDeduction: Joi.number().positive().optional(),
  couponCode: Joi.string().optional(),
  paymentStatus: Joi.string().optional(),
  paymentMode: Joi.string().optional()
});

exports.orderCancelSchema = Joi.object({
  id: Joi.number().positive().required(),
  cancellationReason: Joi.string().valid(
    "Ordered by mistake",
    "No longer needed the item",
    "Found a better price elsewhere",
    "Changed my mind",
    "Ordered the wrong item/variant (size, color, etc.)",
    "Delivery time is too long",
    "Payment failed",
    "Shipping cost is too high",
    "Other"
  ).required(),
  otherCancellationReason: Joi.string().when("cancellationReason", { is: "Other", then: Joi.required(), otherwise: Joi.optional() }),
  refundType: Joi.string().valid("Wallet", "Original Source").optional()
});

exports.orderRejectSchema = Joi.object({
  id: Joi.number().positive().required(),
  rejectionReason: Joi.string().valid(
    "High Return Rate from Customer",
    "Delivery Address Issues",
    "Stock Unavailability",
    "Suspicious/Fraudulent Activity",
    "COD Limit Exceeded",
    "First-Time Customer with High-Value Order",
    "Repeated COD Cancellations",
    "Service Unavailable in Area",
    "Product Category Restriction",
    "Internal Policy Changes",
    "Other"
  ).required(),
  otherRejectReason: Joi.string().when("rejectionReason", { is: "Other", then: Joi.required(), otherwise: Joi.optional() }),
});

// exports.orderPickupSchema = Joi.object({
//   orderId: Joi.number().positive().required(),
// });

// ----------

// Returns
exports.returnStoreSchema = Joi.object({
  orderId: Joi.number().positive().required(),
  reason: Joi.string().valid(
    "Product is not as described",
    "Wrong item received",
    "Product missing parts or accessories",
    "Received a defective or damaged item",
    "Size issue",
    "Changed my mind",
    "Found a better alternative",
    "Don’t like the quality",
    "Not worth the price",
    "Item arrived too late",
    "Package was tampered with",
    "Received empty package",
    "Other"
  ).required(),
  remark: Joi.string().when("reason", { is: "Other", then: Joi.required(), otherwise: Joi.optional() }),
  refundType: Joi.string().valid("Wallet", "Original Source", "Hybrid").required(),
  file: Joi.any().optional(),
  source: Joi.string().valid("Web", "Mobile", "Admin").required()
});

// exports.returnConfirmSchema = Joi.object({
//   orderId: Joi.number().positive().required(),
// });
// ------------

// Refunds
exports.refundStoreSchema = Joi.object({
  orderId: Joi.number().positive().required(),
  reason: Joi.string().valid(
    "Ordered by mistake",
    "No longer needed the item",
    "Found a better price elsewhere",
    "Changed my mind",
    "Ordered the wrong item/variant (size, color, etc.)",
    "Delivery time is too long",
    "Payment failed",
    "Shipping cost is too high",
    "Product is not as described",
    "Wrong item received",
    "Product missing parts or accessories",
    "Received a defective or damaged item",
    "Size issue",
    "Changed my mind",
    "Found a better alternative",
    "Don’t like the quality",
    "Not worth the price",
    "Item arrived too late",
    "Package was tampered with",
    "Received empty package",
    "Other"
  ).optional(),
  // otherReason: Joi.string().when("reason", { is: "Other", then: Joi.required(), otherwise: Joi.optional() }),
  otherReason: Joi.string().optional(),
  modeOfRefund: Joi.string().valid("Wallet", "Original Source").optional(),
});
// ------------

// Seo
exports.seoMetaStoreOrUpdateSchema = Joi.object({
  title: Joi.string().required(),
  description: Joi.string().required(),
  tags: Joi.string().required(),
});
// ----------

// Inventory
exports.storeInventory = Joi.object({
  productId: Joi.number().required(),
  variantId: Joi.number().optional(),
  type: Joi.string().valid("Addition", "Reduction").required(),
  quantity: Joi.number().positive().required(),
  remarks: Joi.string().optional()
});
// ----------

exports.trackDeliveryManual = Joi.object({
  id: Joi.number().positive().required(),
  type: Joi.string().valid("Order", "Return").required(),
});

exports.shippingAvailabilitySchema = Joi.object({
  userAddressId: Joi.number().positive().required(),
  products: orderProductSchema.required(),
  cod: Joi.string().valid(0, 1).optional(),
  warehouseId: Joi.number().positive().optional(),
});

// Company Details
exports.companyDetailsStoreOrUpdateSchema = Joi.object({
  name: Joi.string().required(),
  email: Joi.string().email().required(),
  address: Joi.string().required(),
  phone: Joi.string()
    .pattern(/^[0-9]{10}$/) // Ensures 10-digit phone number (India)
    .required()
    .messages({
      'string.pattern.base': 'Phone must be a 10-digit number',
      'any.required': 'Phone is required',
    }),

  pan: Joi.string()
    .pattern(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/) // PAN format (e.g., ABCDE1234F)
    .required()
    .messages({
      'string.pattern.base': 'PAN must be in the format ABCDE1234F',
      'any.required': 'PAN is required',
    }),

  gstin: Joi.string()
    .pattern(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[0-9A-Z]{1}[Z]{1}[0-9A-Z]{1}$/) // GSTIN format
    .required()
    .messages({
      'string.pattern.base': 'Invalid GSTIN format',
      'any.required': 'GSTIN is required',
    }),
  cityId: Joi.number().positive().required(),
  stateId: Joi.number().positive().required(),
  pin: Joi.string()
    .pattern(/^\d{6}$/)
    .required()
    .messages({
      'string.base': 'PIN must be a string.',
      'string.empty': 'Pin is required.',
      'string.pattern.base': 'PIN must be a 6 digits long.',
      'any.required': 'Pin is required.'
    }),
});

// Return Settings
exports.returnSettingsStoreOrUpdateSchema = Joi.object({
  return_window: Joi.number().positive().required(),
  max_days_for_refund: Joi.number().positive().required(),
  upload_image_required: Joi.boolean().required(),
  return_pickup_enabled: Joi.boolean().required(),
  allow_return_for_cod: Joi.boolean().required(),
  refund_to: Joi.array().items(
    Joi.string().valid("Wallet", "Original Source")
  ).required()
});

exports.returnRejectionSchema = Joi.object({
  id: Joi.number().positive().required(),
  rejectionReason: Joi.string().required()
});

exports.updatePasswordSchema = Joi.object({
  currentPassword: Joi.string().required(),
  newPassword: Joi.string()
    .min(8)
    .pattern(new RegExp('^(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{8,}$'))
    .required()
    .messages({
      'string.pattern.base': 'Password must be at least 8 characters long and include 1 uppercase letter, 1 number, and 1 special character'
    }),
});

exports.updateProfileSchema = Joi.object({
  name: Joi.string().optional(),
  email: Joi.string().email().optional(),
  role_id: Joi.number().positive().optional(),
});

exports.validate = (schema) => {

  return (req, res, next) => {

    // Validate the request body using the Joi schema
    const { error, value } = schema.validate(req.body, { abortEarly: false });
    if (error) return response(res, req, 400, false, error.details[0].message, {});

    return next();
  };
};

async function checkExistenceOnCreateOrUpdate(name, fieldName, modelName, id = 0, req) {
  try {
    const formattedFieldName = fieldName.replace(/_/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase());
    // Construct the dynamic where clause
    const whereClause = { [fieldName]: name };
    if (id !== 0) {
      whereClause.id = { [Op.ne]: id };  // Exclude the current record
    }
    const existingRecord = await modelName.findOne({
      where: whereClause
    });

    if (existingRecord) {
      commonValidaion.removeFiles(req?.files);
      throw new Error(`${formattedFieldName} already exists.`);
    }

    return false;
  } catch (error) {
    throw new Error(error.message);
  }
};

async function checkExistenceOnCreateOrUpdateCategory(name, fieldName, modelName, id = 0, req, parent_id = 0) {
  try {
    const formattedFieldName = fieldName.replace(/_/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase());
    const whereClause = {
      [fieldName]: name,
      parent_id: parent_id || null
    };

    if (id !== 0) {
      whereClause.id = { [Op.ne]: id };
    }

    const existingRecord = await modelName.findOne({ where: whereClause });

    if (existingRecord) {
      commonValidaion.removeFiles(req?.files);
      throw new Error(`${formattedFieldName} already exists under this parent.`);
    }
    if (parent_id !== 0) {
      const isCircular = await checkCircularParent(modelName, id, parent_id);
      if (isCircular) {
        commonValidaion.removeFiles(req?.files);
        throw new Error(`Setting this parent would create a circular reference.`);
      }
    }
  } catch (error) {
    throw new Error(error.message);
  }
};

async function checkCircularParent(modelName, childId, parentId) {
  let currentParentId = parentId;
  const visitedIds = new Set([childId]);

  while (currentParentId !== 0 && currentParentId !== null) {
    if (visitedIds.has(currentParentId)) {
      return true;
    }
    visitedIds.add(currentParentId);

    const parentRecord = await modelName.findOne({
      where: { id: currentParentId },
      attributes: ['parent_id']
    });

    if (!parentRecord) break;
    currentParentId = parentRecord.parent_id;
  }

  return false;
};

exports.brandValidation = async (req, res, next) => {
  try {
    let schema;

    schema = Joi.object({
      ...commonValidaion.NameValidation('name'),
      brand_image: Joi.number().allow(null).required().messages({
        'any.required': 'Image ID key is required.',
        'number.base': 'Image ID must be a number or null.',
      }),
    });

    if (schema) {
      const { error } = schema.validate(req.body);
      if (error) {
        commonValidaion.removeFiles(req?.files);
        return response(res, req, 400, false, error.details[0].message, {});
      }
    }
    await checkExistenceOnCreateOrUpdate(req.body.name, 'name', AttributeValueModel, req.params.id, req);
    next();
  } catch (error) {
    return response(res, req, 400, false, error.message, {});
  }
};
