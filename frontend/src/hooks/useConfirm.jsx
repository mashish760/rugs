"use client";
import { createContext, useContext, useState, useCallback } from "react";
import ConfirmDialog from "../components/common/ConfirmDialog";

const ConfirmContext = createContext();

export const ConfirmProvider = ({ children }) => {
  const [state, setState] = useState({
    isOpen: false,
    message: "Are you sure you want to proceed?",
    options: {},
    resolve: null,
  });

  const confirm = useCallback((message, options = {}) => {
    return new Promise((resolve) => {
      setState({
        isOpen: true,
        message:
          typeof message === "string"
            ? message
            : "Are you sure you want to proceed?",
        options,
        resolve,
      });
    });
  }, []);

  const handleClose = () => {
    setState((prev) => ({ ...prev, isOpen: false }));
  };

  const handleResult = (result) => {
    if (state.resolve) state.resolve(result);
    handleClose();
  };

  return (
    <ConfirmContext.Provider value={{ confirm }}>
      {children}
      <ConfirmDialog
        isOpen={state.isOpen}
        message={state.message}
        onConfirm={() => handleResult(true)}
        onCancel={() => handleResult(false)}
        onClose={handleClose}
        confirmText={state.options.confirmText}
        cancelText={state.options.cancelText}
        confirmColor={state.options.confirmColor}
        cancelColor={state.options.cancelColor}
      />
    </ConfirmContext.Provider>
  );
};

export const useConfirm = () => useContext(ConfirmContext);
