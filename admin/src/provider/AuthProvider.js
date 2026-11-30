import React, { createContext, useState, useContext, useEffect } from "react";
const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem("token") || null);
  useEffect(() => {
    if (token) {
      localStorage.setItem("token", token);
      localStorage.setItem("isAuthenticated", token?true:false);
      
      document.documentElement.setAttribute("data-token", token);
    } else {
      setToken(null);
    }
  }, [token]);

  const saveToken = (val) => {
    setToken(val);
  };

  return (
    <AuthContext.Provider value={{ token, saveToken }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};
