 
import MotionComp from "../../sharedComponents/MotionComp";
import BackButton from '../../sharedComponents/BackButton';
import { useSetterRow } from '../../hooks/setterRow';
import { useSetter } from '../../hooks/setter';
import { seoMetaCreateOrUpdateAPI, seoMetaDataAPI } from '../../constant/url';
import React, { useEffect, useState } from "react";
import { useFormik } from 'formik';
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const SEOMaster = () => {
  const { callSetterRow } = useSetterRow();
  const { callSetter } = useSetter();
  
  const formik = useFormik({
    initialValues: {
      seoTitle: '',
      seoDescription: '',
      seoTag: '',
    },
    onSubmit: async (values) => {
      try {
        console.log(values)
        const url = seoMetaCreateOrUpdateAPI;
        const response = await callSetterRow({
          url,
          bodyData: { 
            title: values?.seoTitle, 
            description: values?.seoDescription, 
            tags: values?.seoTag
          },
        });

        if (response.status) {
          toast.success(response?.msg);
        }
      } catch (error) {
        console.error("API Error:", error);
        toast.error(error.message || "An error occurred. Please try again.");
      }
    },
  });

  useEffect(() => {
    const fetchSeoData = async () => {
      try {
        const response = await callSetter({
          url: seoMetaDataAPI,
          bodyData: {},
        });
        if (response.status) {
          formik.setValues({
            seoTitle: response.data?.title || '',
            seoDescription: response.data?.description || '',
            seoTag: response.data?.tags
          });
          //toast.success(response.msg);
        }
      } catch (error) {
        console.error("Error fetching SEO data:", error);
        toast.error("Failed to load SEO data");
      }
    };

    fetchSeoData();
  }, []);

  
  

  return (
    <div className="p-4">
      
      <form onSubmit={formik.handleSubmit}>
        <div className="bg-[#F1F1F1] flex flex-col">
          <div className="w-full flex md:flex-row flex-col justify-between md:items-center mb-6 mt-2 gap-2">
            <MotionComp
              direction={"left"}
              className="text-textPri font-bold text-[18px]"
            >
              <div className="flex flex-row justify-end align-middle items-center gap-2">
                <h1 className="text-textPri font-bold text-[18px]">Home Page SEO Contant</h1>
              </div>
            </MotionComp>
          </div>

          <div className="flex justify-center p-4">
            <div className="w-full max-w-md bg-white rounded-lg shadow p-4">
              <h1 className="text-textPri font-bold text-[18px] mb-6">
                Create SEO Metadata
              </h1>

              {/* SEO Title */}
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2">
                  SEO Title
                </label>
                <input
                  className="appearance-none block w-full text-gray-700 border border-[#CFCFD0] rounded py-3 px-3 leading-tight focus:outline-none focus:bg-white"
                  type="text"
                  placeholder="Enter SEO Title"
                  name="seoTitle"
                  value={formik.values.seoTitle}
                  onChange={formik.handleChange}
                  required
                />
              </div>

              {/* SEO Description */}
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2">
                  SEO Description
                </label>
                <textarea
                  className="appearance-none block w-full text-gray-700 border border-[#CFCFD0] rounded py-3 px-3 leading-tight focus:outline-none focus:bg-white"
                  placeholder="Enter SEO Description"
                  name="seoDescription"
                  value={formik.values.seoDescription}
                  onChange={formik.handleChange}
                  rows="4"
                  required
                />
              </div>

              {/* SEO Tags */}
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2">
                  SEO Tags
                </label>
                <input
                  className="appearance-none block w-full text-gray-700 border border-[#CFCFD0] rounded py-3 px-3 leading-tight focus:outline-none focus:bg-white"
                  type="text"
                  placeholder="Enter SEO Tag and press Enter"
                  name="seoTag"
                  value={formik.values.seoTag}
                  onChange={formik.handleChange}
                />
               
              </div>

              {/* Submit Button */}
              <div className="w-full mt-4 flex justify-end relative mb-2 px-3">
                <button
                  type="submit"
                  className="black-button"
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default SEOMaster;