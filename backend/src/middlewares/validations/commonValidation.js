const Joi = require("joi");
const fs = require("fs");
const path = require("path");
exports.emailRequired = (email) => {
  const formattedFieldName = formatFieldName(email);

  return {
    [email]: Joi.alternatives()
      .try(Joi.string().email())
      .required()
      .empty("")
      .messages({
        "any.required": `${formattedFieldName} is required`,
        "string.empty": `${formattedFieldName} cannot be empty`,
        "string.email": `${formattedFieldName} must be a valid email`,
        "alternatives.types": `${formattedFieldName} must be a string or a number`,
      }),
  };
};

exports.emailNotRequired = (email) => {
  const formattedFieldName = formatFieldName(email);

  return {
    [email]: Joi.alternatives()
      .try(Joi.string().email())
      .empty("")
      .messages({
        "any.required": `${formattedFieldName} is required`,
        "string.empty": `${formattedFieldName} cannot be empty`,
        "alternatives.types": `${formattedFieldName} must be a string or a number`,
      }),
  };
};

exports.passwordRequired = (password) => {
  const formattedFieldName = formatFieldName(password);

  return {
    [password]: Joi.string()
      .min(8) // Ensure password is at least 8 characters long
      .required()
      .empty("")
      .messages({
        "any.required": `${formattedFieldName} is required`, // When the password is missing
        "string.empty": `${formattedFieldName} cannot be empty`, // When password is an empty string
        "string.min": `${formattedFieldName} must be at least 8 characters`, // When password is less than 8 characters
      }),
  };
};

exports.NameValidation = (fieldName, required = true) => {
  const formattedFieldName = formatFieldName(fieldName);
  if (required) {
    return {
      [fieldName]: Joi.string()
        .required()

        .max(50)
        .empty("")
        //.regex(/^[a-zA-Z0-9 ]*$/) // Allow alphanumeric characters and spacess alphanumeric characters (no special characters)
        .messages({
          "string.empty": `${formattedFieldName} cannot be empty`,
          // When the address is shorter than 5 characters
          "any.required": `${formattedFieldName} is required`, // When the field is missing
          "string.max": `${formattedFieldName} must be less than or equal to 50 characters`, // When the field exceeds 50 characters
          "string.pattern.base": `${formattedFieldName} cannot contain special characters`, // When the field contains special characters
        }),
    };
  } else {
    return {
      [fieldName]: Joi.string()
        .empty("")
        .max(50)
        .regex(/^[a-zA-Z0-9 ]*$/)
        .messages({
          "string.empty": `${formattedFieldName} cannot be empty`,
          "any.required": `${formattedFieldName} is required`, // When the field is missing
          "string.max": `${formattedFieldName} must be less than or equal to 50 characters`, // When the field exceeds 50 characters
          "string.pattern.base": `${formattedFieldName} cannot contain special characters`, // When the field contains special characters
        }),
    };
  }
};

