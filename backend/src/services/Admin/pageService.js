const { Op } = require("sequelize");
const Page = require("../../models/pageModel");

exports.store = async (data) => {
    try {
        const pageData = {
            ...data,
            is_visible: data.isVisible,
            search_engine_page_title: data.searchEnginePageTitle || null,
            search_engine_meta_description: data.searchEngineMetaDescription || null,
            search_engine_url_handle: data.searchEngineUrlHandle || null
        };

        console.log()

        const existingPage = await Page.findOne({
            where: {
                [Op.or]: [
                    { title: pageData.title },
                    { slug: pageData.slug }
                ]
            },
            attributes: ["title", "slug"]
        });

        if (existingPage && existingPage.title == pageData.title) {
            return {
                status: true,
                statusCode: 400,
                message: "Page Title already exists!",
                data: {}
            };
        }

        if (existingPage && existingPage.slug == pageData.slug) {
            return {
                status: true,
                statusCode: 400,
                message: "Page Slug already exists!",
                data: {}
            };
        }

        const page = await Page.create(pageData);

        return {
            status: true,
            statusCode: 200,
            message: "New page created successfully.",
            data: {}
        };
    } catch (err) {
        console.log(err);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong during page creation.",
            data: {}
        };
    }
};

// exports.update = async (data) => {
//     try {
//         const id = data.id;
//         delete data.id;

//         const pageData = {
//             ...data,
//             is_visible: data.isVisible,
//             search_engine_page_title: data.searchEnginePageTitle || null,
//             search_engine_meta_description: data.searchEngineMetaDescription || null,
//             search_engine_url_handle: data.searchEngineUrlHandle || null
//         };

//         const page = await Page.findByPk(id);
//         if (!page) {
//             return {
//                 status: true,
//                 statusCode: 400,
//                 message: "Page not found!.",
//                 data: {}
//             };
//         }

//         await page.update(pageData);

//         return {
//             status: true,
//             statusCode: 200,
//             message: "Page updated successfully.",
//             data: {}
//         };
//     } catch (err) {
//         console.log(err);
//         return {
//             status: false,
//             statusCode: 500,
//             message: "Something went wrong during page updation.",
//             data: {}
//         };
//     }
// };

exports.update = async (data) => {
    try {
        const id = data.id;
        delete data.id;

        const pageData = {
            ...data,
            is_visible: data.isVisible,
            search_engine_page_title: data.searchEnginePageTitle || null,
            search_engine_meta_description: data.searchEngineMetaDescription || null,
            search_engine_url_handle: data.searchEngineUrlHandle || null
        };

        const page = await Page.findByPk(id);
        if (!page) {
            return {
                status: true,
                statusCode: 400,
                message: "Page not found!",
                data: {}
            };
        }

        // Check if title or slug already exists in other pages
        const existingPage = await Page.findOne({
            where: {
                [Op.and]: [
                    {
                        [Op.or]: [
                            { title: pageData.title },
                            { slug: pageData.slug }
                        ]
                    },
                    {
                        id: { [Op.ne]: id } // Exclude current page from check
                    }
                ]
            }
        });

        if (existingPage) {
            let conflictField = '';
            if (existingPage.title === pageData.title) conflictField = 'title';
            if (existingPage.slug === pageData.slug) conflictField = 'slug';

            return {
                status: false,
                statusCode: 400,
                message: `Page with this ${conflictField} already exists`,
                data: {}
            };
        }

        await page.update(pageData);

        return {
            status: true,
            statusCode: 200,
            message: "Page updated successfully",
            data: {}
        };
    } catch (err) {
        console.log(err);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong during page update",
            data: {}
        };
    }
};

exports.list = async ({ page = 1, pageSize = 10, search, id }) => {
    try {
        let whereClause = {};
        if (id) whereClause.id = id;
        if (search) {
            whereClause[Op.or] = [
                { title: { [Op.like]: `%${search}%` } },
                { slug: { [Op.like]: `%${search}%` } },
            ];
        }
        const { rows: pages, count } = await Page.findAndCountAll({
            where: whereClause,
            order: [["created_at", "DESC"]],
            limit: parseInt(pageSize),
            offset: (parseInt(page) - 1) * parseInt(pageSize),
        });
        const plainPages = pages.map(page => page.get({ plain: true }));

        return {
            status: true,
            statusCode: 200,
            message: "Page fetched successfully.",
            data: {
                pages: plainPages,
                count,
                totalPages: Math.ceil(count / pageSize),
                currentPage: parseInt(page),
                pageSize: parseInt(pageSize)
            }
        };
    } catch (err) {
        console.error("Error fetching pages:", err);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong while fetching data!",
            data: {}
        };
    }
};

exports.delete = async (pageId) => {
    try {
        const deletedCount = await Page.destroy({ where: { id: pageId } });
        if (deletedCount === 0) {
            return {
                status: false,
                statusCode: 404,
                message: "Page not found or already deleted.",
                data: {}
            };
        }

        return {
            status: true,
            statusCode: 200,
            message: "Page deleted successfully.",
            data: {}
        };
    } catch (err) {
        console.log(err);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong during page deletion.",
            data: {}
        };
    }
};