import React from "react";
import { useFormik } from "formik";
import { Add } from "@mui/icons-material";
import RemoveCircleIcon from "@mui/icons-material/RemoveCircle";
import { useSetterRow } from "../hooks/setterRow";
import { createAttributeApi, updateAttributeApi } from "../constant/url";
import { useNavigate } from "react-router-dom";
import * as Yup from "yup";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
export default function ColorForm({ editRows,fetchData  }) {
  const { callSetterRow } = useSetterRow();
  const [activeInputIndex, setActiveInputIndex] = React.useState(null);
  const navigate = useNavigate();

  const transformValueToArray = (valueObj) => {
    if (!valueObj) return [""];
    if (Array.isArray(valueObj)) {
      return valueObj.map((obj) => obj.name || "");
    }
    return [""];
  };

  const initialValues = React.useMemo(
    () => ({
      attributes: [
        {
          id: editRows?.id || "",
          name: editRows?.Name || "",
          values: transformValueToArray(editRows?.Value),
        },
      ],
    }),
    [editRows]
  );

  const formik = useFormik({
    initialValues,
    enableReinitialize: true,
    onSubmit: async (values, { resetForm, setSubmitting }) => {
      try {
        const isEdit = !!values?.attributes[0]?.id;
        const url = isEdit
          ? `${updateAttributeApi}/${values.attributes[0].id}`
          : createAttributeApi;
          delete values?.attributes[0]?.id 
        const response = await callSetterRow({
          url,
          bodyData: values.attributes[0],
        });

        if (response.status || (isEdit && response.ok)) {
          toast.success(`Attributes ${isEdit ? "updated" : "saved"} successfully!`);
          if (!isEdit) resetForm();
          fetchData();
        } else {
          toast.error(response.message || "Failed to create attribute");
        }
      } catch (error) {
        console.error("API Error:", error);
        toast.error(error.message || "An error occurred. Please try again.");
      } finally {
        setSubmitting(false);
      }
    },
  });

  const addValueField = (index) => {
    formik.setFieldValue(`attributes.${index}.values`, [
      ...formik.values.attributes[index].values,
      "",
    ]);
  };

  const removeValueField = (attrIndex, valueIndex) => {
    if (formik.values.attributes[attrIndex].values.length <= 1) return;
    
    const updatedValues = [...formik.values.attributes];
    updatedValues[attrIndex].values.splice(valueIndex, 1);
    formik.setFieldValue("attributes", updatedValues);
  };

  const handleInputFocus = (attrIndex, valueIndex) => {
    if (formik.values.attributes[attrIndex].showColorPicker) {
      setActiveInputIndex({ attrIndex, valueIndex });
    }
  };

  return (
    <div className="p-4">
      
      <form
        className="w-full relative max-w-lg"
        onSubmit={formik.handleSubmit}
      >
        <div className="w-full mb-4 mt-4 px-3">
          <h1 className="text-textPri font-bold text-[18px] mb-6">
            {editRows?.Name ? "Edit Attributes" : "Add New Attributes"}
          </h1>
          
          {formik.values.attributes.map((attr, attrIndex) => (
            <div key={attrIndex} className="mb-6">
              {/* Name Field */}
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2">
                  Attribute Name
                </label>
                <input
                  className={`appearance-none block w-full text-gray-700 border rounded py-3 px-3 leading-tight focus:outline-none focus:bg-white ${
                    formik.errors.attributes?.[attrIndex]?.name
                      ? "border-red-500"
                      : "border-[#CFCFD0]"
                  }`}
                  type="text"
                  placeholder="Name"
                  name={`attributes.${attrIndex}.name`}
                  value={attr.name}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                />
                {formik.errors.attributes?.[attrIndex]?.name && (
                  <p className="text-red-500 text-xs mt-1">
                    {formik.errors.attributes[attrIndex].name}
                  </p>
                )}
              </div>

              {/* Values Fields */}
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2">
                  Values
                </label>
                <div className="value-div max-h-40 overflow-y-auto">
                  {attr.values.map((value, valueIndex) => (
                    <div
                      key={valueIndex}
                      className="flex items-center mb-2"
                    >
                      <input
                        className={`appearance-none block w-full text-gray-700 border rounded py-3 px-3 leading-tight focus:outline-none focus:bg-white ${
                          formik.errors.attributes?.[attrIndex]?.values?.[
                            valueIndex
                          ]
                            ? "border-red-500"
                            : "border-[#CFCFD0]"
                        }`}
                        type="text"
                        placeholder="Value"
                        name={`attributes.${attrIndex}.values.${valueIndex}`}
                        value={value}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        onFocus={() =>
                          handleInputFocus(attrIndex, valueIndex)
                        }
                      />
                      {attr.values.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            removeValueField(attrIndex, valueIndex)
                          }
                          className="ml-2 text-red-500 hover:text-red-700"
                        >
                          <RemoveCircleIcon fontSize="small" />
                        </button>
                      )}
                    </div>
                  ))}
                  
                </div>
                <button
                  type="button"
                  onClick={() => addValueField(attrIndex)}
                  className="mt-2 flex items-center text-blue-500 hover:text-blue-700"
                >
                  <Add fontSize="small" className="mr-1" />
                  Add Value
                </button>
              </div>
            </div>
          ))}

          <button
            type="submit"
            disabled={formik.isSubmitting}
            className="bg-blue-500 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded disabled:opacity-50"
          >
            {formik.isSubmitting
              ? "Processing..."
              : editRows?.Name
              ? "Update"
              : "Save"}
          </button>
        </div>
      </form>
    </div>
  );
}