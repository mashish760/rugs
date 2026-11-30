import { Formik, Form, Field, ErrorMessage } from "formik";
import React, { useState, useEffect } from 'react';
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import MotionComp from "../../sharedComponents/MotionComp";
import TextEditor from "../../sharedComponents/TextEditor";
import FileUpload from "../../sharedComponents/FileUpload";
import BackButton from '../../sharedComponents/BackButton';
import { useNavigate } from "react-router-dom";
import ParentSelectDropdown from "../../sharedComponents/ParentSelectDropdown";
import { useSetterRow } from "../../hooks/setterRow";
import { useSetter } from "../../hooks/setter";
import { createCategoryApi, mainCategoryListApi } from "../../constant/url";

const AddSubCategory = () => {
  const { callSetterRow } = useSetterRow();
  const { callSetter } = useSetter();
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const response = await callSetter({
        url: mainCategoryListApi,
        bodyData: {},
      });

      if (Array.isArray(response?.data?.categories)) {
        const formattedData = response.data.categories.map((category) => {
          return {
            value: category?.id,
            label: category?.name,
          }
        });
        setCategories(formattedData);
      } else {
        console.error("Invalid data format:", response);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  const validate = (values) => {
    const errors = {};

    if (!values.title) {
      errors.title = 'Name is required';
    }
    else if (values.title.length > 100) {
      errors.title = 'Name must be 100 characters or less';
    }
    else if (!/^[a-zA-Z0-9-_ ]+$/.test(values.title)) {
      errors.title = 'Only letters, numbers, spaces, hyphens (-), and underscores (_) are allowed';
    }

    return errors;
  };

  const handleSubmit = async (values, { setSubmitting, resetForm }) => {
    const objectData = {
      name: values.title,
      parent_id: values?.statusParent || undefined,
      description: values?.description,
      meta_title: values?.TT,
      meta_description: values?.metadescription,
      image: values?.bannerImage?.id,
      hover_image: values?.hoverImage?.id,
      icon: values?.iconImage?.id,
      meta_image: values?.metaImage?.id,
    };

    try {
      const response = await callSetterRow({
        url: createCategoryApi,
        bodyData: objectData
      });

      if (response?.status) {
        toast.success(response?.msg);
        navigate(`/category`);
      } else {
        toast.error(response?.msg || "Failed to create category");
      }
      resetForm();
    } catch (error) {
      toast.error("Error submitting form");
    }
    setSubmitting(false);
  };

  return (
    <div className="w-full py-6 px-6 flex flex-col">
      <ToastContainer />
      <div className="w-full flex md:flex-row flex-col justify-between md:items-center mb-6 mt-2 gap-2">
        <MotionComp direction="left">
          <div className="flex flex-row justify-end align-middle items-center gap-2">
            <BackButton />
            <h1 className="text-textPri font-bold text-[18px]">Create Category</h1>
          </div>
        </MotionComp>
      </div>

      <Formik
        initialValues={{
          title: "",
          statusParent: "",
          description: "",
          metadescription: "",
          iconImage: null,
          bannerImage: null,
          hoverImage: null,
          metaImage: null,
          TT: "",
        }}
        onSubmit={handleSubmit}
        validate={validate}
      >
        {({ values, setFieldValue, isSubmitting, errors, touched }) => (
          <Form className="w-full">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
              {/* Left Column */}
              <div className="flex flex-col md:col-span-8 col-span-12 gap-5">
                <div className="bg-primary rounded-sm py-5 px-5 flex flex-col gap-4">
                  <div className="w-full">
                    <label className="block mb-2 text-grey600 text-[14px]">Parent Category</label>
                    <div className="border-grey300 border-[1px] rounded-[4px]">
                      <ParentSelectDropdown
                        data={categories}
                        selectedValue={values.statusParent}
                        handleChange={(val) => setFieldValue("statusParent", val)}
                      />
                    </div>
                  </div>

                  <div className="w-full">
                    <label className="block mb-2 text-grey600 text-[14px]">Name <span className="text-red">*</span></label>
                    <Field
                      type="text"
                      name="title"
                      className="w-full px-4 py-2 border rounded"
                    />
                    <ErrorMessage name="title" component="p" className="text-red text-sm" />
                  </div>

                  <div className="w-full">
                    <label className="block mb-2 text-grey600 text-[14px]">Description</label>
                    <TextEditor
                      setValue={(val) => setFieldValue("description", val)}
                      value={values.description}
                    />
                  </div>

                  <div className="w-full">
                    <label className="block mb-2 text-grey600 text-[14px]">Banner Image</label>
                    <FileUpload
                      onFileSelect={(file) => setFieldValue("bannerImage", file)}
                      file={values.bannerImage}
                    />
                  </div>
                   <div className="w-full">
                    <label className="block mb-2 text-grey600 text-[14px]">Hover Image</label>
                    <FileUpload
                      onFileSelect={(file) => setFieldValue("hoverImage", file)}
                      file={values.hoverImage}
                    />
                  </div>

                  <div className="w-full">
                    <label className="block mb-2 text-grey600 text-[14px]">Icon</label>
                    <FileUpload
                      onFileSelect={(file) => setFieldValue("iconImage", file)}
                      file={values.iconImage}
                    />
                  </div>
                </div>
              </div>

              {/* Right Column */}
              <div className="flex flex-col md:col-span-4 col-span-12 gap-5">
                <div className="bg-primary rounded-sm py-5 px-5 flex flex-col gap-4">
                  <div className="w-full">
                    <label className="block mb-2 text-grey600 text-[14px]">Meta Title</label>
                    <Field
                      type="text"
                      name="TT"
                      className="w-full px-4 py-2 border rounded"
                    />
                  </div>

                  <div className="w-full">
                    <label className="block mb-2 text-grey600 text-[14px]">Meta Description</label>
                    <TextEditor
                      setValue={(val) => setFieldValue("metadescription", val)}
                      value={values.metadescription}
                    />
                  </div>

                  <div className="w-full">
                    <label className="block mb-2 text-grey600 text-[14px]">Meta Image</label>
                    <FileUpload
                      onFileSelect={(file) => setFieldValue("metaImage", file)}
                      file={values.metaImage}
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="save-button bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:bg-gray-400"
                  >
                    {isSubmitting ? "Saving..." : "Save"}
                  </button>
                </div>
              </div>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default AddSubCategory;