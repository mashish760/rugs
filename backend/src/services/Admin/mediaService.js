const Media = require("../../models/mediaModel");
const { Op } = require("sequelize");
const path = require('path');
const {getImageUrl}=require('../../config/helpers')
const fs = require('fs');

exports.list = async (reqBody) => {
    try {
        const { search, page = 1, limit = 20 } = reqBody;
        const offset = (page - 1) * limit;
        const whereCondition = search
            ? {
                  name: {
                      [Op.like]: `%${search}%`,
                  },
              }
            : {};
        const { rows: medias, count } = await Media.findAndCountAll({
            where: whereCondition,
            limit: parseInt(limit),
            offset: parseInt(offset),
            order: [["created_at", "DESC"]],
        });
        const formattedmedias = medias.map((media) => ({
                id:media?.id,
                name:media?.name,
                file:getImageUrl(media?.file)
            })
        );
        return {
            status: true,
            statusCode: 200,
            message: "Data retrieved successfully.",
            data: {
                media: formattedmedias,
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



exports.store = async (reqBody) => {
    try {
        const files = reqBody.files || [];

        // Log files for debugging
        // console.log("Received files in service:", files);

        // If no files are received
        if (!files.length) {
            return {
                status: false,
                statusCode: 400,
                message: "No files to upload.",
                data: {}
            };
        }

        // Prepare data for bulkCreate
        const mediaData = files.map(filePath => ({
            name: reqBody.name ?? null,
            file: path.normalize(filePath).replace(/\\/g, '/')
        }));

        // Save to DB
        const media = await Media.bulkCreate(mediaData, { validate: true });

        return {
            status: true,
            statusCode: 200,
            message: "Media Created Successfully.",
            data: media
        };

    } catch (error) {
        console.error("Error saving media:", error);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong during Media creation.",
            data: {}
        };
    }
};


exports.softDeleteMultiple = async (mediaIds) => {
    try {
       
        const mediaItems = await Media.findAll({
            where: {
                id: mediaIds
            }
        });

       
        if (mediaItems.length === 0) {
            return {
                status: false,
                statusCode: 404,
                message: "No media found with the provided IDs.",
                data: {}
            };
        }
        await Media.destroy({ where: { id: mediaIds } });
        return {
            status: true,
            statusCode: 200,
            message: "Selected media items soft deleted successfully.",
            data: {}
        };
    } catch (error) {
        console.error("Error during multiple soft delete:", error);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong during media deletion.",
            data: {}
        };
    }
};

exports.validateMediaIds = async (imageIds) => {
    try {
        const mediaImages = await Media.findAll({
            where: { id: imageIds },
            attributes: ["id"]
        });
        
        const foundIds = mediaImages.map(image => image.id);
        const missingIds = imageIds.filter(id => !foundIds.includes(Number(id)));

        return missingIds;
    } catch (err) {
        throw err;
    }
};
