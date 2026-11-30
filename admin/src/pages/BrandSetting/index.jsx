import { useState, useEffect } from "react";
import MotionComp from "../../sharedComponents/MotionComp";
import BackButton from '../../sharedComponents/BackButton';
import Select from 'react-select';
import { useSetterRow } from "../../hooks/setterRow";
import { useSetter } from "../../hooks/setter";
import { companyDetailsAPI, companyDetailsViewAPI, stateListApi, cityListApi } from "../../constant/url";
import { toast } from "react-toastify";
import { useFormik } from 'formik';
import * as Yup from 'yup';

const BrandSetting = () => {
    const { callSetterRow } = useSetterRow();
    const { callSetter } = useSetter();
    const [companyDetails, setCompanyDetails] = useState({ data: {} });
    const [cityOptions, setCityOptions] = useState([]);
    const [stateOptions, setStateOptions] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        companyDetailsView();
    }, []);

    const companyDetailsView = async () => {
        try {
            setLoading(true);
            const url = `${companyDetailsViewAPI}`;
            const response = await callSetter({ url });
            
            if (response.status) {
                setCompanyDetails(response);
                if (response.data) {
                    // First fetch all states
                    const states = await fetchStates();
                    
                    // Find the matching state from the fetched states
                    const matchedState = states.find(
                        state => state.label === response.data.state
                    );
                    
                    let matchedCity = null;
                    
                    // If state is found, fetch its cities
                    if (matchedState) {
                        const cities = await fetchCities(matchedState.value);
                        const formattedCities = cities.map(city => ({
                            label: city.name,
                            value: city.id,
                        }));
                        
                        // Find the matching city from the fetched cities
                        matchedCity = formattedCities.find(
                            city => city.label === response.data.city
                        );
                    }
                    
                    // Set the form values
                    formik.setValues({
                        brandName: response.data.name || '',
                        panCard: response.data.pan || '',
                        gstin: response.data.gstin || '',
                        email: response.data.email || '',
                        phone: response.data.phone || '',
                        address: response.data.address || '',
                        pincode: response.data.pin || '',
                        state: matchedState || null,
                        city: matchedCity || null,
                    });
                }
            }
        } catch (error) {
            toast.error('Failed to fetch company details');
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchStates = async () => {
        try {
            const response = await callSetter({ url: `${stateListApi}/102`, bodyData: {} });
            const StateData = response.data?.state?.map((state) => ({
                value: state?.id,
                label: state?.name
            })) || [];
            setStateOptions(StateData);
            return StateData;
        } catch (error) {
            console.error("Error fetching states:", error);
            toast.error("Failed to load states");
            return [];
        }
    };

    const fetchCities = async (stateId) => {
        if (!stateId) {
            setCityOptions([]);
            return [];
        }

        try {
            const response = await callSetter({
                url: `${cityListApi}/${stateId}`,
                bodyData: {}
            });
            const cities = response.data?.state || [];
            const formattedCities = cities.map(city => ({
                label: city.name,
                value: city.id,
            }));
            setCityOptions(formattedCities);
            return cities;
        } catch (error) {
            console.error("Error fetching cities:", error);
            setCityOptions([]);
            return [];
        }
    };

    const validationSchema = Yup.object().shape({
        brandName: Yup.string()
            .required('Brand/Company Name is required')
            .max(100, 'Brand/Company Name must be less than 100 characters'),
        panCard: Yup.string()
            .required('PAN Card is required')
            .matches(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, 'Invalid PAN Card format'),
        gstin: Yup.string()
            .required('GST Number is required')
            .matches(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/, 'Invalid GST Number format'),
        email: Yup.string()
            .email('Invalid email address')
            .required('Email is required'),
        phone: Yup.string()
            .required('Contact Number is required')
            .matches(/^[0-9]{10}$/, 'Phone number must be 10 digits'),
        address: Yup.string()
            .required('Address is required'),
        pincode: Yup.string()
            .required('Pincode is required')
            .matches(/^[0-9]{6}$/, 'Pincode must be 6 digits'),
        city: Yup.object()
            .required('City is required'),
        state: Yup.object()
            .required('State is required'),
    });

    const formik = useFormik({
        initialValues: {
            brandName: '',
            panCard: '',
            gstin: '',
            email: '',
            phone: '',
            address: '',
            pincode: '',
            city: null,
            state: null,
        },
        validationSchema,
        enableReinitialize: true,
        onSubmit: async (values) => {
            try {
                const url = companyDetailsAPI;

                const response = await callSetterRow({
                    url,
                    bodyData: {
                        name: values.brandName,
                        gstin: values.gstin,
                        email: values.email,
                        phone: values.phone,
                        address: values.address,
                        pin: values.pincode,
                        pan: values.panCard,
                        cityId: values.city?.value,
                        stateId: values.state?.value
                    },
                });

                if (response.status) {
                    toast.success('Brand/Company details saved successfully!');
                    companyDetailsView();
                } else {
                    toast.error(response.message || 'Failed to save details');
                }

            } catch (error) {
                toast.error('An error occurred while adding the brand/company.');
                console.error('Error:', error);
            }
        },
    });

    useEffect(() => {
        if (formik.values.state?.value) {
            fetchCities(formik.values.state.value).then((cities) => {
                const formattedCities = cities.map((city) => ({
                    label: city.name,
                    value: city.id,
                }));
                setCityOptions(formattedCities);
                // Reset the selected city when state changes
                if (formik.values.city && !formattedCities.some(c => c.value === formik.values.city.value)) {
                    formik.setFieldValue('city', null);
                }
            });
        } else {
            setCityOptions([]);
            formik.setFieldValue('city', null);
        }
    }, [formik.values.state]);

    if (loading) {
        return <div className="w-full py-6 px-6 flex flex-col">Loading...</div>;
    }

    return (
        <div className="w-full py-6 px-6 flex flex-col">
            <div className="w-full flex md:flex-row flex-col justify-between md:items-center mb-6 mt-2 gap-2">
                <MotionComp direction={"left"}>
                    <div className="flex flex-row justify-end align-middle items-center gap-2">
                        <BackButton />
                        <h1 className="text-textPri font-bold text-[18px]">Brand/Company Setting</h1>
                    </div>
                </MotionComp>
            </div>

            <form className="w-full" onSubmit={formik.handleSubmit}>
                <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                    <div className="flex flex-col md:col-span-12 col-span-12 gap-5">
                        <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
                            <div className="flex w-full gap-4">
                                <div className="w-full md:w-1/2">
                                    <label htmlFor="brandName" className="block mb-2 text-grey600 text-[14px]">
                                        Brand/Company Name*
                                    </label>
                                    <input
                                        type="text"
                                        id="brandName"
                                        name="brandName"
                                        maxLength={100}
                                        value={formik.values.brandName}
                                        onChange={formik.handleChange}
                                        onBlur={formik.handleBlur}
                                        placeholder=""
                                        className="w-full text-grey600 px-4 py-[10px] border-grey300 border-[1px] rounded-[4px] placeholder-gray-500 focus:outline-none focus:ring-0 focus:ring-lightBlue"
                                    />
                                    {formik.touched.brandName && formik.errors.brandName ? (
                                        <div className="text-red text-sm mt-1">{formik.errors.brandName}</div>
                                    ) : null}
                                </div>
                                <div className="w-full md:w-1/2">
                                    <label htmlFor="panCard" className="block mb-2 text-grey600 text-[14px]">
                                        Company Pan Card*
                                    </label>
                                    <input
                                        type="text"
                                        id="panCard"
                                        name="panCard"
                                        maxLength={10}
                                        value={formik.values.panCard}
                                        onChange={formik.handleChange}
                                        onBlur={formik.handleBlur}
                                        placeholder=""
                                        className="w-full text-grey600 px-4 py-[10px] border-grey300 border-[1px] rounded-[4px] placeholder-gray-500 focus:outline-none focus:ring-0 focus:ring-lightBlue"
                                    />
                                    {formik.touched.panCard && formik.errors.panCard ? (
                                        <div className="text-red text-sm mt-1">{formik.errors.panCard}</div>
                                    ) : null}
                                </div>
                            </div>
                            <div className="flex w-full gap-4">
                                <div className="w-full md:w-1/3">
                                    <label htmlFor="gstin" className="block mb-2 text-grey600 text-[14px]">
                                        GST Number*
                                    </label>
                                    <input
                                        type="text"
                                        id="gstin"
                                        name="gstin"
                                        maxLength={15}
                                        value={formik.values.gstin}
                                        onChange={formik.handleChange}
                                        onBlur={formik.handleBlur}
                                        placeholder=""
                                        className="w-full text-grey600 px-4 py-[10px] border-grey300 border-[1px] rounded-[4px] placeholder-gray-500 focus:outline-none focus:ring-0 focus:ring-lightBlue"
                                    />
                                    {formik.touched.gstin && formik.errors.gstin ? (
                                        <div className="text-red text-sm mt-1">{formik.errors.gstin}</div>
                                    ) : null}
                                </div>

                                <div className="w-full md:w-1/3">
                                    <label htmlFor="email" className="block mb-2 text-grey600 text-[14px]">
                                        Email*
                                    </label>
                                    <input
                                        type="email"
                                        id="email"
                                        name="email"
                                        value={formik.values.email}
                                        onChange={formik.handleChange}
                                        onBlur={formik.handleBlur}
                                        className="w-full text-grey600 px-4 py-[10px] border-grey300 border-[1px] rounded-[4px] placeholder-gray-500 focus:outline-none focus:ring-0 focus:ring-lightBlue"
                                    />
                                    {formik.touched.email && formik.errors.email ? (
                                        <div className="text-red text-sm mt-1">{formik.errors.email}</div>
                                    ) : null}
                                </div>
                                <div className="w-full md:w-1/3">
                                    <label htmlFor="phone" className="block mb-2 text-grey600 text-[14px]">
                                        Contact Number*
                                    </label>
                                    <input
                                        type="tel"
                                        id="phone"
                                        name="phone"
                                        value={formik.values.phone}
                                        onChange={formik.handleChange}
                                        onBlur={formik.handleBlur}
                                        maxLength={10}
                                        className="w-full text-grey600 px-4 py-[10px] border-grey300 border-[1px] rounded-[4px] placeholder-gray-500 focus:outline-none focus:ring-0 focus:ring-lightBlue"
                                    />
                                    {formik.touched.phone && formik.errors.phone ? (
                                        <div className="text-red text-sm mt-1">{formik.errors.phone}</div>
                                    ) : null}
                                </div>
                            </div>
                        </div>
                        <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
                            <h6 className="text-blackPri">Registered Address</h6>
                            <div className="w-full">
                                <div>
                                    <label className="block text-gray-600 font-medium">Address*</label>
                                    <input
                                        type="text"
                                        id="address"
                                        name="address"
                                        value={formik.values.address}
                                        onChange={formik.handleChange}
                                        onBlur={formik.handleBlur}
                                        className="w-full px-4 py-2 border rounded-xl border-gray-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    />
                                    {formik.touched.address && formik.errors.address ? (
                                        <div className="text-red text-sm mt-1">{formik.errors.address}</div>
                                    ) : null}
                                </div>
                            </div>
                            <div className="flex gap-4">
                                <div className="w-full md:w-1/3">
                                    <label className="block text-gray-600 font-medium">Pincode*</label>
                                    <input
                                        type="text"
                                        id="pincode"
                                        name="pincode"
                                        value={formik.values.pincode}
                                        onChange={formik.handleChange}
                                        onBlur={formik.handleBlur}
                                        maxLength={6}
                                        className="w-full px-4 py-2 border rounded-xl border-gray-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    />
                                    {formik.touched.pincode && formik.errors.pincode ? (
                                        <div className="text-red text-sm mt-1">{formik.errors.pincode}</div>
                                    ) : null}
                                </div>
                                <div className="w-full md:w-1/3">
                                    <label className="block text-gray-600 font-medium mb-1">State*</label>
                                    <Select
                                        id="state"
                                        name="state"
                                        options={stateOptions}
                                        value={formik.values.state}
                                        onChange={(value) => formik.setFieldValue('state', value)}
                                        onBlur={() => formik.setFieldTouched('state', true)}
                                        isSearchable
                                        className="react-select-container"
                                        classNamePrefix="react-select"
                                        placeholder="Select a state"
                                    />
                                    {formik.touched.state && formik.errors.state ? (
                                        <div className="text-red text-sm mt-1">{formik.errors.state}</div>
                                    ) : null}
                                </div>

                                <div className="w-full md:w-1/3">
                                    <label className="block text-gray-600 font-medium mb-1">City*</label>
                                    <Select
                                        id="city"
                                        name="city"
                                        options={cityOptions}
                                        value={formik.values.city}
                                        onChange={(value) => formik.setFieldValue('city', value)}
                                        onBlur={() => formik.setFieldTouched('city', true)}
                                        isSearchable
                                        className="react-select-container"
                                        classNamePrefix="react-select"
                                        placeholder="Select a city"
                                        isDisabled={!formik.values.state}
                                    />
                                    {formik.touched.city && formik.errors.city ? (
                                        <div className="text-red text-sm mt-1">{formik.errors.city}</div>
                                    ) : null}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="w-full pt-5">
                    <div className="w-full mt-4 relative flex justify-end mb-2 float-left">
                        <button
                            type="submit"
                            className="save-button bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline disabled:opacity-50"
                            disabled={formik.isSubmitting}
                        >
                            {formik.isSubmitting ? 'Saving...' : 'Save'}
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default BrandSetting;