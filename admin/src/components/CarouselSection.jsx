import { useState, useEffect } from "react";
import { Formik, Form, Field } from 'formik';
import AppliesToSection from '../sharedComponents/AppliesToSection';
import { useSetterRow } from "../hooks/setterRow";
import { useSetter } from "../hooks/setter";
import { homeCreateOrUpdateApi, homepageViewApi } from "../constant/url";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
const CarouselSection = () => {
    const { callSetterRow } = useSetterRow();
    const [showPopup, setShowPopup] = useState(false);
    const [heading, setHeading] = useState('');
    const [subHeading, setSubHeading] = useState('');
    const [buttonText, setButtonText] = useState('');
    const [buttonStyle, setButtonStyle] = useState('');
    const [buttonUrl, setButtonUrl] = useState('');
    const [appliesToList, setAppliesToList] = useState([
        { appliesTo: '', selectedCategories: [], selectedProducts: [] }
    ]);
    const { callSetter } = useSetter();
    useEffect(() => {
        getHomeSectionData();
    }, []);
    const getHomeSectionData = async () => {
        const url = `${homepageViewApi}/Carousel`;
        const response = await callSetter({ url });
        if (response.status) {
            setHeading(response?.data?.heading);
            setSubHeading(response?.data?.sub_heading);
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
            setAppliesToList(formattedList);
            setButtonUrl(response?.data?.button_url);
            setButtonText(response?.data?.button_text);
            setButtonStyle(response?.data?.button_style)

        }
    }
    return (
        <div className="w-full flex flex-col">
            <Formik
                enableReinitialize
                initialValues={{
                    carouselHeading: heading || '',
                    subHeading: subHeading || '',
                    buttonText: buttonText || '',
                    buttonUrl: buttonUrl || '',
                    buttonStyle: buttonStyle || ''
                }}
                onSubmit={async (values) => {

                    let getOhtListData = appliesToList.map((appliesData) => {
                        return {
                            "hot_list_id": appliesData?.appliesTo || 0,
                            "product_ids": appliesData?.selectedProducts.map(selectedProduct => selectedProduct?.id) || []
                        }

                    });
                    // let uploadedImageId = backgroundImage?.map(gbimage => gbimage?.id) || [];
                    const finalData = {
                        heading: values?.carouselHeading,
                        section_name: "Carousel",
                        sub_heading: values?.subHeading,
                        button_text: values?.buttonText,
                        button_url: values?.buttonUrl,
                        button_style: values?.buttonStyle,
                        meta_description: values?.metaDescription,
                        hot_list: getOhtListData,
                    };
                    const url = homeCreateOrUpdateApi;
                    const response = await callSetterRow({
                        url,
                        bodyData: finalData,
                    });
                    if (response.status) {
                        toast.success(response.msg);
                    } 
                }}
            >
                {({ values, setFieldValue }) => (
                    <Form>
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                            <div className="flex flex-col md:col-span-8 col-span-12 gap-5">
                                <div className="bg-primary rounded-xl py-5 px-5 flex flex-col">
                                    <label htmlFor="carouselHeading" className="block mb-2 mt-4 text-grey600 text-[14px] font-semibold">
                                        Carousel Heading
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
                                <AppliesToSection
                                    values={values}
                                    setFieldValue={setFieldValue}
                                    setShowPopup={setShowPopup}
                                    appliesToList={appliesToList}
                                    setAppliesToList={setAppliesToList}
                                />
                                 
                                {/* <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
                                    <div className="w-full">
                                        <div className="flex justify-between items-center">
                                            <h6 className="block mb-2 text-grey600 text-[14px] font-semibold">Applies To</h6>
                                            <button className="gray-button mb-2"><AddCircleOutlineIcon /></button>
                                        </div>
                                        <Field
                                            as="select"
                                            name="appliesTo"
                                            className="w-full bg-white border border-gray-300 rounded-md px-4 py-[12px] text-gray-700 mb-3"
                                            onChange={(e) => setFieldValue('appliesTo', e.target.value)}
                                        >
                                            <option value="">-- Select --</option>
                                            <option value="collection">Mid Season Reduction</option>
                                            <option value="products">New Arrivals</option>
                                            <option value="Arrivals">Bestseller</option>
                                        </Field>
                                        <button
                                            type="button"
                                            onClick={() => setShowPopup(true)}
                                            className="w-full text-left bg-white border border-gray-300 rounded-md px-4 py-[12px] text-gray-700 mb-3 hover:bg-gray-50"
                                        >
                                            {values.appliesTo === "collection"
                                                ? selectedCategories.length > 0
                                                    ? `${selectedCategories.length} categories selected`
                                                    : "Select categories"
                                                : selectedProducts.length > 0
                                                    ? `${selectedProducts.length} products selected`
                                                    : "Select products"}
                                        </button>
                                    </div>
                                </div> */}
                            </div>

                            <div className="flex flex-col md:col-span-4 col-span-12 gap-5">
                                <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
                                    <h6 className="text-blackPri font-semibold">Button</h6>
                                    <label className="block mb-2 mt-4 text-grey600 text-[14px] font-semibold">Button Text</label>
                                    <Field
                                        name="buttonText"
                                        className="w-full text-grey600 px-4 py-[10px] border-grey300 border-[1px] rounded-[4px]"
                                        placeholder='About us'
                                    />

                                    <label className="block mb-2 mt-4 text-grey600 text-[14px] font-semibold">Button URL</label>
                                    <Field
                                        name="buttonUrl"
                                        className="w-full text-grey600 px-4 py-[10px] border-grey300 border-[1px] rounded-[4px]"
                                        placeholder='https://truebuymart-admin/'
                                    />

                                    <label className="block mb-2 mt-4 text-grey600 text-[14px] font-semibold">Button Style</label>
                                    <Field
                                        as="select"
                                        name="buttonStyle"
                                        className="w-full px-4 py-[10px] border border-gray-300 rounded-md"
                                    >
                                        <option value="Round">Round</option>
                                        <option value="Square">Square</option>
                                        <option value="Outline">Outline</option>
                                    </Field>
                                </div>
                                <div className="w-full flex justify-end gap-2 mb-2 max-w-lg">
                                    <button type="submit" className="save-button">Save</button>
                                </div>
                            </div>
                        </div>
                    </Form>
                )}
            </Formik>
        </div>
    );
};

export default CarouselSection;
