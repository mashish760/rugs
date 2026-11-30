import { BrowserRouter, Routes, Route } from "react-router-dom";
import AuthenticatedRoutes from "./AuthenticatedRoutes";
import Login from "../../pages/Login";
const AllRoutes = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/*" element={<AuthenticatedRoutes />} />
      </Routes>
    </BrowserRouter>
  );
};

export default AllRoutes;
