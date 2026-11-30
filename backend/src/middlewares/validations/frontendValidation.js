const Joi = require("joi");
const { getUserInfo, response } = require("../../config/helpers");
const commonValidaion = require("./commonValidation");
const User = require("../../models/userModel");
const { Op } = require("sequelize");

exports.validateRegister = async (req, res, next) => {
  try {
    const schema = Joi.object({
      first_name: Joi.when('role', {
        is: 'b2c',
        then: Joi.string().required(),
        otherwise: Joi.string().optional()
      }),
      last_name: Joi.when('role', {
        is: 'b2c',
        then: Joi.string().required(),
        otherwise: Joi.string().optional()
      }),
      email: Joi.string().email().required(),
      mobile_number: Joi.string().required(),
      password: Joi.string().required(),
      confirmPassword: Joi.string().valid(Joi.ref('password')).required().messages({
        'any.only': 'Confirm password must match password'
      }),
      platformId: Joi.string().required(),
      state: Joi.when('role', {
        is: 'b2b',
        then: Joi.string().required(),
        otherwise: Joi.string().optional()
      }),
      companyName: Joi.when('role', {
        is: 'b2b',
        then: Joi.string().required(),
        otherwise: Joi.string().optional()
      }),
      businessDetails: Joi.string().optional(),
      pinCode: Joi.when('role', {
        is: 'b2b',
        then: Joi.string().required(),
        otherwise: Joi.string().optional()
      }),
      mobileOtp: Joi.string().required(),
      emailOtp: Joi.string().required(),
      source: Joi.string().valid('Mobile', 'Web', 'Admin').required(),
      role: Joi.string().valid('b2b', 'b2c').required()
    });

    const { error } = schema.validate(req.body);
    if (error) {
      return response(res, req, 400, false, error.details[0].message, {});
    }
    
    next();
  } catch (error) {
    return response(res, req, 400, false, error.message, {});
  }
};

exports.validateLogin = async (req, res, next) => {
  try {
    let schema;

    schema = Joi.object({
      ...commonValidaion.addressValidation('description',false),
      ...commonValidaion.emailRequired('email'),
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
      ...commonValidaion.NameValidation('name'),
      ...commonValidaion.addressValidation('description',false),
      ...commonValidaion.NumberValidation('parent_id',false),
      ...commonValidaion.fileValidation('image',false,req?.files),
      ...commonValidaion.fileValidation('icon',false,req?.files),
      ...commonValidaion.addressValidation('meta_title'),
      ...commonValidaion.addressValidation('meta_description'),
      ...commonValidaion.fileValidation('meta_image',false,req?.files),
      ...commonValidaion.addressValidation('status',false)
    });

    if (schema) {
      const { error } = schema.validate(req.body);
      if (error) {
        commonValidaion.removeFiles(req?.files);
        return response(res, req, 400, false, error.details[0].message, {});
      }
    }
    await checkExistenceOnCreateOrUpdate(req.body.name, 'name', Category, req.params.id,req);
    next();
  } catch (error) {
    return response(res, req, 400, false, error.message, {});
  }
};

exports.addressValidation = async (req, res, next) => {
  try {
    let schema;

    schema = Joi.object({
      ...commonValidaion.NameValidation('first_name'),
      ...commonValidaion.NameValidation('last_name',false),
      ...commonValidaion.addressValidation('country'),
      ...commonValidaion.pincodeValidation('pincode'),
      ...commonValidaion.addressValidation('address'),
      ...commonValidaion.addressValidation('aportment',false),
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

exports.profileValidation = async (req, res, next) => {
  try {
    let schema;

    schema = Joi.object({
      ...commonValidaion.NameValidation('first_name'),
      ...commonValidaion.NameValidation('last_name',false),
       ...commonValidaion.fileValidation('file',false,req?.files),
     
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

exports.validateSuggestion = async (req, res, next) => {
  try {
    let schema;

    schema = Joi.object({
      ...commonValidaion.NameValidation('name'),
      ...commonValidaion.addressValidation('suggestion'),
      
     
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

exports.orderCalculationSchema = Joi.object({
  shippingAddressId: Joi.number().positive().optional(),
  additionalDiscount: Joi.number().positive().optional(),
  isShippingApplicable: Joi.number().valid(0, 1).optional(),
  walletDeduction: Joi.number().positive().optional(),
  payment_mode: Joi.string().valid("COD").optional(),
  payment_status: Joi.string().valid("Paid").optional(),
  productId: Joi.number().positive().optional(),
  variantId: Joi.number().positive().optional(),
  singleProduct: Joi.boolean().optional(),
  couponCode: Joi.string().optional(),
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
}))

// Require at least one element for other ID arrays
const nonEmptyIdArray = JoiExtended.arrayOrStringifiedArray()
  .items(Joi.number().integer().positive())
  .min(1);

exports.customerReviewStoreSchema = Joi.object({
  review: Joi.string().required(),
  description: Joi.string().optional(),
  rating: Joi.number().min(1).max(5).required(),
  productId: Joi.number().positive().required(),
  orderId: Joi.number().positive().required(),
  file: Joi.any().optional(),
});

exports.shippingAvailabilitySchema = Joi.object({
  pin: Joi.string().optional(),
  userAddressId: Joi.number().positive().optional(),
  userId: Joi.number().positive().optional(),
  cod: Joi.string().valid(0, 1).optional(),
  warehouseId: Joi.number().positive().optional(),
  productId: Joi.number().positive().optional(),
  variantId: Joi.number().positive().optional(),
  singleProduct: Joi.boolean().optional(),
});

exports.phoneOrEmailUpdateSchema = Joi.object({
  otp: Joi.string().required(),
  updationType: Joi.string().valid("email", "phone").required(),
  email: Joi.when('updationType', {
    is: 'email',
    then: Joi.string().required(),
    otherwise: Joi.string().optional()
  }),
  phone: Joi.when('updationType', {
    is: 'phone',
    then: Joi.string().required(),
    otherwise: Joi.string().optional()
  }),
  
});

async function checkExistenceOnCreateOrUpdate(name, fieldName, modelName, id = 0,req) {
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
