import { useState, useEffect } from "react";
import FileUpload from "../sharedComponents/FileUpload";
import { Formik, Form, Field } from "formik";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useSetterRow } from "../hooks/setterRow";
import AppliesToSection from '../sharedComponents/AppliesToSection';
import { homeCreateOrUpdateApi, homepageViewApi, homepageChangeStatusApi } from "../constant/url";
import { useSetter } from "../hooks/setter";

const GridSection = () => {
    const { callSetter } = useSetter();
    const { callSetterRow } = useSetterRow();
    
    const [backgroundImage, setBackgroundImage] = useState([]);
    const [buttonText, setButtonText] = useState("");
    const [buttonUrl, setButtonUrl] = useState("");
    const [buttonStyle, setButtonStyle] = useState("");
    const [heading, setHeading] = useState('');
    const [subHeading, setSubHeading] = useState('');
    const [appliesToList, setAppliesToList] = useState([
        { appliesTo: '', selectedCategories: [], selectedProducts: [] }
    ]); 

    useEffect(() => {
        getHomeSectionData();
    }, []);

    const getHomeSectionData = async () => {
        const url = `${homepageViewApi}/Grid`;
        try {
            const response = await callSetter({ url });
            if (response.status) {
                const formattedList = (response?.data?.hotLists || []).map((hotList) => {
                    const selectedProducts = (hotList?.hotListProducts || []).map((product) => ({
                        id: product?.id ?? '',
                        name: product?.title ?? '',
                        image: product?.file ?? '',
                        price: product?.price ?? '',
                    }));

                    return {
                        appliesTo: hotList?.id ?? '',
                        selectedCategories: [hotList?.id ?? ''],
                        selectedProducts,
                    };
                });
                
                setHeading(response?.data?.heading ?? '');
                setSubHeading(response?.data?.sub_heading ?? '');
                setBackgroundImage(response?.data?.background_media_ids ?? []);
                setAppliesToList(formattedList);
                setButtonUrl(response?.data?.button_url ?? '');
                setButtonText(response?.data?.button_text ?? '');
                setButtonStyle(response?.data?.button_style ?? '');
            }
        } catch (error) {
            toast.error("Failed to fetch grid section data");
            console.error("Error fetching grid section data:", error);
        }
    }

    const handleSubmit = async (values) => {
        try {
            const uploadedImageId = backgroundImage?.map(gbimage => gbimage?.id) || [];
            const getOhtListData = appliesToList?.map((appliesData) => {
                return {
                    "hot_list_id": appliesData?.appliesTo || 0,
                    "product_ids": appliesData?.selectedProducts.map(selectedProduct => selectedProduct?.id) || []
                }
            }) || [];
            
            const finalData = {
                banner_style: "Image",
                section_name: "Grid",
                button_text: values?.buttonText,
                button_url: values?.buttonUrl,
                hot_list: getOhtListData,
                background_media_ids: uploadedImageId,
                heading: values?.carouselHeading,
                sub_heading: values?.subHeading,
            };

            const response = await callSetterRow({
                url: homeCreateOrUpdateApi,
                bodyData: finalData,
            });

            if (response.status) {
                toast.success(response.msg || "Grid section saved successfully");
            } else {
                toast.error(response.msg || "Failed to save grid section");
            }
        } catch (error) {
            toast.error("An error occurred while saving");
            console.error("Submission error:", error);
        }
    }

    return (
        <div>
            <ToastContainer />
            <Formik
                enableReinitialize
                initialValues={{
                    carouselHeading: heading,
                    subHeading: subHeading,
                    buttonText: buttonText,
                    buttonUrl: buttonUrl,
                    buttonStyle: buttonStyle,
                    selectedCategories: [],
                    selectedProducts: [],
                    appliesTo: undefined
                }}
                onSubmit={handleSubmit}
            >
                {({ values, setFieldValue }) => (
                    <Form className="w-full flex flex-col">
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                            <div className="md:col-span-8 col-span-12 flex flex-col gap-5">
                                {/* Heading Section */}
                                <div className="bg-primary rounded-xl py-5 px-5 flex flex-col">
                                    <label htmlFor="carouselHeading" className="block mb-2 mt-4 text-grey600 text-[14px] font-semibold">
                                        Heading
                                    </label>
                                    <Field
                                        name="carouselHeading"
                                        className="w-full text-grey600 rounded-xl px-4 py-[10px] border-grey300 border-[1px]"
                                        maxLength={100}
                                        placeholder="Enter Carousel Heading"
                                    />

                                    <label htmlFor="subHeading" className="block mb-2 mt-4 text-grey600 text-[14px] font-semibold">
                                        Sub Heading
                                    </label>
                                    <Field
                                        name="subHeading"
                                        className="w-full text-grey600 rounded-xl px-4 py-[10px] border-grey300 border-[1px]"
                                        maxLength={100}
                                        placeholder="Enter Sub Heading"
                                    />
                                </div>

                                {/* Background Images */}
                                <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
                                    <label className="block text-grey600 font-semibold text-[14px]">Background Image</label>
                                    <FileUpload 
                                        onFileSelect={(files) => setBackgroundImage(files)} 
                                        file={backgroundImage} 
                                        multiple={true} 
                                        showPreview={true} 
                                    />
                                </div>

                                {/* Applies To Section */}
                                <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
                                    <AppliesToSection
                                        values={values}
                                        setFieldValue={setFieldValue}
                                        appliesToList={appliesToList}
                                        setAppliesToList={setAppliesToList}
                                    />
                                </div>
                            </div>

                            {/* Right Column - Button Settings */}
                            <div className="md:col-span-4 col-span-12 bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
                                <label className="text-grey600 font-semibold text-[14px]">Button Text</label>
                                <Field
                                    name="buttonText"
                                    placeholder="About us"
                                    className="w-full px-4 py-2 border rounded"
                                />

                                <label className="text-grey600 font-semibold text-[14px]">Button URL</label>
                                <Field
                                    name="buttonUrl"
                                    placeholder="https://example.com/"
                                    className="w-full px-4 py-2 border rounded"
                                />

                                <label className="text-grey600 font-semibold text-[14px]">Button Style</label>
                                <Field as="select" name="buttonStyle" className="w-full px-4 py-2 border rounded">
                                    <option value="">Select Style</option>
                                    <option value="Round">Round</option>
                                    <option value="Square">Square</option>
                                    <option value="Outline">Outline</option>
                                </Field>

                                <button 
                                    type="submit" 
                                    className="save-button mt-4 bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded transition duration-200"
                                >
                                    Save
                                </button>
                            </div>
                        </div>
                    </Form>
                )}
            </Formik>
        </div>
    );
};

export default GridSection;