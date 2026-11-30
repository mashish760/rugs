import MotionComp from "../../sharedComponents/MotionComp";
import { useNavigate } from "react-router-dom";
import React, { useEffect, useState } from "react";
import LevelManagementTable from "../../components/LevelManagementTable";
import { useFormik } from "formik";
import { useSetterRow } from "../../hooks/setterRow";
import { levelManagementCreateApi, updateLevelManagementApi, levelManagementListApi } from "../../constant/url";
import { useSetter } from "../../hooks/setter";
import { useSelector } from 'react-redux';
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
const LevelManagement = () => {
    const { callSetterRow } = useSetterRow();
    const { callSetter } = useSetter();
    const navigate = useNavigate();
    const [totalCount, setTotalCount] = useState(0);
    const [rows, setRows] = useState([]);
    const [getAttributesData, setGetAttributesData] = useState(null);

    const state = useSelector(state => state);
    const attributesData = state?.tags?.data;
    useEffect(() => {
        if (attributesData) {
            setGetAttributesData(attributesData);
        }
        fetchData();
    }, [attributesData]);
    const fetchData = async (params = {}) => {
        try {
            const { page = 1, limit = 10, search = "" } = params;
            const response = await callSetter({
                url: levelManagementListApi,
                bodyData: {
                    page,
                    limit,
                    search,
                },
            });
            const formattedData = response.data.levelManagements.map((levelManagement) => ({
                id: levelManagement?.id,
                levelManagements: levelManagement?.name,
            }));
            setRows(formattedData);
            setTotalCount(response?.data?.totalRecords);
        } catch (error) {
            console.error("Error fetching data:", error);
        }
    };

    const formik = useFormik({
        initialValues: {
            name: getAttributesData?.levelManagements || "",
            id: getAttributesData?.id || "",
        },
        validate: values => {
            const errors = {};
            if (!values.name) {
                errors.name = 'Name is required';
            } else if (values.name.length > 50) {
                errors.name = 'Cannot exceed 50 characters';
            }
            return errors;
        },
        enableReinitialize: true,
        onSubmit: async (values, { resetForm, setSubmitting }) => {
            const isEdit = !!values?.id;
            const url = isEdit ? `${updateLevelManagementApi}/${values?.id}` : levelManagementCreateApi;
            delete values?.id
            const response = await callSetterRow({
                url,
                bodyData: values,
            });
            if (response.status || (isEdit && response.ok)) {
                toast.success(`Attributes ${isEdit ? "updated" : "saved"} successfully!`);
                if (!isEdit) resetForm();
                fetchData();
            } else {
                toast.error(response.message || "Failed to create attribute");
            }
        },
    });

    return (
        <div className="p-4">

            <form onSubmit={formik.handleSubmit}>
                <div className="bg-[#F1F1F1] flex flex-col">
                    <div className="w-full flex md:flex-row flex-col justify-between md:items-center mb-6 mt-2 gap-2">
                        <MotionComp
                            direction={"left"}
                            className="text-textPri font-bold text-[18px]"
                        >
                            <div className="flex flex-row justify-end align-middle items-center gap-2">
                                <h1 className="text-textPri font-bold text-[18px]">Level Management</h1>
                            </div>
                        </MotionComp>
                    </div>

                    <div className="flex flex-col md:flex-row gap-8 p-4">
                        {/* Table Section */}
                        <div className="w-full md:w-full lg:w-[60%] bg-white rounded-lg shadow p-4">
                            <LevelManagementTable
                                totalCount={totalCount}
                                setTotalCount={setTotalCount}
                                rows={rows}
                                fetchData={fetchData}
                            />
                        </div>

                        {/* Form Section */}
                        <div className="w-full md:w-full lg:w-[38%] h-[35%] bg-white rounded-lg shadow p-4">
                            <h1 className="text-textPri font-bold text-[18px] mb-6">
                                {getAttributesData?.levelManagements ? "Edit Level" : "Create Level"}
                            </h1>
                            <input
                                className={`appearance-none mt-4 block w-full text-gray-700 border ${formik.errors.name && formik.touched.name ? 'border-red-500' : 'border-[#CFCFD0]'} rounded py-3 px-3 leading-tight focus:outline-none focus:bg-white`}
                                type="text"
                                placeholder="Enter Level name"
                                value={formik.values.name}
                                name="name"
                                onChange={formik.handleChange}
                                onBlur={formik.handleBlur}
                            />
                            {formik.errors.name && formik.touched.name && (
                                <p className="text-red-500 text-xs italic">{formik.errors.name}</p>
                            )}
                            <div className="w-full mt-4 flex justify-end relative ms-4 mb-2 px-3 max-w-lg">
                                <button
                                    type="submit"
                                    className="black-button"
                                    disabled={formik.isSubmitting}
                                >
                                    {formik.isSubmitting ? "Processing..." : attributesData?.levelManagements ? "Update" : "Save"}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default LevelManagement;
