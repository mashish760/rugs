import { useState, useEffect } from "react";
import MotionComp from "../../sharedComponents/MotionComp";
import { useNavigate, useLocation } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useSetterRow } from "../../hooks/setterRow";
import { useSetter } from "../../hooks/setter";
import { returnSettingsAPI, returnSettingsViewAPI } from "../../constant/url";
import { toast } from "react-toastify";

const ReturnDeliverySetting = () => {
    const location = useLocation();
    const { callSetterRow } = useSetterRow();
    const { callSetter } = useSetter();
    const [returnSettings, setReturnSettings] = useState({ data: {} });
    const [loading, setLoading] = useState(true);
    
    useEffect(() => {
        returnSettingsView();
    }, []);

    const returnSettingsView = async () => {
        try {
            setLoading(true);
            const url = `${returnSettingsViewAPI}`;
            const response = await callSetter({ url });
            if (response.status) {
                setReturnSettings(response);
                // Initialize form values if data exists
                console.log(response.data)
                if (response.data) {
                    formik.setValues({
                        returnWindowDays: response.data.return_window || '',
                        refundDaysAfterApproval: response.data.max_days_for_refund || '',
                        imageRequired: response.data.upload_image_required ? true : false,
                        returnPickupEnabled: response.data.return_pickup_enabled ? true : false,
                        allowReturnForCOD: response.data.allow_return_for_cod ? true : false,
                        refundType: (response.data.refund_to_wallet && response.data.refund_to_original_source) ? ['Original Source', 'Wallet'] : response.data.refund_to_original_source ? ['Original Source'] : response.data.refund_to_wallet ? ['Wallet'] : false,
                        ownSourceRefund: false,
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
    const [isSubmitting, setIsSubmitting] = useState(false);
    const MAX_FIELDS = 5;

    // Validation schema
    const validationSchema = Yup.object().shape({
        returnWindowDays: Yup.number()
            .required("Return window is required")
            .positive("Must be a positive number")
            .integer("Must be an integer"),
        refundDaysAfterApproval: Yup.number()
            .required("Refund days is required")
            .positive("Must be a positive number")
            .integer("Must be an integer"),

        imageRequired: Yup.boolean(),
        returnPickupEnabled: Yup.boolean(),
        allowReturnForCOD: Yup.boolean(),
        refundType: Yup.array(),
        ownSourceRefund: Yup.boolean()
    });

    // Formik hook
    const formik = useFormik({
        initialValues: {
            returnReasons: [""],
            refundToOptions: [""],
            returnWindowDays: "",
            refundDaysAfterApproval: "",
            imageRequired: false,
            returnPickupEnabled: false,
            allowReturnForCOD: false,
            refundType: ['Wallet'],
            ownSourceRefund: false
        },
        validationSchema,
        onSubmit: async (values) => {
            setIsSubmitting(true);
            try {
                const url = returnSettingsAPI;

                const response = await callSetterRow({
                    url,
                    bodyData: {
                        return_window: values?.returnWindowDays,
                        max_days_for_refund: values?.refundDaysAfterApproval,
                        upload_image_required: values?.imageRequired,
                        return_pickup_enabled: values?.returnPickupEnabled,
                        allow_return_for_cod: values?.allowReturnForCOD,
                        refund_to: values?.refundType
                    },
                });

                if (response.status) {
                    toast.success('Brand/Company details saved successfully!');
                    returnSettingsView(); // Refresh the data
                }
            } catch (error) {
                toast.error(error.message || "Failed to save settings");
            } finally {
                setIsSubmitting(false);
            }
        }
    });

    return (
        <div className="w-full py-6 px-6 flex flex-col">
            <div className="w-full flex md:flex-row flex-col justify-between md:items-center mb-6 mt-2 gap-2">
                <MotionComp direction={"left"}>
                    <div className="flex flex-row justify-end align-middle items-center gap-2">
                        <h1 className="text-textPri font-bold text-[18px]">
                            Return/Refund/Delivery Setting
                        </h1>
                    </div>
                </MotionComp>
            </div>

            <form onSubmit={formik.handleSubmit}>
                <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                    <div className="flex flex-col md:col-span-12 col-span-12 gap-5">
                        <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
                            <div className="flex items-center justify-between">
                                <div className="flex w-full flex-col">
                                    <label htmlFor="returnWindowDays" className="w-full md:w-[30%] mb-2 text-grey600 text-[14px] font-semibold">
                                        Return Window (in Days):
                                    </label>
                                    <div className="w-full md:w-[60%]">
                                        <input
                                            type="number"
                                            id="returnWindowDays"
                                            name="returnWindowDays"
                                            value={formik.values.returnWindowDays}
                                            onChange={formik.handleChange}
                                            onBlur={formik.handleBlur}
                                            className={`text-grey600 w-full px-4 py-[10px] border-grey300 border-[1px] rounded-[6px] placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-lightBlue ${formik.touched.returnWindowDays && formik.errors.returnWindowDays ? 'border-red' : ''}`}
                                            min="1"
                                        />
                                        {formik.touched.returnWindowDays && formik.errors.returnWindowDays && (
                                            <p className="text-red text-sm mt-1">{formik.errors.returnWindowDays}</p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="flex gap-6 items-center justify-between">
                                <div className="flex w-full flex-col">
                                    <label htmlFor="refundDaysAfterApproval" className="w-full md:w-[30%] mb-2 text-grey600 text-[14px] font-semibold">
                                        Max Days for Refund After Approval:
                                    </label>
                                    <div className="w-full md:w-[60%]">
                                        <input
                                            type="number"
                                            id="refundDaysAfterApproval"
                                            name="refundDaysAfterApproval"
                                            value={formik.values.refundDaysAfterApproval}
                                            onChange={formik.handleChange}
                                            onBlur={formik.handleBlur}
                                            className={`text-grey600 w-full px-4 py-[10px] border-grey300 border-[1px] rounded-[6px] placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-lightBlue ${formik.touched.refundDaysAfterApproval && formik.errors.refundDaysAfterApproval ? 'border-red' : ''}`}
                                            min="1"
                                        />
                                        {formik.touched.refundDaysAfterApproval && formik.errors.refundDaysAfterApproval && (
                                            <p className="text-red text-sm mt-1">{formik.errors.refundDaysAfterApproval}</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                            <div className="flex gap-6 items-start justify-between w-full">
                                <label className="md:w-[30%] text-grey600 text-[14px] font-semibold mt-2">
                                    Refund To:
                                </label>
                                <div className="flex flex-col w-full md:w-[100%]">
                                    <div className="flex items-center flex-wrap">
                                        <div className="w-full md:w-1/3 flex items-center gap-2">
                                            <label className="inline-flex relative items-center cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    className="sr-only peer"
                                                    checked={formik.values.refundType?.includes('Wallet')}
                                                    onChange={() => {
                                                        if (formik.values.refundType?.includes('Wallet') ? formik.values.refundType?.includes('Original Source') : true) {
                                                            formik.setFieldValue("refundType",
                                                                formik.values.refundType?.includes('Wallet') ? formik.values.refundType?.filter((el) => {
                                                                    return el != 'Wallet'
                                                                }) : [...(formik.values.refundType), 'Wallet']
                                                            )
                                                        }
                                                        else {
                                                            toast.error('Atleast one refund type should remain selected');
                                                        }
                                                    }
                                                    }
                                                />
                                                <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:bg-[#affebf] after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full peer-checked:after:border-white" />
                                            </label>
                                            <span className="text-grey600 text-[14px] font-semibold">In Wallet</span>
                                        </div>

                                        <div className="w-full md:w-1/3 flex items-center gap-2">
                                            <label className="inline-flex relative items-center cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    className="sr-only peer"
                                                    checked={formik.values.refundType?.includes('Original Source')}
                                                    onChange={() => {
                                                        if (formik.values.refundType?.includes('Original Source') ? formik.values.refundType?.includes('Wallet') : true) {
                                                            formik.setFieldValue("refundType",
                                                                formik.values.refundType?.includes('Original Source') ? formik.values.refundType?.filter((el) => {
                                                                    return el != 'Original Source'
                                                                }) : [...(formik.values.refundType), 'Original Source']
                                                            )
                                                        }
                                                        else {
                                                            toast.error('Atleast one refund type should remain selected');
                                                        }
                                                    }
                                                    }
                                                // checked={formik.values.ownSourceRefund}
                                                // onChange={() => formik.setFieldValue("ownSourceRefund", !formik.values.ownSourceRefund)}
                                                />
                                                <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:bg-[#affebf] after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full peer-checked:after:border-white" />
                                            </label>
                                            <span className="text-grey600 text-[14px] font-semibold">Original Source</span>
                                        </div>
                                    </div>
                                    {formik.touched.refundToOptions && formik.errors.refundToOptions && (
                                        <p className="text-red text-sm mt-1">{formik.errors.refundToOptions}</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-6">
                            <div className="flex items-center gap-6 flex-wrap">
                                <div className="w-full md:w-1/3 flex items-center gap-2">
                                    <label className="inline-flex relative items-center cursor-pointer">
                                        <input
                                            type="checkbox"
                                            className="sr-only peer"
                                            checked={formik.values.imageRequired}
                                            onChange={() => formik.setFieldValue("imageRequired", !formik.values.imageRequired)}
                                        />
                                        <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:bg-[#affebf] after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full peer-checked:after:border-white" />
                                    </label>
                                    <span className="text-grey600 text-[14px] font-semibold">Upload Image Required</span>
                                </div>

                                <div className="w-full md:w-1/3 flex items-center gap-2">
                                    <label className="inline-flex relative items-center cursor-pointer">
                                        <input
                                            type="checkbox"
                                            className="sr-only peer"
                                            checked={formik.values.returnPickupEnabled}
                                            onChange={() => formik.setFieldValue("returnPickupEnabled", !formik.values.returnPickupEnabled)}
                                        />
                                        <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:bg-[#affebf] after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full peer-checked:after:border-white" />
                                    </label>
                                    <span className="text-grey600 text-[14px] font-semibold">Return Pickup Enabled</span>
                                </div>

                                <div className="w-full md:w-1/3 flex items-center gap-2">
                                    <label className="inline-flex relative items-center cursor-pointer">
                                        <input
                                            type="checkbox"
                                            className="sr-only peer"
                                            checked={formik.values.allowReturnForCOD}
                                            onChange={() => formik.setFieldValue("allowReturnForCOD", !formik.values.allowReturnForCOD)}
                                        />
                                        <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:bg-[#affebf] after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full peer-checked:after:border-white" />
                                    </label>
                                    <span className="text-grey600 text-[14px] font-semibold">Allow Return for COD Orders</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mt-6 flex justify-end">
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="black-button  disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isSubmitting ? 'Saving...' : 'Save Settings'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default ReturnDeliverySetting;