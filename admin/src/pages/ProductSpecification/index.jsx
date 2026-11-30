import { useEffect, useState, useCallback } from "react";
import { useFormik } from "formik";
import { useNavigate, useLocation } from "react-router-dom";

import MotionComp from "../../sharedComponents/MotionComp";
import TextEditor from "../../sharedComponents/TextEditor";
import BackButton from "../../sharedComponents/BackButton";
import ProductSpeciality from "../../sharedComponents/ProductSpeciality";
import FileUpload from "../../sharedComponents/FileUpload";
import CategorySection from "../../pages/CategorySection";
import { createFeatureApi, updateFeatureApi } from "../../constant/url";
import { useSetterRow } from "../../hooks/setterRow";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
const ProductSpecification = () => {
    const location = useLocation();
    const { callSetterRow } = useSetterRow();
    const customerData = location?.state || {};
    const navigate = useNavigate();
    // Initialize with default empty speciality if no data exists
    const initialSpecialities = customerData?.data?.length > 0
        ? customerData.data.map(item => ({
            id: item.id || Date.now(),
            title: item.title || "",
            description: item.description || "",
            imageId: item.imageId || null,
        }))
        : [{
            id: Date.now(),
            title: "",
            description: "",
            imageId: null,
        }];

    const [categoryData, setCategoryData] = useState(customerData?.categoryData || []);
    const [category, setCategory] = useState(customerData?.categoryData?.[0]?.id || 0);
    const [selectedProducts, setSelectedProducts] = useState(customerData?.selectedProducts || []);
    const [specialities, setSpecialities] = useState(initialSpecialities);

    const formik = useFormik({
        initialValues: {
            categoryId: customerData?.categoryData || [],
            productIds: customerData?.selectedProducts || [],
            data: initialSpecialities,
        },
        onSubmit: async (values) => {
            let catId = values?.categoryId.map(categoryId => categoryId?.id);
            const cleanedData = values?.data?.map(item => ({
                ...item,
                imageId: item.imageId?.id || null,
            }));
            const bodyData = {
                categoryId: catId[0],
                data: JSON.stringify(cleanedData),
                productIds: values?.productIds.map(productId => productId?.id)
            };
            const isEdit = !!customerData?.id;
            // isEdit?{...bodyData,id:customerData?.id}:bodyData;
            const finalBodyData = isEdit ? { ...bodyData, id: customerData.id } : bodyData;
            const url = isEdit ? `${updateFeatureApi}` : createFeatureApi;
            const response = await callSetterRow({
                url,
                bodyData: finalBodyData,
            });
            if (response?.status) {
                toast.success(response?.msg);
                setTimeout(() => {
                    navigate("/product-speciality");
                }, 2000);
            }
            console.log(response, "API Response");
        },
    });

    useEffect(() => {
        if (customerData && Object.keys(customerData).length > 0) {
            // Editing existing data or initializing with default
            const initialData = customerData.data?.length > 0
                ? customerData.data.map(item => ({
                    id: item.id || Date.now(),
                    title: item.title || "",
                    description: item.description || "",
                    imageId: item.imageId || null,
                }))
                : [{
                    id: Date.now(),
                    title: "",
                    description: "",
                    imageId: null,
                }];

            formik.setValues({
                categoryId: customerData.categoryData || [],
                productIds: customerData.selectedProducts || [],
                data: initialData,
            });
            setSpecialities(initialData);
        }
    }, [customerData]);

    const handleAddSpeciality = useCallback(() => {
        if (specialities.length >= 5) {
            alert("You can only add up to 5 specialities.");
            return;
        }

        const newSpeciality = {
            id: Date.now(),
            title: "",
            description: "",
            imageId: null,
        };

        const updated = [...specialities, newSpeciality];
        setSpecialities(updated);
        formik.setFieldValue("data", updated);
    }, [specialities, formik]);

    const updateSpeciality = useCallback((id, field, value) => {
        setSpecialities(prev => {
            const updated = prev.map(item =>
                item.id === id ? { ...item, [field]: value } : item
            );
            const existingItem = prev.find(item => item.id === id);
            if (!existingItem || existingItem[field] !== value) {
                formik.setFieldValue("data", updated);
            }
            return updated;
        });
    }, [formik]);

    const handleFileUpload = useCallback((id, files) => {
        setSpecialities(prev => {
            const updated = prev.map(item =>
                item.id === id ? { ...item, imageId: files } : item
            );
            formik.setFieldValue("data", updated);
            return updated;
        });
    }, [formik]);

    const handleDescriptionChange = useCallback((id, value) => {
        setSpecialities(prev => {
            const existingItem = prev.find(item => item.id === id);
            if (!existingItem || existingItem.description !== value) {
                const updated = prev.map(item =>
                    item.id === id ? { ...item, description: value } : item
                );
                formik.setFieldValue("data", updated);
                return updated;
            }
            return prev;
        });
    }, [formik]);

    const handleRemoveSpeciality = useCallback((id) => {
        if (specialities.length <= 1) {
            alert("You must have at least one speciality.");
            return;
        }

        const updated = specialities.filter(item => item.id !== id);
        setSpecialities(updated);
        formik.setFieldValue("data", updated);
    }, [specialities, formik]);

    return (

        <form onSubmit={formik.handleSubmit} className="w-full py-6 px-6 flex flex-col">
            <div className="w-full flex md:flex-row flex-col justify-between md:items-center mb-6 mt-2 gap-2">
                <MotionComp direction="left">
                    <div className="flex flex-row justify-end items-center gap-2">
                        <BackButton />
                        <h1 className="text-textPri font-bold text-[18px]">
                            {customerData?.id ? "Edit" : "Add"} Product Speciality
                        </h1>
                    </div>
                </MotionComp>
            </div>

            <div className="flex flex-col gap-6">
                <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
                    <div className="w-full flex md:flex-row flex-col gap-4">
                        <div className="md:w-1/2 w-full">
                            <label htmlFor="productInput" className="block mb-2 text-grey600 text-[14px] font-semibold">
                                Select Category
                            </label>
                            <CategorySection
                                onVariantsChange={(value) => {
                                    setCategoryData(value);
                                    setCategory(value[0]?.id)
                                    formik.setFieldValue("categoryId", value);
                                }}
                                selectedCategories={customerData?.categoryData}
                                flag={"both"}
                            />
                        </div>
                        <div className="md:w-1/2 w-full">
                            <ProductSpeciality
                                catId={category}
                                selectedProducts={customerData?.selectedProducts}
                                onProductChange={(value) => {
                                    setSelectedProducts(value);
                                    formik.setFieldValue("productIds", value);
                                }}
                            />
                        </div>
                    </div>

                    {specialities.map((spec, index) => (
                        <div key={spec.id} className="relative border-b border-gray-200 pb-4 mb-4">
                            <div className="flex justify-between items-center">
                                <h6 className="text-grey600 mt-2 mb-2 text-[14px] font-semibold">
                                    Product Speciality {index + 1}
                                </h6>
                                {specialities.length > 1 && (
                                    <button
                                        type="button"
                                        onClick={() => handleRemoveSpeciality(spec.id)}
                                        className="text-red-500 text-sm"
                                    >
                                        Remove
                                    </button>
                                )}
                            </div>

                            <div className="mb-4">
                                <label htmlFor={`title-${spec.id}`} className="text-grey600 text-[14px] font-semibold mb-2 block">
                                    Title
                                </label>
                                <input
                                    type="text"
                                    id={`title-${spec.id}`}
                                    value={spec.title}
                                    maxLength={100}
                                    onChange={(e) => updateSpeciality(spec.id, "title", e.target.value)}
                                    onBlur={() => formik.setFieldTouched(`data[${index}].title`, true)}
                                    className="w-full text-grey600 px-4 py-[10px] border-grey300 border-[1px] rounded-[4px] focus:outline-none"
                                />
                            </div>

                            <div className="mb-4">
                                <label className="text-grey600 text-[14px] font-semibold mb-2 block">Description</label>
                                <TextEditor
                                    value={spec.description}
                                    setValue={(val) => handleDescriptionChange(spec.id, val)}
                                    onBlur={() => formik.setFieldTouched(`data[${index}].description`, true)}
                                />
                            </div>

                            <div className="mb-4">
                                <label className="text-grey600 text-[14px] font-semibold mb-2 block">Media</label>
                                <FileUpload
                                    onFileSelect={(files) => handleFileUpload(spec.id, files)}
                                    file={spec.imageId}
                                    multiple={false}
                                    showPreview={true}
                                />
                            </div>
                        </div>
                    ))}

                    <button
                        type="button"
                        onClick={handleAddSpeciality}
                        disabled={specialities.length >= 5}
                        className="black-button text-white px-4 py-2 rounded-md self-start disabled:opacity-50"
                    >
                        + Add Speciality
                    </button>

                    <div className="w-full flex justify-end mb-2">
                        <button type="submit" className="save-button">
                            {customerData?.id ? "Update" : "Save"}
                        </button>
                    </div>
                </div>
            </div>
        </form>
    );
};

export default ProductSpecification;