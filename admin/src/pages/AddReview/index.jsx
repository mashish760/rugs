import { useState, useEffect } from "react";
import { Formik, Form, Field } from "formik";
import * as Yup from 'yup';
import MotionComp from "../../sharedComponents/MotionComp";
import TextEditor from "../../sharedComponents/TextEditor";
import FileUpload from "../../sharedComponents/FileUpload";
import BackButton from '../../sharedComponents/BackButton';
import ProductSpeciality from "../../sharedComponents/ProductSpeciality";
import StarIcon from '@mui/icons-material/Star';
import { useSetterRow } from '../../hooks/setterRow';
import { Checkbox, FormControlLabel } from "@mui/material";
import { useSetter } from '../../hooks/setter';
import { toast, ToastContainer } from "react-toastify";
import { createCustomerReviewsAPI, updateCustomerReviewsAPI, userListApi } from '../../constant/url';
import { useNavigate, useLocation } from "react-router-dom";
if (typeof branch !== 'undefined' && typeof branch !== 'function') {
  console.error('Branch is not a function or is undefined');
}
// Define validation schema
const reviewSchema = Yup.object().shape({
  productIds: Yup.array()
    .min(1, 'Please select at least one product')
    .required('Products selection is required'),
  review: Yup.string()
    .required('Review is required')
    .min(10, 'Review must be at least 10 characters'),
  rating: Yup.number()
    .required('Rating is required')
    .min(0, 'Rating must be at least 0')
    .max(5, 'Rating cannot be more than 5'),
  customerOption: Yup.string().required('Customer option is required'),
}).test(
  'customer-validation',
  'Customer selection is invalid',
  function(value) {
    if (value.customerOption === 'existing' && !value.selectedCustomerId) {
      return this.createError({
        path: 'selectedCustomerId',
        message: 'Please select a customer',
      });
    }
    if (value.customerOption === 'new' && !value.customerName) {
      return this.createError({
        path: 'customerName',
        message: 'Customer name is required',
      });
    }
    return true;
  }
);

