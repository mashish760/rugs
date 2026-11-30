import { Formik, Form, Field, ErrorMessage } from "formik";
import React, { useState, useEffect } from "react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import MotionComp from "../../sharedComponents/MotionComp";
import TextEditor from "../../sharedComponents/TextEditor";
import FileUpload from "../../sharedComponents/FileUpload";
import BackButton from "../../sharedComponents/BackButton";
import ParentSelectDropdown from "../../sharedComponents/ParentSelectDropdown";
import { useSetterRow } from "../../hooks/setterRow";
import { useNavigate } from "react-router-dom";
import { useSetter } from "../../hooks/setter";
import { updateCategoryApi, mainCategoryListApi, viewCategoryApi } from "../../constant/url";
import { useParams } from "react-router-dom";

const UpdateCategory = () => {
  const { callSetterRow } = useSetterRow();
  const { callSetter } = useSetter();
  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState(null);
  const { id } = useParams();
  const navigate = useNavigate();
  useEffect(() => {
    fetchData();
    if (id) viewCategoryFun();
  }, [id]);

  const fetchData = async () => {
    try {
      const response = await callSetter({ url: mainCategoryListApi, bodyData: {} });
      if (Array.isArray(response?.data?.categories)) {
        const formatted = response.data.categories.filter((category) => category.id !== id)
          .map((category) => ({
            value: category?.id,
            label: category?.name,
          }));
        setCategories(formatted);
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  const viewCategoryFun = async () => {
    try {
      const response = await callSetter({ url: `${viewCategoryApi}/${id}` });
      if (response?.status) {
        const values = response.data;
        setFormData({
          title: values?.name || "",
          description: values?.description || "",
          meta_description: values?.meta_description || "",
          image: values?.image || null,
          hoverImage: values?.hoverImage || null,
          meta_image: values?.meta_icon || null,
          TT: values?.meta_title || "",
          parent_id: values?.parent_id || null,
          icon: values?.icon || null,
        });
      }
    } catch (error) {
      toast.error("Failed to load category");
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
    const payload = {
      name: values.title,
      parent_id: values.statusParent || undefined,
      description: values.description,
      meta_title: values.TT,
      meta_description: values.metadescription,
      image: values.bannerImage?.id,
      hover_image: values.hoverImage?.id,
      icon: values.icon?.id,
      meta_image: values.metaImage?.id,
    };

    try {
      const response = await callSetterRow({
        url: `${updateCategoryApi}/${id}`,
        bodyData: payload,
      });

      if (response?.status) {
        toast.success(response?.msg);
        resetForm();
        navigate(`/category`);
      } else {
        toast.error(response?.msg);
      }
    } catch (error) {
      toast.error("Error submitting form");
    }
    setSubmitting(false);
  };

  if (id && !formData) return <div className="px-6 py-6">Loading...</div>;

  return (
    <div className="w-full py-6 px-6 flex flex-col">
      <div className="w-full flex md:flex-row flex-col justify-between md:items-center mb-6 mt-2 gap-2">
        <MotionComp direction="left">
          <div className="flex flex-row justify-end align-middle items-center gap-2">
            <BackButton />
            <h1 className="text-textPri font-bold text-[18px]">
              {id ? "Update Category" : "Create Category"}
            </h1>
          </div>
        </MotionComp>
      </div>

      <Formik
        enableReinitialize
        initialValues={{
          title: formData?.title || "",
          statusParent: formData?.parent_id || null,
          description: formData?.description || "",
          metadescription: formData?.meta_description || "",
          icon: formData?.icon || null,
          bannerImage: formData?.image || null,
          hoverImage: formData?.hoverImage || null,
          metaImage: formData?.meta_image || null,
          TT: formData?.TT || "",
        }}
        validate={validate}
        onSubmit={handleSubmit}
      >
        {({ values, setFieldValue, isSubmitting }) => (
          <Form className="w-full">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
              <div className="flex flex-col md:col-span-8 col-span-12 gap-5">
                <div className="bg-primary rounded-sm py-5 px-5 flex flex-col gap-4">
                  {/* <div>
                    <label className="block mb-2 text-grey600 text-[14px]">Parent Category</label>
                    <ParentSelectDropdown
                      data={categories}
                      selectedValue={values.statusParent}
                      handleChange={(val) => setFieldValue("statusParent", val)}
                    />
                  </div> */}
                  {values.statusParent ?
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
                    : ''}


                  <div>
                    <label className="block mb-2 text-grey600 text-[14px]">Name <span className="text-red">*</span></label>
                    <Field type="text" name="title" className="w-full px-4 py-2 border rounded" />
                    <ErrorMessage name="title" component="p" className="text-red" />
                  </div>
                  <div>
                    <label className="block mb-2 text-grey600 text-[14px]">Description</label>
                    <TextEditor value={values.description} setValue={(val) => setFieldValue("description", val)} />
                  </div>
                  <div>
                    <label className="block mb-2 text-grey600 text-[14px]">Banner Image</label>
                    <FileUpload onFileSelect={(file) => setFieldValue("bannerImage", file)} file={values.bannerImage} />
                  </div>
                  <div>
                    <label className="block mb-2 text-grey600 text-[14px]">Hover Image</label>
                    <FileUpload
                      onFileSelect={(file) => setFieldValue("hoverImage", file)}
                      file={values.hoverImage}
                    />
                  </div>
                  <div>
                    <label className="block mb-2 text-grey600 text-[14px]">Icon</label>
                    <FileUpload onFileSelect={(file) => setFieldValue("icon", file)} file={values.icon} />
                  </div>
                </div>
              </div>

              <div className="flex flex-col md:col-span-4 col-span-12 gap-5">
                <div className="bg-primary rounded-sm py-5 px-5 flex flex-col gap-4">
                  <div>
                    <label className="block mb-2 text-grey600 text-[14px]">Meta Title</label>
                    <Field type="text" name="TT" className="w-full px-4 py-2 border rounded" />
                  </div>
                  <div>
                    <label className="block mb-2 text-grey600 text-[14px]">Meta Description</label>
                    <TextEditor value={values.metadescription} setValue={(val) => setFieldValue("metadescription", val)} />
                  </div>
                  <div>
                    <label className="block mb-2 text-grey600 text-[14px]">Meta Image </label>
                    <FileUpload onFileSelect={(file) => setFieldValue("metaImage", file)} file={values.metaImage} />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button type="submit" disabled={isSubmitting} className="black-button">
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

export default UpdateCategory;
