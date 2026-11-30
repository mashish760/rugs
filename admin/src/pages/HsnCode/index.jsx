 
import React, { useEffect, useState } from "react";
import { useFormik } from "formik";
import { useSelector } from "react-redux";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import MotionComp from "../../sharedComponents/MotionComp";
import BackButton from "../../sharedComponents/BackButton";
import HnscodeTable from "../../components/HnscodeTable";
import { useSetterRow } from "../../hooks/setterRow";
import { useSetter } from "../../hooks/setter";
import { hsnCodeListAPI, createHsnCodeApi, updateHsnCodeApi } from "../../constant/url";

const HsnCode = () => {
  const { callSetterRow } = useSetterRow();
  const { callSetter } = useSetter();

  const [rows, setRows] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [editingHsnCode, setEditingHsnCode] = useState(null);

  const fetchData = async () => {
    try {
      const response = await callSetter({ url: hsnCodeListAPI, bodyData: {} });
      const formattedData = response.data?.hsnCodes?.map(hsnCode => ({
        id: hsnCode?.id,
        name: hsnCode?.code,
        status: hsnCode?.status
      })) || [];

      setRows(formattedData);
      setTotalCount(response.data?.hsnCodes?.length || 0);
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("Failed to fetch HSN code data.");
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      code: editingHsnCode?.name || "",
      id: editingHsnCode?.id || null,
    },
    validate: (values) => {
      const errors = {};
      if (!values.code) {
        errors.code = "HSN code is required";
      } else if (!/^\d{4,8}$/.test(values.code)) {
        errors.code = "HSN code must be a number with 4 to 8 digits";
      }
      return errors;
    },
    onSubmit: async (values, { resetForm }) => {
      const isEdit = !!values.id;
      const url = isEdit ? updateHsnCodeApi : createHsnCodeApi;

      try {
        const bodyData = { ...values };
        if (!isEdit) delete bodyData.id;

        const response = await callSetterRow({ url, bodyData });

        if (response.status || (isEdit && response.ok)) {
          toast.success(response?.msg || "Success");
          if (!isEdit) resetForm();
          setEditingHsnCode(null);
          await fetchData();
        } else {
          toast.error("Failed to save HSN code.");
        }
      } catch (err) {
        console.error(err);
        toast.error("Error occurred while saving HSN code.");
      }
    },
  });

  const handleEditHsnCode = (hsnCode) => {
    setEditingHsnCode(hsnCode);
  };

  return (
    <div className="p-4">
      <form onSubmit={formik.handleSubmit}>
        <div className="bg-[#F1F1F1] py-6 px-6 flex flex-col">
          <div className="w-full flex md:flex-row flex-col justify-between md:items-center mb-6 mt-2 gap-2">
            <MotionComp direction="left">
              <div className="flex flex-row items-center gap-2">
                <BackButton />
                <h1 className="text-textPri font-bold text-[18px]">HSN Code</h1>
              </div>
            </MotionComp>
          </div>

          <div className="flex flex-col md:flex-row gap-8 p-4">
            {/* Table Section */}
            <div className="w-full md:w-full lg:w-[60%] bg-white rounded-lg shadow p-4">
              <HnscodeTable
                totalCount={totalCount}
                setTotalCount={setTotalCount}
                rows={rows}
                onEditHnsCode={handleEditHsnCode}
                fetchData={fetchData}
              />
            </div>

            {/* Form Section */}
            <div className="w-full md:w-full lg:w-[38%] bg-white rounded-lg shadow p-4">
              <h1 className="text-textPri font-bold text-[18px] mb-6">
                {editingHsnCode?.id ? "Update" : "Add"} HSN Code
              </h1>

              <label className="text-textPri font-bold text-[14px] mb-2">HSN Code</label>
              <input
                className="appearance-none mt-2 block w-full text-gray-700 border border-[#CFCFD0] rounded py-3 px-3 leading-tight focus:outline-none"
                type="text"
                placeholder="Enter Code"
                name="code"
                value={formik.values.code}
                onChange={formik.handleChange}
                required
              />
              {formik.touched.code && formik.errors.code && (
                <p className="text-red text-sm mt-1">{formik.errors.code}</p>
              )}

              <div className="w-full mt-6 flex justify-end">
                <button
                  type="button"
                  className="black-button me-2"
                  onClick={() => {
                    formik.resetForm();
                    setEditingHsnCode(null);
                  }}
                >
                  Reset
                </button>
                <button type="submit" className="black-button">
                  {editingHsnCode?.id ? "Update" : "Save"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default HsnCode;
