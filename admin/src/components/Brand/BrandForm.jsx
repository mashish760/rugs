import React, { useState, useRef, useEffect } from "react";
import { ToastContainer, toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import "react-toastify/dist/ReactToastify.css";
import { useFormik } from "formik";
import { createBrandApi, updateBrandApi } from "../../constant/url";
import { useSetterRow } from "../../hooks/setterRow";
import FileUpload from "../../sharedComponents/FileUpload";

export default function BrandForm({ editRows, fetchData }) {
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const pickerRef = useRef(null);
  const inputRef = useRef(null);
  const { callSetterRow } = useSetterRow();
  const navigate = useNavigate();
  const formik = useFormik({
    initialValues: {
      name: editRows?.Name || "",
      brand_image: editRows?.Value || "", // keep image field
      id: editRows?.id || null,
    },
    enableReinitialize: true,
    onSubmit: async (values, { resetForm, setSubmitting }) => {
      const isEdit = !!values.id;
      const url = isEdit ? `${updateBrandApi}/${values.id}` : createBrandApi;
      const bodyData = {
        name:values.name,
        brand_image: values.brand_image?.id || null,
      };
      try {
        const response = await callSetterRow({
          url,
          bodyData,
        });

        if (response.status || (isEdit && response.ok)) {
          toast.success(`Brand ${isEdit ? "updated" : "saved"} successfully!`);
          if (!isEdit) resetForm();
          fetchData();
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

  return (
    <div className="relative w-full max-w-full">
      <form onSubmit={formik.handleSubmit}>
        {/* Brand name */}
        <div className="w-full mb-4">
          <input
            className="appearance-none block w-full text-gray-700 border border-[#CFCFD0] rounded py-3 px-3 leading-tight focus:outline-none focus:bg-white"
            type="text"
            placeholder="Brand Name"
            name="name"
            value={formik.values.name}
            onChange={formik.handleChange}
            required
          />
        </div>

        {/* File upload (image) */}
        <div className="relative">
          <FileUpload
            onFileSelect={(file) => formik.setFieldValue("brand_image", file)}
            file={formik.values.brand_image}
          />
        </div>

        {/* Submit button */}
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