const AddReview = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const customerData = location.state || {};
    const [selectedProducts, setSelectedProducts] = useState([]);
    const [customerReviewsId, setCustomerReviewsId] = useState(0);
    const [mockCustomers, setMockCustomers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const { callSetterRow } = useSetterRow();
    const { callSetter } = useSetter();

    useEffect(() => {
        fetchProductList();
    }, []);

    useEffect(() => {

        if (customerData?.products) {
            const productsData = customerData?.products?.map(product => ({
                id: product?.id,
                name: product?.title,
                file: product?.file,
            }));
            setSelectedProducts(productsData);
        }
    }, [customerData]);

    const fetchProductList = async (params = {}) => {
        try {
            setLoading(true);
            setError(null);
            const { page = 1, limit = 10, search = "", status = "All" } = params;
            const response = await callSetter({
                url: userListApi,
                bodyData: {
                    page,
                    limit,
                    search,
                    status: status === "All" ? "" : status
                },
            });

            if (response?.data?.users) {
                const formattedProducts = response.data.users.map(user => ({
                    id: user?.id,
                    name: `${user?.first_name || ''} ${user?.last_name || ''}`.trim()
                }));
                setMockCustomers(formattedProducts);
            } else {
                setMockCustomers([]);
            }
        } catch (err) {
            console.error("Error fetching product data:", err);
            setError("Error fetching customer data. Please try again later.");
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (values) => {
        try {
            const customerName = values.customerOption === 'existing'
                ? mockCustomers.find(c => c.id === values.selectedCustomerId)?.name
                : values.customerName;
            values.customerName = values.customerOption === 'existing'
                ? ''
                : values.customerName;

            const url = customerData?.id ? updateCustomerReviewsAPI : createCustomerReviewsAPI;

            const requestData = {
                review: values?.review,
                rating: values?.rating,
                id: customerData?.id,
                mediaIds: values?.mediaUpload?.map((media) => media?.id) || [],
                productIds: values?.productIds?.map((product) => product?.id) || [],
                ...(values.customerOption === 'existing'
                    ? { customerId: values.selectedCustomerId }
                    : { customerName })
            };
            console.log(requestData);
            if (customerReviewsId) {
                requestData.id = customerReviewsId;
            }

            const response = await callSetterRow({
                url,
                bodyData: requestData,
            });

            if (response?.status) {
                toast.success(response?.msg);
                setTimeout(() => {
                    navigate("/reviews");
                }, 2000);
            } else {
                toast.error(response?.msg || "Failed to save review");
            }
        } catch (err) {
            console.error("Error submitting review:", err);
            setError("Error submitting review. Please try again.");
            toast.error("Error submitting review. Please try again.");
        }
    };

    const initialValues = {
        customerOption: customerData?.CustomerName ? 'new' : 'existing',
        selectedCustomerId: customerData?.customer?.id || '',
        customerName: customerData?.CustomerName || '',
        review: customerData?.Review || '',
        rating: customerData?.CustomerRating || '',
        mediaUpload: customerData?.media || [],
        productIds: customerData?.products || [],
    };

    return (
        <div className="w-full py-6 px-6 flex flex-col">
            <div className="w-full flex md:flex-row flex-col justify-between md:items-center mb-6 mt-2 gap-2">
                <MotionComp direction="left">
                    <div className="flex flex-row justify-end align-middle items-center gap-2">
                        <BackButton />
                        <h1 className="text-textPri font-bold text-[18px]">
                            {customerData?.id ? "Edit Review" : "Add Review"}
                        </h1>
                    </div>
                </MotionComp>
            </div>

            {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
                    {error}
                </div>
            )}

            {loading ? (
                <div className="flex justify-center items-center py-10">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                </div>
            ) : (
                <Formik
                    initialValues={initialValues}
                    onSubmit={handleSubmit}
                    validationSchema={reviewSchema}
                    validateOnBlur={true}
                    validateOnChange={true}
                >
                    {({ values, setFieldValue, handleChange, handleBlur, errors, touched }) => (
                    <Form>
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                            <div className="flex flex-col md:col-span-8 col-span-12 gap-5">
                                <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
                                    <ProductSpeciality
                                        catId={0}
                                        type="homepage"
                                        selectedProducts={selectedProducts}
                                        onProductChange={(value) => {
                                            setSelectedProducts(value);
                                            setFieldValue("productIds", value);
                                        }}
                                    />
                                    {touched.productIds && errors.productIds && (
                                        <p className="text-red text-sm">{errors.productIds}</p>
                                    )}

                                    <div className="w-full">
                                        <label htmlFor="review" className="block mb-2 text-grey600 text-[14px] font-semibold">
                                            Add Review
                                        </label>
                                        <TextEditor
                                            value={values.review}
                                            setValue={(val) => setFieldValue("review", val)}
                                            onBlur={() => setFieldValue("review", values.review)}
                                        />
                                        {touched.review && errors.review && (
                                            <p className="text-red text-sm">{errors.review}</p>
                                        )}
                                    </div>

                                    <div className="w-full">
                                        <label htmlFor="media" className="block mb-2 text-grey600 text-[14px] font-semibold">
                                            Media
                                        </label>
                                        <FileUpload
                                            multiple
                                            showPreview
                                            onFileSelect={(files) => setFieldValue("mediaUpload", files)}
                                            file={values.mediaUpload}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-col md:col-span-4 col-span-12 gap-5">
                                <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
                                    <div className="w-full">
                                        <div className="flex items-center gap-4 mb-4">
                                            <FormControlLabel
                                                control={
                                                    <Checkbox
                                                        checked={values.customerOption === 'existing'}
                                                        onChange={() => {
                                                            setFieldValue('customerOption', 'existing');
                                                            setFieldValue('customerName', '');
                                                        }}
                                                    />
                                                }
                                                label="Select existing customer"
                                            />
                                            <FormControlLabel
                                                control={
                                                    <Checkbox
                                                        checked={values.customerOption === 'new'}
                                                        onChange={() => {
                                                            setFieldValue('customerOption', 'new');
                                                            setFieldValue('selectedCustomerId', '');
                                                        }}
                                                    />
                                                }
                                                label="Enter new customer"
                                            />
                                        </div>

                                        {values.customerOption === 'existing' ? (
                                            <div className="mb-4">
                                                <label className="block mb-2 text-grey600 text-[14px] font-semibold">
                                                    Select Customer
                                                </label>
                                                <select
                                                    name="selectedCustomerId"
                                                    value={values.selectedCustomerId}
                                                    onChange={handleChange}
                                                    onBlur={handleBlur}
                                                    className="w-full text-grey600 px-4 py-[10px] border-grey300 border-[1px] rounded-[4px] placeholder-gray-500 focus:outline-none"
                                                >
                                                    <option value="">Select a customer</option>
                                                    {mockCustomers.map(customer => (
                                                        <option key={customer.id} value={customer.id}>
                                                            {customer.name}
                                                        </option>
                                                    ))}
                                                </select>
                                                {touched.selectedCustomerId && errors.selectedCustomerId && (
                                                    <p className="text-red text-sm">{errors.selectedCustomerId}</p>
                                                )}
                                            </div>
                                        ) : (
                                            <div className="mb-4">
                                                <label htmlFor="customerName" className="block mb-2 text-grey600 text-[14px] font-semibold">
                                                    Customer Name
                                                </label>
                                                <Field
                                                    name="customerName"
                                                    type="text"
                                                    maxLength={100}
                                                    placeholder="Enter customer name"
                                                    className="w-full text-grey600 px-4 py-[10px] border-grey300 border-[1px] rounded-[4px] placeholder-gray-500 focus:outline-none"
                                                />
                                                {touched.customerName && errors.customerName && (
                                                    <p className="text-red text-sm">{errors.customerName}</p>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
                                    <h6 className="text-grey600 text-[14px] font-semibold">Rating</h6>
                                    <div className="flex items-center gap-2">
                                        <Field
                                            type="number"
                                            name="rating"
                                            min="0"
                                            max="5"
                                            step="0.5"
                                            placeholder="Enter rating (0-5)"
                                            className="w-full text-grey600 px-4 py-[10px] border-grey300 border-[1px] rounded-[4px] placeholder-gray-500 focus:outline-none"
                                        />
                                        <div className="flex">
                                            {[1, 2, 3, 4, 5].map((star) => {
                                                const rating = parseFloat(values.rating) || 0;
                                                const isFilled = rating >= star;
                                                const isHalfFilled = rating >= star - 0.5 && rating < star;

                                                return (
                                                    <div key={star} className="relative">
                                                        <StarIcon sx={{ color: isFilled ? "#FCD53F" : "#D1D5DB" }} />
                                                        {isHalfFilled && (
                                                            <div className="absolute inset-0 overflow-hidden" style={{ width: "50%" }}>
                                                                <StarIcon sx={{ color: "#FCD53F" }} />
                                                            </div>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                    {touched.rating && errors.rating && (
                                        <p className="text-red text-sm">{errors.rating}</p>
                                    )}
                                </div>

                                <div className="w-full flex justify-end mb-2 max-w-lg">
                                    <button
                                        type="submit"
                                        className="save-button bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-4 rounded"
                                    >
                                        {customerData?.id ? "Update" : "Save"}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </Form>
                )}
            </Formik>)}
        </div>
        
    );
};

export default AddReview;