exports.CategoryNameValidation = (fieldName, required = true) => {
  const formattedFieldName = formatFieldName(fieldName);
  const baseSchema = Joi.string()
    .empty("")
    .trim()
    .max(50)
    .pattern(
      /^(?!.*<\s*script.*?>)[\w\s\/\-_"'.,!?@#$%^&*()\[\]{};:~+=|<> ]*$/i
    )
    .messages({
      "string.empty": `${formattedFieldName} cannot be empty`,
      "any.required": `${formattedFieldName} is required`,
      "string.max": `${formattedFieldName} must be less than or equal to 50 characters`,
      "string.pattern.base": `${formattedFieldName} contains invalid characters or HTML tags`,
    });

  return {
    [fieldName]: required ? baseSchema.required() : baseSchema,
  };
};

exports.addressValidation = (fieldName, required = true) => {
  const formattedFieldName = formatFieldName(fieldName);

  // Base validation for the address
  const baseValidation = Joi.string()
    //.max(20000) // Maximum length of 200 characters
    .empty("") // Disallow empty string
    .messages({
      "string.empty": `${formattedFieldName} cannot be empty`, // When the field is empty
      //'string.max': `${formattedFieldName} must be less than or equal to 200 characters`, // When the address exceeds 200 characters
      "string.pattern.base": `${formattedFieldName} contains invalid characters`, // When the address contains invalid characters
    });

  // If the address is required, add .required() validation
  if (required) {
    return {
      [fieldName]: baseValidation.required().messages({
        "any.required": `${formattedFieldName} is required`, // When the address is missing
      }),
    };
  } else {
    return {
      [fieldName]: baseValidation, // If not required, just apply the base validation
    };
  }
};

exports.arrayValidation = (fieldName, required = true) => {
  const formattedFieldName = formatFieldName(fieldName);

  // Base validation for the array
  const baseValidation = Joi.array()
    .max(200) // Maximum length of 200 items in the array
    .min(1) // Ensure the array is not empty (if required)
    .messages({
      "array.base": `${formattedFieldName} should be an array`, // If the field is not an array
      "array.max": `${formattedFieldName} cannot contain more than 200 items`, // If the array exceeds the limit
      "array.min": `${formattedFieldName} cannot be empty`, // If the array is empty when it shouldn't be
    });

  // If the field is required, add .required() validation
  if (required) {
    return {
      [fieldName]: baseValidation.required().messages({
        "any.required": `${formattedFieldName} is required`, // When the field is missing
      }),
    };
  } else {
    return {
      [fieldName]: baseValidation, // If not required, just apply the base validation
    };
  }
};

exports.NumberValidation = (fieldName, required = true) => {
  const formattedFieldName = formatFieldName(fieldName);
  const baseValidation = Joi.number()
    .min(1)

    .integer()
    .empty("")
    .messages({
      "number.base": `${formattedFieldName} must be a number`,
      "number.min": `${formattedFieldName} must be greater than or equal to 1`,
      "number.max": `${formattedFieldName} must be less than or equal to 1000`,
      "number.integer": `${formattedFieldName} must be an integer`,
    });

  // If the address is required, add .required() validation
  if (required) {
    return {
      [fieldName]: baseValidation.required().messages({
        "any.required": `${formattedFieldName} is required`, // When the address is missing
      }),
    };
  } else {
    return {
      [fieldName]: baseValidation, // If not required, just apply the base validation
    };
  }
};

exports.TrueFalseValidation = (fieldName, required = true) => {
  const formattedFieldName = formatFieldName(fieldName);

  const numberValidation = Joi.number()
    .min(1)
    .max(1000)
    .integer()
    .empty("")
    .messages({
      "number.base": `${formattedFieldName} must be a number`,
      "number.min": `${formattedFieldName} must be greater than or equal to 1`,
      "number.max": `${formattedFieldName} must be less than or equal to 1000`,
      "number.integer": `${formattedFieldName} must be an integer`,
    });

  const baseValidation = Joi.alternatives().try(
    numberValidation,
    Joi.boolean().messages({
      "boolean.base": `${formattedFieldName} must be true or false`,
    })
  );

  if (required) {
    return {
      [fieldName]: baseValidation.required().messages({
        "any.required": `${formattedFieldName} is required`,
      }),
    };
  } else {
    return {
      [fieldName]: baseValidation,
    };
  }
};

exports.fileValidation = (
  fieldName,
  required = true,
  files = {},
  filetype = "image",
  size = 25
) => {
  const formattedFieldName = formatFieldName(fieldName);
  const baseValidation = Joi.number()
    .min(1)
    .integer()
    .empty("")
    .messages({
      "number.base": `${formattedFieldName} must be a number`,
      "number.min": `${formattedFieldName} must be greater than or equal to 1`,
      "number.max": `${formattedFieldName} must be less than or equal to 1000`,
      "number.integer": `${formattedFieldName} must be an integer`,
    });

  const fileValidationErrors = [];
  const MAX_SIZE = size * 1024 * 1024;

  // Always allow both images and videos
  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/gif",
    "image/webp",
    "video/mp4",
    "video/webm",
    "video/avi",
    "video/mpeg",
    "video/quicktime",
    "video/x-matroska",
  ];

  if (files && files[fieldName] !== undefined) {
    files[fieldName].forEach((value) => {
      const uploadedFile = value;

      const isValidType = allowedTypes.includes(uploadedFile.mimetype);
      if (!isValidType) {
        fileValidationErrors.push(
          `${fieldName}: Invalid file type. Only images and videos are allowed.`
        );
      }
      if (uploadedFile.size > MAX_SIZE) {
        fileValidationErrors.push(
          `${fieldName}: File size exceeds the ${size}MB limit.`
        );
      }
    });
  }

  if (fileValidationErrors.length > 0) {
    files[fieldName].forEach((value) => {
      const uploadedFile = value.path;
      console.log(uploadedFile);
      // Agar file invalid hai aur chaho to delete bhi kar sakte ho
      // if (fs.existsSync(uploadedFile)) {
      //     fs.unlinkSync(uploadedFile);
      // }
    });

    return {
      [fieldName]: baseValidation.required().messages({
        "any.required": `${fileValidationErrors.join(" ")}`, // Show all errors together
      }),
    };
  }

  if (required) {
    return {
      [fieldName]: baseValidation.required().messages({
        "any.required": `${formattedFieldName} is required`,
      }),
    };
  } else {
    return {
      [fieldName]: baseValidation,
    };
  }
};

const formatFieldName = (fieldName) => {
  return fieldName
    .replace(/_/g, " ") // Replace underscores with spaces
    .replace(/\b\w/g, (c) => c.toUpperCase()); // Capitalize the first letter of each word
};

exports.mobileValidation = (fieldName, required = true) => {
  const formattedFieldName = formatFieldName(fieldName);

  const baseValidation = Joi.string()
    .pattern(/^\d{10}$/)
    .messages({
      "string.empty": `${formattedFieldName} cannot be empty`,
      "string.pattern.base": `${formattedFieldName} must be a valid mobile number (10 digits required)`,
    });

  if (required) {
    return {
      [fieldName]: baseValidation
        .required()
        .empty("")
        .messages({
          "any.required": `${formattedFieldName} is required`,
        }),
    };
  } else {
    return {
      [fieldName]: baseValidation,
    };
  }
};

exports.pincodeValidation = (fieldName, required = true) => {
  const formattedFieldName = formatFieldName(fieldName);
  const baseValidation = Joi.string()
    .pattern(/^[0-9]{6}$/)
    .empty("")
    .messages({
      "string.empty": `${formattedFieldName} cannot be empty`,
      "string.pattern.base": `${formattedFieldName} must be a valid 6-digit pincode (only numbers allowed)`,
    });
  if (required) {
    return {
      [fieldName]: baseValidation.required().messages({
        "any.required": `${formattedFieldName} is required`,
      }),
    };
  } else {
    return {
      [fieldName]: baseValidation,
    };
  }
};

exports.removeFiles = (files) => {
  if (files) {
    Object.keys(files).forEach((fieldName) => {
      files[fieldName].forEach((value) => {
        const uploadedFile = value.path;
        const oldLogoPath = path.join(__dirname, "../../../", uploadedFile);
        console.log(uploadedFile);
        if (fs.existsSync(oldLogoPath)) {
          fs.unlinkSync(oldLogoPath);
        }
      });
    });
  }
};
