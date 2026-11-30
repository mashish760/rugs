const { fn, col, Op } = require("sequelize");
const HsnCode = require("../../models/HsnCodeModel");
const Role = require("../../models/roleModel");
const { sequelize } = require("../../models");
const rolesAndPermissionsService = require("../../services/Admin/rolesAndPermissionsService.js");
const RolePermission = require("../../models/rolePermissionModel.js");
const { response } = require("../../config/helpers.js");

// Role
exports.store = async ( req, res, next ) => {
    try {
        // console.log("req.body:", req.body)
        const roleName = req.body.name;

        const permissionIds = Array.isArray(req.body.permissionIds)
            ? req.body.permissionIds
            : (() => { 
                try { return JSON.parse(req.body.permissionIds); }
                catch { return []; }
            })()

        const result = await rolesAndPermissionsService.store({ roleName, permissionIds });
        return response(
            res,
            req,
            result?.statusCode,
            result?.status,
            result?.message,
            result?.data
        );
    } catch (err) {
        console.log(err);
        next(err);
    }
};

exports.update = async ( req, res, next ) => {
    try {
        const id = req.params.id;
        const name = req.body.name;
        const permissionIds = Array.isArray(req.body.permissionIds)
            ? req.body.permissionIds
            : (() => {
                try { return JSON.parse(req.body.permissionIds); }
                catch { return []; }
            })();

        const result = await rolesAndPermissionsService.update({ id, name, permissionIds });
        return response(
            res,
            req,
            result?.statusCode,
            result?.status,
            result?.message,
            result?.data
        );
    } catch (err) {
        console.log(err);
        next(err);
    }
};

exports.roleList = async ( req, res, next ) => {
    try {
        const result = await rolesAndPermissionsService.roleList();
        return response(
            res,
            req,
            result?.statusCode,
            result?.status,
            result?.message,
            result?.data
        );
    } catch (err) {
        console.log(err);
        next(err);
    }
};

exports.permissionList = async ( req, res, next ) => {
    try {
        const result = await rolesAndPermissionsService.permissionList();
        return response(
            res,
            req,
            result?.statusCode,
            result?.status,
            result?.message,
            result?.data
        );
    } catch (err) {
        console.log(err);
        next(err);
    }
};

exports.delete = async ( req, res, next ) => {
    try {
        const id = req.body.id;
        const result = await rolesAndPermissionsService.delete({ id });
        return response(
            res,
            req,
            result?.statusCode,
            result?.status,
            result?.message,
            result?.data
        );
    } catch (err) {
        console.log(err);
        next(err);
    }
};
