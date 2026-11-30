import React, { useState, useEffect } from "react";
import { Formik, Form, Field } from "formik";
import FileUpload from "../sharedComponents/FileUpload";
import { toast, ToastContainer } from "react-toastify";
import { homeCreateOrUpdateApi, homepageViewApi, homepageChangeStatusApi } from "../constant/url";
import { useSetterRow } from "../hooks/setterRow";
import { useSetter } from "../hooks/setter";
export default function ContentWithLogos() {
    const [gridMedia, setGridMedia] = useState([]);
    const [logoImages, setLogoImages] = useState([]);
    const [subHeading, setSubHeading] = useState('');
    const [heading, setHeading] = useState('');
    const { callSetterRow } = useSetterRow();
    const { callSetter } = useSetter();
    useEffect(() => {
        getHomeSectionData();
    }, []);
    const getHomeSectionData = async () => {
        const url = `${homepageViewApi}/Content`;
        const response = await callSetter({ url });
        if (response.status) {
            setHeading(response?.data?.heading);
            setLogoImages(response?.data?.logo_media_ids);
            setGridMedia(response?.data?.grid_media_ids[0]);
            setSubHeading(response?.data?.sub_heading);

        } else {

        }
    }
    return (
        <div>
            <Formik
                enableReinitialize
                initialValues={{
                    headingCWL: heading || "",
                    Subheading: subHeading || "",
                    gridMedia: gridMedia,
                    logoImages: logoImages,
                }}
                // onSubmit={(values) => {
                //     const finalData = {
                //         ...values,
                //         // metaImages,
                //     };

                //     console.log("Form submitted with:", finalData);
                // }}
                onSubmit={async (values) => {
                    let uploadedImageId = logoImages?.map(logoImage => logoImage?.id) || [];
                    console.log("Final Form Submission:", uploadedImageId, gridMedia);
                    const finalData = {
                        heading: values?.headingCWL,
                        banner_style: "Image",
                        section_name: "Content",
                        sub_heading: values?.Subheading,
                        // banner_media_ids:[gridMedia?.id],
                        grid_media_ids: [gridMedia?.id],
                        logo_media_ids: uploadedImageId
                    };
                    const url = homeCreateOrUpdateApi;
                    // delete values?.id;
                    const response = await callSetterRow({
                        url,
                        bodyData: finalData,
                    });
                    if (response.status) {
                        toast.success(response.msg);
                        // if (!isEdit) resetForm();
                    } else {

                    }

                }}
            >
                {({ values, setFieldValue }) => (
                    <Form className="w-full">
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                            {/* Left Column */}
                            <div className="flex flex-col md:col-span-8 col-span-12 gap-5">
                                <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
                                    <h6 className="text-blackPri font-semibold">Content with Logos</h6>

                                    {/* Heading */}
                                    <div className="w-full">
                                        <label htmlFor="headingCWL" className="block mb-2 mt-4 text-grey600 text-[14px] font-semibold">
                                            Heading
                                        </label>
                                        <Field
                                            type="text"
                                            name="headingCWL"
                                            className="w-full text-grey600 px-4 py-[10px] border-grey300 border-[1px] rounded-[4px] placeholder-gray-500 focus:outline-none focus:ring-0 focus:border-lightBlue"
                                        />
                                    </div>

                                    {/* Subheading */}
                                    <div className="w-full">
                                        <label htmlFor="Subheading" className="block mb-2 mt-4 text-grey600 text-[14px] font-semibold">
                                            Sub Heading
                                        </label>
                                        <Field
                                            type="text"
                                            name="Subheading"
                                            className="w-full text-grey600 px-4 py-[10px] border-grey300 border-[1px] rounded-[4px] placeholder-gray-500 focus:outline-none focus:ring-0 focus:border-lightBlue"
                                        />
                                    </div>

                                    {/* Logo Images Upload */}
                                    <div className="w-full">
                                        <label className="block mb-2 mt-4 text-grey600 text-[14px] font-semibold">Logo Images</label>
                                        <div className="mt-4">
                                            <FileUpload onFileSelect={(files) => setLogoImages(files)} file={logoImages} multiple={true} showPreview={true} />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Right Column */}
                            <div className="flex flex-col md:col-span-4 col-span-12 gap-5">
                                <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
                                    <h6 className="text-blackPri font-semibold">Grid Media</h6>
                                    <div className="w-full">
                                        <FileUpload onFileSelect={(files) => setGridMedia(files)} file={gridMedia} multiple={false} showPreview={true} />
                                    </div>
                                </div>
                                <div className="w-full flex relative justify-end gap-2 mb-2 max-w-lg">
                                    <button className="save-button" type="submit">
                                        Save
                                    </button>
                                </div>
                            </div>

                            {/* Submit Button */}

                        </div>

                    </Form>
                )}
            </Formik>
        </div >
    );
}
