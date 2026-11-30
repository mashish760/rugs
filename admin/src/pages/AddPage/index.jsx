import { useState, useEffect } from "react";
import { useFormik } from 'formik';
import MotionComp from "../../sharedComponents/MotionComp";
import TextEditor from "../../sharedComponents/TextEditor";
import SearchEngineListing from "../../sharedComponents/SearchEngineListing"
import BackButton from '../../sharedComponents/BackButton';
import { useSetterRow } from "../../hooks/setterRow";
import { createPageApi, updatePageApi } from "../../constant/url";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useNavigate, useLocation } from "react-router-dom";
import ModeEditOutlineOutlinedIcon from '@mui/icons-material/ModeEditOutlineOutlined';

const AddPage = () => {
    const { callSetterRow } = useSetterRow();
    const location = useLocation();
    const customerData = location?.state || {};
    console.log('Form submitted:', customerData);
    
    const formik = useFormik({
        initialValues: {
            title: customerData?.Title || '',
            slug: customerData?.Slug || '',
            content: customerData?.content || '',
            visibility: customerData?.Visibility || 'visible',
            template: customerData?.template || 'PagesDefault',
            metaTitle: customerData?.searchEnginePageTitle || '',
            metaDescription: customerData?.searchEngineMetaDescription || '',
            urlHandle: customerData?.searchEngineUrlHandle || '',
        },
        validate: values => {
            const errors = {};
            
            if (!values.title) {
                errors.title = 'Title is required';
            } else if (values.title.length > 100) {
                errors.title = 'Title must be 100 characters or less';
            }
            
            if (!values.slug) {
                errors.slug = 'Slug is required';
            } else if (!/^[a-z0-9-]+$/.test(values.slug)) {
                errors.slug = 'Slug can only contain lowercase letters, numbers and hyphens';
            }
            
            if (!values.content) {
                errors.content = 'Content is required';
            }
            
            return errors;
        },
        onSubmit: async (values) => {
            const finalData = {
                title: values?.title,
                slug: values?.slug,
                content: values?.content,
                isVisible: values?.visibility == "hidden" ? false : true,
                template: values?.template,
                searchEngineMetaDescription: values?.metaDescription,
                searchEngineUrlHandle: values?.urlHandle,
                searchEnginePageTitle: values?.metaTitle
            };
            console.log("Final Form Submission:", finalData);
            const isEdit = !!customerData?.id;
            const url = isEdit
                ? `${updatePageApi}`
                : createPageApi;
            const response = await callSetterRow({
                url,
                bodyData: isEdit ? { ...finalData, id: customerData?.id } : finalData
            });
            if (response.status) {
                toast.success(response.msg);
            } else {
            }
        },
    });

    const generateSlug = (text) => {
        return text
            .toLowerCase()
            .replace(/\s+/g, '-')
            .replace(/[^\w\-]+/g, '')
            .replace(/\-\-+/g, '-')
            .replace(/^-+/, '')
            .replace(/-+$/, '');
    };

    useEffect(() => {
        if (formik.values.title && !formik.touched.slug) {
            formik.setFieldValue('slug', generateSlug(formik.values.title));
        }
    }, [formik.values.title]);

    return (
        <div className="w-full py-6 px-6 flex flex-col">
            <div className="w-full flex md:flex-row flex-col justify-between md:items-center mb-6 mt-2 gap-2">
                <MotionComp direction={"left"}>
                    <div className="flex flex-row justify-end align-middle items-center gap-2">
                        <BackButton /><h1 className="text-textPri font-bold text-[18px]"> {customerData?.id ? 'Update' : 'Add'} Page</h1>
                    </div>
                </MotionComp>
            </div>

            <form onSubmit={formik.handleSubmit}>
                <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                    <div className="flex flex-col md:col-span-8 col-span-12 gap-5">
                        <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
                            <div className="w-full">
                                <div className="w-full mb-4">
                                    <label
                                        htmlFor="title"
                                        className="block mb-2 text-grey600 text-[14px] font-semibold"
                                    >
                                        Title
                                    </label>
                                    <input
                                        type="text"
                                        id="title"
                                        name="title"
                                        maxLength={100}
                                        value={formik.values.title}
                                        onChange={formik.handleChange}
                                        onBlur={formik.handleBlur}
                                        placeholder=""
                                        className={`w-full text-grey600 px-4 py-[10px] border-grey300 border-[1px] rounded-[4px] placeholder-gray-500 focus:outline-none focus:ring-0 focus:ring-lightBlue ${
                                            formik.touched.title && formik.errors.title ? 'border-red' : ''
                                        }`}
                                    />
                                    {formik.touched.title && formik.errors.title ? (
                                        <div className="text-red text-sm mt-1">{formik.errors.title}</div>
                                    ) : null}
                                </div>
                                <div className="w-full">
                                    <label
                                        htmlFor="slug"
                                        className="block mb-2 text-grey600 text-[14px] font-semibold"
                                    >
                                        Slug
                                    </label>
                                    <input
                                        type="text"
                                        id="slug"
                                        name="slug"
                                        maxLength={100}
                                        value={formik.values.slug}
                                        onChange={formik.handleChange}
                                        onBlur={formik.handleBlur}
                                        placeholder=""
                                        className={`w-full text-grey600 px-4 py-[10px] border-grey300 border-[1px] rounded-[4px] placeholder-gray-500 focus:outline-none focus:ring-0 focus:ring-lightBlue ${
                                            formik.touched.slug && formik.errors.slug ? 'border-red' : ''
                                        }`}
                                    />
                                    {formik.touched.slug && formik.errors.slug ? (
                                        <div className="text-red text-sm mt-1">{formik.errors.slug}</div>
                                    ) : null}
                                </div>
                            </div>

                            <div className="w-full">
                                <label
                                    htmlFor="content"
                                    className="block mb-2 text-grey600 text-[14px] font-semibold"
                                >
                                    Content
                                </label>
                                <TextEditor
                                    setValue={(val) => {
                                        formik.setFieldValue('content', val);
                                        formik.setFieldTouched('content', true);
                                    }}
                                    value={formik.values.content}
                                    hasError={formik.touched.content && formik.errors.content}
                                />
                                {formik.touched.content && formik.errors.content ? (
                                    <div className="text-red text-sm mt-1">{formik.errors.content}</div>
                                ) : null}
                            </div>
                        </div>

                        <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
                            <SearchEngineListing
                                metaTitle={formik.values.metaTitle}
                                metaDescription={formik.values.metaDescription}
                                urlHandle={formik.values.urlHandle}
                                onMetaTitleChange={(value) => formik.setFieldValue("metaTitle", value)}
                                onMetaDescriptionChange={(value) => formik.setFieldValue("metaDescription", value)}
                                onMetaUrlHandle={(value) => formik.setFieldValue("urlHandle", value)}
                            />
                        </div>
                    </div>

                    <div className="flex flex-col md:col-span-4 col-span-12 gap-5">
                        <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
                            <h6 className="block mb-2 text-grey600 text-[14px] font-semibold">Visibility</h6>

                            <div className="flex flex-row items-center">
                                <input
                                    type="radio"
                                    id="visible"
                                    name="visibility"
                                    value="visible"
                                    checked={formik.values.visibility === "visible"}
                                    onChange={formik.handleChange}
                                    className="w-4 h-4 border-gray-300 rounded"
                                />
                                <label
                                    htmlFor="visible"
                                    className="ml-2 text-grey600 text-[14px]"
                                >
                                    Visible
                                </label>
                            </div>

                            <div className="flex flex-row items-center">
                                <input
                                    type="radio"
                                    id="hidden"
                                    name="visibility"
                                    value="hidden"
                                    checked={formik.values.visibility === "hidden"}
                                    onChange={formik.handleChange}
                                    className="w-4 h-4 border-gray-300 rounded"
                                />
                                <label
                                    htmlFor="hidden"
                                    className="ml-2 text-grey600 text-[14px]"
                                >
                                    Hidden
                                </label>
                            </div>
                            {formik.touched.visibility && formik.errors.visibility ? (
                                <div className="text-red text-sm mt-1">{formik.errors.visibility}</div>
                            ) : null}
                        </div>

                        <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
                            <div className="w-full">
                                <label htmlFor="template" className="block mb-2 text-grey600 text-[14px] font-semibold">
                                    Template
                                </label>
                                <select
                                    id="template"
                                    name="template"
                                    value={formik.values.template}
                                    onChange={formik.handleChange}
                                    onBlur={formik.handleBlur}
                                    className="w-full text-grey600 px-4 py-[12px] border-grey300 border-[1px] rounded-[4px] bg-white focus:outline-none focus:ring-0 focus:border-lightBlue cursor-pointer"
                                >
                                    <option value="PagesDefault">Default Page</option>
                                    <option value="Landing">Landing</option>
                                    <option value="About us">About Us</option>
                                    <option value="template wishlist">template wishlist</option>
                                    <option value="template-portfolio-1">template-portfolio-1</option>
                                </select>
                                {formik.touched.template && formik.errors.template ? (
                                    <div className="text-red text-sm mt-1">{formik.errors.template}</div>
                                ) : null}
                            </div>
                        </div>

                        <div className="w-full relative flex justify-end mb-2 max-w-lg">
                            <button
                                type="submit"
                                className="save-button"
                                disabled={formik.isSubmitting || !formik.isValid}
                            >
                                {customerData?.id
                                    ? (formik.isSubmitting ? 'Updating...' : 'Update')
                                    : (formik.isSubmitting ? 'Saving...' : 'Save')}
                            </button>
                        </div>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default AddPage;