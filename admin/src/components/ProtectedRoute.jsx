import React from "react";
import { Navigate } from "react-router-dom";

const ProtectedRoute = ({ allowedPermissions = [], children }) => {
    const getStoredPermissions = () => {
        try {
            const accountData = localStorage.getItem("account");
            return accountData ? JSON.parse(accountData).permissions || [] : [];
        } catch (error) {
            console.error("Error parsing account data:", error);
            return [];
        }
    };
    const userPermissions = getStoredPermissions();
    const allowedArray = Array.isArray(allowedPermissions)
        ? allowedPermissions
        : [allowedPermissions];
    const userRoles = userPermissions.flatMap(permission => {
        return permission.name
    });
    const hasPermission = userRoles.some(role => allowedArray.includes(role));
    if (!hasPermission) {
        return <Navigate to="/permission-denied" replace />;
    }
    return children;
};

export default ProtectedRoute;
