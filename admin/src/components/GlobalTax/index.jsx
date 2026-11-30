import { useFormik } from 'formik';
import { useEffect, useState } from 'react';
import TextEditor from "../../sharedComponents/TextEditor";
import { useSetterRow } from "../../hooks/setterRow";
import { useSetter } from "../../hooks/setter";
import { globalCreateOrUpdateApi, viewGlobalTaxApi } from "../../constant/url";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import * as Yup from 'yup';
const GlobalTax = () => {
  const { callSetterRow } = useSetterRow();
  const { callSetter } = useSetter();
  const [taxName, setTaxName] = useState();
  const [taxType, setTaxType] = useState();
  const [description, setDescription] = useState();
  const [igstRate, setIgstRate] = useState();
  const [sgstRate, setSgstRate] = useState();
  const [cgstRate, setCgstRate] = useState();

  useEffect(() => {
    getHomeSectionData();
  }, []);

  const getHomeSectionData = async () => {
    const url = `${viewGlobalTaxApi}`;
    const response = await callSetter({ url });
    if (response.status) {
      setTaxName(response?.data?.name);
      setDescription(response?.data?.description);
      setIgstRate(response?.data?.igst_rate);
      setSgstRate(response?.data?.sgst_rate);
      setCgstRate(response?.data?.cgst_rate);
    }
  }

  const validationSchema = Yup.object().shape({
    taxName: Yup.string()
      .required('Tax Name is required')
      .matches(/^[a-zA-Z\s]*$/, 'Only letters and spaces are allowed')
      .test('no-negative', 'Negative values are not allowed', (value) => {
        return !/-/.test(value);
      }),
    igstRate: Yup.number()
      .required('IGST Rate is required')
      .min(0, 'Tax Rate cannot be negative')
      .max(100, 'Tax Rate cannot be more than 100%'),
    cgstRate: Yup.number()
      .required('CGST Rate Rate is required')
      .min(0, 'Tax Rate cannot be negative')
      .max(100, 'Tax Rate cannot be more than 100%'),
    sgstRate: Yup.number()
      .required('SGST Rate is required')
      .min(0, 'Tax Rate cannot be negative')
      .max(100, 'Tax Rate cannot be more than 100%'),
  });

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      taxName: taxName || '',
      taxType: taxType || '',
      description: description || '',
      igstRate: igstRate || '',
      cgstRate: cgstRate || '',
      sgstRate: sgstRate || ''
    },
    validationSchema,
    onSubmit: async (values, { setSubmitting, setStatus }) => {
      try {
        const submitData = {
          name: values.taxName,
          description: values.description,
          igstRate: parseFloat(values.igstRate.replace('%', '')),
          cgstRate: parseFloat(values.cgstRate.replace('%', '')),
          sgstRate: parseFloat(values.sgstRate.replace('%', ''))
        };
        const url = globalCreateOrUpdateApi;
        const response = await callSetterRow({
          url,
          bodyData: submitData,
        });
        if (response.status) {
          toast.success(response.msg || "Tax settings saved successfully");
        }
      } catch (error) {
        console.error('Error:', error);
        toast.error(error.message || 'Failed to save tax settings');
        setStatus({ success: false, message: error.message || 'Failed to save tax settings' });
      } finally {
        setSubmitting(false);
      }
    }
  });

  return (
    <div>

      <div className="w-full py-2 flex flex-col">

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          <div className="flex flex-col md:col-span-8 col-span-12 gap-5">
            <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
              <h1 className="text-[20px] font-bold">Global Tax Setting</h1>
              <p>Set default tax rates that apply to all products and states</p>

              <form onSubmit={formik.handleSubmit}>
                <div className="w-full mb-4">
                  <label htmlFor="taxName" className="block mb-2 text-grey600 text-[14px] font-semibold">
                    Tax Name
                  </label>
                  <input
                    type="text"
                    id="taxName"
                    name="taxName"
                    maxLength={100}
                    value={formik.values.taxName}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    className="w-full text-grey600 px-4 py-[10px] border-grey300 border-[1px] rounded-[4px] placeholder-gray-500 focus:outline-none"
                  />
                  {formik.touched.taxName && formik.errors.taxName ? (
                    <div className="text-red text-sm mt-1">{formik.errors.taxName}</div>
                  ) : null}
                </div>
                <div className="w-full mb-4">
                  <label htmlFor="igstRate" className="block mb-2 text-grey600 text-[14px] font-semibold">
                    IGST Rate (%)
                  </label>
                  <input
                    type="text"
                    id="igstRate"
                    name="igstRate"
                    maxLength={100}
                    value={formik.values.igstRate}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    className="w-full text-grey600 px-4 py-[10px] border-grey300 border-[1px] rounded-[4px] placeholder-gray-500 focus:outline-none"
                  />
                  {formik.touched.igstRate && formik.errors.igstRate ? (
                    <div className="text-red text-sm mt-1">{formik.errors.igstRate}</div>
                  ) : null}
                </div>

                <div className="w-full mb-4">
                  <label htmlFor="cgstRate" className="block mb-2 text-grey600 text-[14px] font-semibold">
                    CGST Rate (%)
                  </label>
                  <input
                    type="text"
                    id="cgstRate"
                    name="cgstRate"
                    maxLength={100}
                    value={formik.values.cgstRate}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    className="w-full text-grey600 px-4 py-[10px] border-grey300 border-[1px] rounded-[4px] placeholder-gray-500 focus:outline-none"
                  />
                  {formik.touched.cgstRate && formik.errors.cgstRate ? (
                    <div className="text-red text-sm mt-1">{formik.errors.cgstRate}</div>
                  ) : null}
                </div>

                <div className="w-full mb-4">
                  <label htmlFor="sgstRate" className="block mb-2 text-grey600 text-[14px] font-semibold">
                    SGST Rate (%)
                  </label>
                  <input
                    type="text"
                    id="sgstRate"
                    name="sgstRate"
                    maxLength={100}
                    value={formik.values.sgstRate}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    className="w-full text-grey600 px-4 py-[10px] border-grey300 border-[1px] rounded-[4px] placeholder-gray-500 focus:outline-none"
                  />
                  {formik.touched.sgstRate && formik.errors.sgstRate ? (
                    <div className="text-red text-sm mt-1">{formik.errors.sgstRate}</div>
                  ) : null}
                </div>
                <div className="w-full mb-4">
                  <label htmlFor="description" className="block mb-2 text-grey600 text-[14px] font-semibold">
                    Description (optional)
                  </label>
                  <TextEditor
                    setValue={(val) => formik.setFieldValue('description', val)}
                    value={formik.values.description}
                  />
                </div>
              </form>
            </div>
            <div className="w-full relative flex  mb-2 max-w-lg">
              <button
                type="submit"
                className="save-button"
                disabled={formik.isSubmitting}
                onClick={formik.handleSubmit}
              >
                {formik.isSubmitting ? 'Saving...' : 'Save'}
              </button>

              {formik.status && (
                <div className={`mt-2 ${formik.status.success ? 'text-green-500' : 'text-red'}`}>
                  {formik.status.message}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GlobalTax;