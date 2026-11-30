
const multer = require("multer");
const path = require("path");
const sharp = require("sharp");
const AWS = require("aws-sdk");
const fs = require("fs/promises");
const crypto = require("crypto");

const s3 = new AWS.S3({
  accessKeyId: process.env.AWS_ACCESS_KEY1,
  secretAccessKey: process.env.AWS_SECRET_KEY,
  region: process.env.AWS_REGION,
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 50 * 1024 * 1024,
  },
});

// Image compression configuration
const IMAGE_CONFIG = {
  product: {
    width: 1200,
    height: 1200,
    quality: 75,
  },
  banner: {
    width: 1920,
    height: 1080,
    quality: 80,
  },
  thumbnail: {
    width: 400,
    height: 400,
    quality: 65,
  },
  default: {
    width: 1200,
    height: 1200,
    quality: 75,
  },
};

// Compress and convert image to WebP
const compressImage = async (buffer, fileType) => {
  const config = IMAGE_CONFIG[fileType] || IMAGE_CONFIG.default;

  return sharp(buffer)
    .rotate()
    .resize({
      width: config.width,
      height: config.height,
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({
      quality: config.quality,
      effort: 5,
      smartSubsample: true,
    })
    .toBuffer();
};

const uploadFiles = (
  fileType,
  fieldName = "file",
  maxCount = 10,
  isMultiple = false,
  isRequired = false,
  requiredCount = 0
) => {
  return async (req, res, next) => {
    const multerUpload = isMultiple
      ? upload.array(fieldName, maxCount)
      : upload.single(fieldName);

    multerUpload(req, res, async (err) => {
      if (err) {
        return res.status(400).json({
          error: err.message,
        });
      }

      const files = isMultiple
        ? req.files || []
        : req.file
          ? [req.file]
          : [];

      const minimumRequired = Math.max(requiredCount, 1);

      if (isRequired && files.length < minimumRequired) {
        return res.status(400).json({
          error: `${minimumRequired} files required!`,
        });
      }

      try {
        const uploadedFiles = await Promise.all(
          files.map(async (file) => {
            const folderName = `uploads/${fileType}`;

            const timestamp = Date.now();
            const uniqueId = crypto.randomUUID();

            const originalName = path
              .parse(file.originalname)
              .name.replace(/[^a-zA-Z0-9_-]/g, "_");

            let filename;
            let fileBuffer;
            let contentType;

            // IMAGE COMPRESSION
            if (file.mimetype.startsWith("image/")) {
              filename = `${timestamp}_${uniqueId}_${originalName}.webp`;

              fileBuffer = await compressImage(
                file.buffer,
                fileType
              );

              contentType = "image/webp";

              console.log("Image Compression:", {
                originalSize: `${(file.size / 1024).toFixed(2)} KB`,
                compressedSize: `${(fileBuffer.length / 1024).toFixed(2)} KB`,
                saved: `${(
                  (1 - fileBuffer.length / file.size) * 100
                ).toFixed(2)}%`,
              });
            }

            // VIDEO UPLOAD
            else if (file.mimetype.startsWith("video/")) {
              const ext = path
                .extname(file.originalname)
                .toLowerCase();

              filename = `${timestamp}_${uniqueId}_${originalName}${ext}`;

              fileBuffer = file.buffer;
              contentType = file.mimetype;
            } else {
              throw new Error("Unsupported file type");
            }

            const storageKey = `${folderName}/${filename}`;

            // AWS S3 UPLOAD
            const hasAwsCredentials =
              process.env.AWS_ACCESS_KEY1 &&
              process.env.AWS_SECRET_KEY &&
              process.env.AWS_REGION &&
              process.env.AWS_USER;

            if (hasAwsCredentials) {
              try {
                const params = {
                  Bucket: process.env.AWS_USER,
                  Key: storageKey,
                  Body: fileBuffer,
                  ContentType: contentType,
                };

                const response = await s3.upload(params).promise();

                file.path = response.Location;
                file.filename = filename;
                file.storage = "s3";
                file.size = fileBuffer.length;

                return response.Location;
              } catch (s3Error) {
                console.error(
                  "S3 Upload Failed. Falling back to local storage:",
                  s3Error.message
                );
              }
            }

            // LOCAL STORAGE FALLBACK
            const uploadDir = path.join(
              process.cwd(),
              folderName
            );

            await fs.mkdir(uploadDir, {
              recursive: true,
            });

            const localFilePath = path.join(
              uploadDir,
              filename
            );

            await fs.writeFile(localFilePath, fileBuffer);

            const localUrl = storageKey.replace(/\\/g, "/");

            file.path = localUrl;
            file.filename = filename;
            file.storage = "local";
            file.size = fileBuffer.length;

            return localUrl;
          })
        );

        req.uploadedFiles = uploadedFiles;

        next();
      } catch (error) {
        console.error("Upload Error:", error);

        return res.status(500).json({
          error: "Failed to upload files",
          message: error.message,
        });
      }
    });
  };
};

module.exports = { uploadFiles };
