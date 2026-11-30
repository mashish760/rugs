import ProtectedRoute from "../components/ProtectedRoute";

export const createProtectedRoute = (Component, permissions) => (props) => (
  <ProtectedRoute allowedPermissions={permissions}>
    <Component {...props} />
  </ProtectedRoute>
);