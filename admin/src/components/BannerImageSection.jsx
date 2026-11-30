import React, { useEffect, useState } from 'react';
import TextEditor from "../sharedComponents/TextEditor";
import FileUpload from "../sharedComponents/FileUpload";
import { Formik, Form, Field } from 'formik';
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { homeCreateOrUpdateApi, homepageViewApi } from "../constant/url";
import { useSetterRow } from "../hooks/setterRow";
import { useSetter } from "../hooks/setter";

export default function ContentWithLogos() {
    const { callSetterRow } = useSetterRow();
    const { callSetter } = useSetter();

    const [backgroundImage, setBackgroundImage] = useState([]);
    const [buttonUrl, setButtonUrl] = useState('');
    const [buttonText, setButtonText] = useState('');
    const [heading, setHeading] = useState('');
    const [description, setDescription] = useState('');
    const [rightHeading, setRightHeading] = useState('');
    const [rightDescription, setRightDescription] = useState('');
    const [metaDescription, setMetaDescription] = useState('');

    useEffect(() => {
        getHomeSectionData();
    }, []);

    const getHomeSectionData = async () => {
        const url = `${homepageViewApi}/Banner`;
        const response = await callSetter({ url });

        if (response.status) {
            const data = response.data;
            setButtonUrl(data.button_url || undefined);
            setButtonText(data.button_text || undefined);
            setHeading(data.heading || '');
            setDescription(data.description || '');
            setRightHeading(data.right_heading || '');
            setRightDescription(data.right_subheading || '');
            setBackgroundImage(data.background_media_ids || []);
            setMetaDescription(data.meta_description || undefined);
        }
    };

    return (
        <div>
            <Formik
                enableReinitialize
                initialValues={{
                    heading,
                    subheading: description,
                    right_heading: rightHeading,
                    right_subheading: rightDescription,
                    buttonText,
                    buttonUrl,
                    metaDescription,
                    backgroundImage: []
                }}
                onSubmit={async (values) => {
                    const uploadedImageId = backgroundImage.map(img => img.id) || [];
                    const finalData = {
                        heading: values.heading,
                        banner_style: "Image",
                        section_name: "Banner",
                        description: values.subheading,
                        right_heading: values.right_heading,
                        right_subheading: values.right_subheading,
                        background_media_ids: uploadedImageId,
                        button_text: values.buttonText|| undefined,
                        button_url: values.buttonUrl|| undefined,
                        meta_description: values.metaDescription|| undefined
                    };

                    const url = homeCreateOrUpdateApi;
                    const response = await callSetterRow({ url, bodyData: finalData });
                    if (response.status) {
                        toast.success(response.msg);
                    }
                }}
            >
                {({ values, setFieldValue }) => (
                    <Form className="w-full">
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                            {/* Left Column */}
                            <div className="flex flex-col md:col-span-8 col-span-12 gap-5">
                                <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
                                    <h6 className="text-blackPri font-semibold">Banner With Image Section</h6>

                                    {/* Left Heading */}
                                    <div>
                                        <label className="block mb-2 mt-4 text-grey600 text-[14px] font-semibold">Left Image Heading</label>
                                        <Field name="heading" type="text" className="w-full px-4 py-[10px] border border-grey300 rounded" />
                                    </div>

                                    {/* Left Description */}
                                    <div>
                                        <label className="block mb-2 mt-4 text-grey600 text-[14px] font-semibold">Left Image Description</label>
                                        <TextEditor value={values.subheading} setValue={val => setFieldValue('subheading', val)} />
                                    </div>

                                    {/* Right Heading */}
                                    <div>
                                        <label className="block mb-2 mt-4 text-grey600 text-[14px] font-semibold">Right Image Heading</label>
                                        <Field name="right_heading" type="text" className="w-full px-4 py-[10px] border border-grey300 rounded" />
                                    </div>

                                    {/* Right Description */}
                                    <div>
                                        <label className="block mb-2 mt-4 text-grey600 text-[14px] font-semibold">Right Image Description</label>
                                        <TextEditor value={values.right_subheading} setValue={val => setFieldValue('right_subheading', val)} />
                                    </div>

                                    {/* Background Images */}
                                    <div>
                                        <label className="block mb-2 mt-4 text-grey600 text-[14px] font-semibold">Background Image</label>
                                        <FileUpload onFileSelect={files => setBackgroundImage(files)} file={backgroundImage} multiple showPreview />
                                    </div>
                                </div>
                            </div>

                            {/* Right Column */}
                            <div className="flex flex-col md:col-span-4 col-span-12 gap-5">
                                <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
                                    <label className="block mt-4 text-grey600 text-[14px] font-semibold">Button Text</label>
                                    <Field name="buttonText" placeholder="About us" type="text" className="w-full px-4 py-[10px] border border-grey300 rounded" />

                                    <label className="block mt-4 text-grey600 text-[14px] font-semibold">Button Url</label>
                                    <Field name="buttonUrl" placeholder="https://" type="text" className="w-full px-4 py-[10px] border border-grey300 rounded" />
                                </div>

                                <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
                                    <h6 className="text-blackPri font-semibold">SEO Settings</h6>
                                    <label className="block mb-2 mt-4 text-grey600 text-[14px] font-semibold">Meta Description</label>
                                    <TextEditor value={values.metaDescription} setValue={val => setFieldValue('metaDescription', val)} />
                                </div>

                                <div className="flex justify-end mb-2">
                                    <button type="submit" className="save-button">Save</button>
                                </div>
                            </div>
                        </div>
                        <ToastContainer />
                    </Form>
                )}
            </Formik>
        </div>
    );
}
