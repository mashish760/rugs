 
import React, { useEffect, useState } from "react";
import { useFormik } from "formik";
import { useSelector } from "react-redux";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import MotionComp from "../../sharedComponents/MotionComp";
import BackButton from "../../sharedComponents/BackButton";
import PaymentMethodTable from "../../components/PaymentMethodTable";
import { useSetterRow } from "../../hooks/setterRow";
import { useSetter } from "../../hooks/setter";
import { paymentMethodsAPI, updatePaymentMethodApi, createPaymentMethodApi } from "../../constant/url";

const PaymentMethod = () => {
  const { callSetterRow } = useSetterRow();
  const { callSetter } = useSetter();

  const [rows, setRows] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState(null); // Optional for edit
  const [editingPaymentMethod, setEditingPaymentMethod] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const state = useSelector(state => state);
  const attributesData = state?.tags?.data;

  const fetchData = async () => {
    try {
      const response = await callSetter({ url: paymentMethodsAPI, bodyData: {} });
      const formattedData = response.data.map(paymentMethod => ({
        id: paymentMethod?.id,
        name: paymentMethod?.name,
      }));
      setRows(formattedData);
      setTotalCount(formattedData.count);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  useEffect(() => {
    if (attributesData) {
      setSelectedPaymentMethod(attributesData);
    }
    fetchData();
  }, [attributesData]);

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      name: editingPaymentMethod?.name || "",
      id: editingPaymentMethod?.id || null,
    },
    onSubmit: async (values, { resetForm }) => {
      const isEdit = !!values.id;
      const url = isEdit ? updatePaymentMethodApi : createPaymentMethodApi;

      try {
        const bodyData = { ...values };
        if (!isEdit) delete bodyData.id;

        const response = await callSetterRow({ url, bodyData });

        if (response.status || (isEdit && response.ok)) {
          toast.success(response?.msg);
          if (!isEdit) resetForm();
          fetchData();
        } 
      } catch (err) {
        toast.error("Error occurred while saving paymentMethod");
      }
    },
  });
  const handleEditPaymentMethod = (paymentMethod) => {
    console.log(paymentMethod, "&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&77")
    setEditingPaymentMethod(paymentMethod);
    setIsFormOpen(true);
  };
  return (
    <div className="p-4">
      <form onSubmit={formik.handleSubmit}>
        <div className="bg-[#F1F1F1] py-6 px-6 flex flex-col">
          <div className="w-full flex md:flex-row flex-col justify-between md:items-center mb-6 mt-2 gap-2">
            <MotionComp direction="left">
              <div className="flex flex-row items-center gap-2">
                <BackButton />
                <h1 className="text-textPri font-bold text-[18px]">Payment Method</h1>
              </div>
            </MotionComp>
          </div>

          <div className="flex flex-col md:flex-row gap-8 p-4">
            {/* Table Section */}
            <div className="w-full md:w-full lg:w-[60%] bg-white rounded-lg shadow p-4">
              <PaymentMethodTable
                totalCount={totalCount}
                setTotalCount={setTotalCount}
                rows={rows}
                onEditPaymentMethod={handleEditPaymentMethod}
                fetchData={fetchData}
              />
            </div>

            {/* Form Section */}
            <div className="w-full md:w-full lg:w-[38%] bg-white rounded-lg shadow p-4">
              <h1 className="text-textPri font-bold text-[18px] mb-6">{editingPaymentMethod?.id ? 'Update' : 'Add'}  Payment Method</h1>

              <label className="text-textPri font-bold text-[14px] mb-2">Name</label>
              <input
                className="appearance-none mt-2 block w-full text-gray-700 border border-[#CFCFD0] rounded py-3 px-3 leading-tight focus:outline-none"
                type="text"
                placeholder="Enter Payment Method"
                name="name"
                value={formik.values.name}
                onChange={formik.handleChange}
                required
              />

              <div className="w-full mt-6 flex justify-end">
                <button
                  type="button"
                  className="black-button me-2"
                  onClick={() => {
                    formik.resetForm();
                    setEditingPaymentMethod(null);
                  }}
                >
                  Reset
                </button>
                <button type="submit" className="black-button">
                  {editingPaymentMethod?.id ? 'Update' : 'Save'}
                </button>

              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default PaymentMethod;
