import React, { useState, useEffect } from 'react';
import { Formik, Form, Field } from 'formik';
import TextEditor from "../sharedComponents/TextEditor";
import FileUpload from "../sharedComponents/FileUpload";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { homeCreateOrUpdateApi, homepageViewApi, homepageChangeStatusApi } from "../constant/url";
import { useSetterRow } from "../hooks/setterRow";
import { useSetter } from "../hooks/setter"
export default function ContentWithLogos() {
    const { callSetterRow } = useSetterRow();
    const [backgroundImage, setBackgroundImage] = useState();
    const [heading, setHeading] = useState('');
    const [gridMedia, setGridMedia] = useState();
    const [description, setDescription] = useState('');
    const [buttonUrl, setButtonUrl] = useState('');
    const [buttonText, setButtonText] = useState('');
    const { callSetter } = useSetter();
    useEffect(() => {
        getHomeSectionData();
    }, []);
    const getHomeSectionData = async () => {
        const url = `${homepageViewApi}/CTA`;
        const response = await callSetter({ url });
        console.log(response?.data?.grid_media_ids, '??????????????????????????');
        if (response.status) {
            setHeading(response?.data?.heading);
            setBackgroundImage(response?.data?.background_media_ids);
            setGridMedia(response?.data?.grid_media_ids[0])
            setButtonUrl(response?.data?.button_url);
            setButtonText(response?.data?.button_text);
            setDescription(response?.data?.description)

        } else {

        }
    }
    return (
        <div>
            <Formik
                enableReinitialize
                initialValues={{
                    heading: heading || '',
                    description: description||'',
                    buttonText: buttonText || '',
                    buttonUrl: buttonUrl || '',
                    metaImages: [{ file: null }],
                }}
                onSubmit={async (values) => {
                    let uploadedImageId = backgroundImage?.map(gbimage => gbimage?.id) || [];
                    const finalData = {
                        heading: values?.heading,
                        banner_style: "Image",
                        section_name: "CTA",
                        description: values?.description,
                        grid_media_ids: gridMedia?.id ? [gridMedia?.id] : [],
                        background_media_ids: uploadedImageId,
                        button_text: values?.buttonText,
                        button_url: values?.buttonUrl,
                    };

                    console.log("Final Form Submission:", values);
                    const isEdit = !!values?.id;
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
                                    <h6 className="text-blackPri font-semibold">CTA Section</h6>

                                    {/* Heading */}
                                    <div className="w-full">
                                        <label className="block mb-2 mt-4 text-grey600 text-[14px] font-semibold">
                                            Heading
                                        </label>
                                        <Field
                                            name="heading"
                                            type="text"
                                            className="w-full text-grey600 px-4 py-[10px] border-grey300 border-[1px] rounded-[4px]"
                                        />
                                    </div>

                                    {/* Description */}
                                    <div className="w-full">
                                        <label className="block mb-2 mt-4 text-grey600 text-[14px] font-semibold">
                                            Description
                                        </label>
                                        <TextEditor
                                            value={values.description}
                                            setValue={(val) => setFieldValue("description", val)}
                                        />
                                    </div>

                                    {/* Background Image */}
                                    <div className="w-full">
                                        <label className="block mb-2 mt-4 text-grey600 text-[14px] font-semibold">
                                            Background Image
                                        </label>
                                        <div className="mt-4">
                                            <FileUpload
                                                onFileSelect={setBackgroundImage}
                                                file={backgroundImage}
                                                multiple={true}
                                                showPreview={true}
                                            />
                                        </div>

                                    </div>
                                </div>
                            </div>

                            {/* Right Column */}
                            <div className="flex flex-col md:col-span-4 col-span-12 gap-5">
                                <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
                                    <h6 className="text-blackPri font-semibold">Button</h6>

                                    {/* Button Text */}
                                    <div className="w-full">
                                        <label className="block mb-2 mt-4 text-grey600 text-[14px] font-semibold">
                                            Button Text
                                        </label>
                                        <Field
                                            name="buttonText"
                                            placeholder="About us"
                                            type="text"
                                            className="w-full text-grey600 px-4 py-[10px] border-grey300 border-[1px] rounded-[4px]"
                                        />
                                    </div>

                                    {/* Button URL */}
                                    <div className="w-full">
                                        <label className="block mb-2 mt-4 text-grey600 text-[14px] font-semibold">
                                            Button URL
                                        </label>
                                        <Field
                                            name="buttonUrl"
                                            placeholder="https://truebuymart-admin.in/"
                                            type="text"
                                            className="w-full text-grey600 px-4 py-[10px] border-grey300 border-[1px] rounded-[4px]"
                                        />
                                    </div>

                                    {/* Grid Image (Same as metaImages) */}
                                    <div className="w-full">
                                        <label className="block mb-2 mt-4 text-grey600 text-[14px] font-semibold">
                                            Grid Image
                                        </label>

                                        <div className="mt-4">
                                            <FileUpload onFileSelect={(files) => setGridMedia(files)} file={gridMedia} multiple={false} showPreview={true} />
                                        </div>
                                    </div>
                                </div>

                                {/* Save Button */}
                                <div className="w-full flex relative justify-end gap-2 mb-2 max-w-lg">
                                    <button type="submit" className="save-button">Save</button>
                                </div>
                            </div>
                        </div>
                    </Form>
                )}
            </Formik>
        </div>
    );
}
