import React, { useState, useRef, useEffect } from "react";
import { HexColorPicker, HexColorInput } from "react-colorful";
import { ToastContainer, toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import "react-toastify/dist/ReactToastify.css";
import { useFormik } from "formik";
import { createColorApi, updateColorApi } from "../constant/url";
import { useSetterRow } from "../hooks/setterRow";

export default function ColorPickerButton({ editRows,fetchData }) {
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const pickerRef = useRef(null);
  const inputRef = useRef(null);
  const { callSetterRow } = useSetterRow();
  const navigate = useNavigate();

  // Formik initialization
  const formik = useFormik({
    initialValues: {
      name: editRows?.Name || "",
      color_code: editRows?.Value || "#ff0000",
      id: editRows?.id || null,
    },
    enableReinitialize: true,
    onSubmit: async (values, { resetForm, setSubmitting }) => {
      const isEdit = !!values.id;
      const url = isEdit ? `${updateColorApi}/${values.id}` : createColorApi;
      const bodyData = { ...values };
      console.log(isEdit,"*********************");
       delete bodyData.id;

      try {
        const response = await callSetterRow({
          url,
          bodyData,
        });
        
        if (response.status || (isEdit && response.ok)) {
          toast.success(`Color ${isEdit ? "updated" : "saved"} successfully!`);
          if (!isEdit) resetForm();
          fetchData()
        } 
      } catch (error) {
        toast.error(error.message);
      } finally {
        setSubmitting(false);
      }
    },
  });

  // Handle click outside to close picker
  useEffect(() => {
    function handleClickOutside(event) {
      if (pickerRef.current && !pickerRef.current.contains(event.target)) {
        setIsPickerOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Toggle color picker visibility
  const togglePicker = () => {
    setIsPickerOpen(!isPickerOpen);
  };

  return (
    <div className="relative w-full max-w-full">
      <form onSubmit={formik.handleSubmit}>
        <div className="w-full mb-4">
          <input
            className="appearance-none block w-full text-gray-700 border border-[#CFCFD0] rounded py-3 px-3 leading-tight focus:outline-none focus:bg-white"
            type="text"
            placeholder="Color Name"
            name="name"
            value={formik.values.name}
            onChange={formik.handleChange}
            required
          />
        </div>
        
        <div className="relative">
          <HexColorInput
            ref={inputRef}
            className="appearance-none block w-full text-gray-700 border border-[#CFCFD0] rounded py-3 px-3 leading-tight focus:outline-none focus:bg-white pl-10"
            placeholder="#RRGGBB"
            name="color_code"
            color={formik.values.color_code}
            onChange={(color) => formik.setFieldValue("color_code", color)}
            onBlur={formik.handleBlur}
            onFocus={() => setIsPickerOpen(true)}
          />
          <div
            className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 rounded border border-gray-300"
            style={{ backgroundColor: formik.values.color_code }}
            onClick={togglePicker}
          />
        </div>

        {isPickerOpen && (
          <div
            ref={pickerRef}
            className="absolute z-10 mt-1 bg-white p-3 shadow-lg rounded-lg"
          >
            <HexColorPicker
              color={formik.values.color_code}
              onChange={(color) => formik.setFieldValue("color_code", color)}
            />
          </div>
        )}
        
        <div className="w-full relative flex justify-end mb-2 mt-4 max-w-lg">
          <button
            type="submit"
            disabled={formik.isSubmitting}
            className="bg-blue-500 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded disabled:opacity-50"
          >
            {formik.isSubmitting
              ? "Processing..."
              : formik.values.id
              ? "Update"
              : "Save"}
          </button>
        </div>
      </form>
      <ToastContainer />
    </div>
  );
}