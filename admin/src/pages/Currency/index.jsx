 
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import { useSelector } from "react-redux";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import MotionComp from "../../sharedComponents/MotionComp";
import BackButton from "../../sharedComponents/BackButton";
import CurrencyTable from "../../components/CurrencyTable";
import { useSetterRow } from "../../hooks/setterRow";
import { useSetter } from "../../hooks/setter";
import { currencyListApi, updateCurrencyApi, createCurrencyApi } from "../../constant/url";

const Currency = () => {
  const { callSetterRow } = useSetterRow();
  const { callSetter } = useSetter();
  const navigate = useNavigate();

  const [rows, setRows] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [selectedCurrency, setSelectedCurrency] = useState(null); // Optional for edit
  const [editingCurrency, setEditingCurrency] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const state = useSelector(state => state);
  const attributesData = state?.tags?.data;

  const fetchData = async (params = {}) => {
    try {
      const {
        page = 1,
        limit = 10,
        search = "",

      } = params;
      const response = await callSetter({
        url: currencyListApi, bodyData: {
          page,
          limit,
        },
      });
      const formattedData = response.data.currencies.map(currency => ({
        id: currency?.id,
        Currency: currency?.currency,
        symbol: currency?.symbol,
        is_default: currency?.is_default
      }));
      setRows(formattedData);
      setTotalCount(response?.data?.count);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  useEffect(() => {
    if (attributesData) {
      setSelectedCurrency(attributesData);
    }
    fetchData();
  }, [attributesData]);

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      currency: editingCurrency?.Currency || "",
      symbol: editingCurrency?.symbol || "",
      id: editingCurrency?.id || null,
    },
    onSubmit: async (values, { resetForm }) => {
      const isEdit = !!values.id;
      const url = isEdit ? updateCurrencyApi : createCurrencyApi;

      try {
        const bodyData = { ...values };
        if (!isEdit) delete bodyData.id;

        const response = await callSetterRow({ url, bodyData });
        console.log(response, '??????????????????????????????????????////////////');
        if (response.status || (isEdit && response.ok)) {
          toast.success(`Currency ${isEdit ? "updated" : "added"} successfully!`);
          if (!isEdit) resetForm();
          fetchData();
        }
      } catch (err) {
        toast.error("Error occurred while saving currency");
      }
    },
  });
  const handleEditCurrency = (currency) => {
    setEditingCurrency(currency);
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
                <h1 className="text-textPri font-bold text-[18px]">Currency</h1>
              </div>
            </MotionComp>
          </div>

          <div className="flex flex-col md:flex-row gap-8 p-4">
            {/* Table Section */}
            <div className="w-full md:w-full lg:w-[60%] bg-white rounded-lg shadow p-4">
              <CurrencyTable
                totalCount={totalCount}
                setTotalCount={setTotalCount}
                rows={rows}
                onEditCurrency={handleEditCurrency}
                fetchData={fetchData}
              />
            </div>

            {/* Form Section */}
            <div className="w-full md:w-full lg:w-[38%] bg-white rounded-lg shadow p-4">
              <h1 className="text-textPri font-bold text-[18px] mb-6">{editingCurrency?.id ? 'Update' : 'Add'}  Currency</h1>

              <label className="text-textPri font-bold text-[14px] mb-2">Currency Name</label>
              <input
                className="appearance-none mt-2 block w-full text-gray-700 border border-[#CFCFD0] rounded py-3 px-3 leading-tight focus:outline-none"
                type="text"
                placeholder="Enter Currency"
                name="currency"
                value={formik.values.currency}
                onChange={formik.handleChange}
                required
              />

              <label className="text-textPri font-bold text-[14px] mt-4 mb-2">Currency Symbol</label>
              <input
                className="appearance-none mt-2 block w-full text-gray-700 border border-[#CFCFD0] rounded py-3 px-3 leading-tight focus:outline-none"
                type="text"
                placeholder="Add Symbol"
                name="symbol"
                value={formik.values.symbol}
                onChange={formik.handleChange}
                required
              />

              <div className="w-full mt-6 flex justify-end">
                <button
                  type="button"
                  className="black-button me-2"
                  onClick={() => {
                    formik.resetForm();
                    setEditingCurrency(null);
                  }}
                >
                  Reset
                </button>
                <button type="submit" className="black-button">
                  {editingCurrency?.id ? 'Update' : 'Save'}
                </button>

              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default Currency;
