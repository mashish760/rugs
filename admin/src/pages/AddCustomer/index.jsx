import { useState, useEffect } from "react";
import Addressform from "../../sharedComponents/Addressform";
import MotionComp from "../../sharedComponents/MotionComp";
import BackButton from '../../sharedComponents/BackButton';
import { Formik, Form } from "formik";
import * as Yup from 'yup'; // Import Yup for validation
import { useSetterRow } from "./../../hooks/setterRow";
import { useSetter } from "./../../hooks/setter";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { createUserApi, updateUserApi, createUserAddressApi, addressAndalBanceAPI } from "./../../constant/url";
import { useNavigate, useLocation } from "react-router-dom";

// Validation Schema
const customerSchema = Yup.object().shape({
  first_name: Yup.string()
    .required('First name is required')
    .max(50, 'First name is too long'),
  last_name: Yup.string()
    .max(50, 'Last name is too long'),
  email: Yup.string()
    .email('Invalid email address')
    .required('Email is required'),
  mobile_number: Yup.string()
    .required('Phone number is required')
    .matches(/^[0-9]+$/, "Must be only digits")
    .min(10, 'Phone number must be at least 10 digits')
    .max(15, 'Phone number is too long'),
  received_email: Yup.boolean(),
  received_sms: Yup.boolean(),
});

const AddCustomer = (props) => {
  const location = useLocation();
  const customerData = location.state;
  const { callSetterRow } = useSetterRow();
  const { callSetter } = useSetter();
  const [addressDetails, setAddressDetails] = useState(null);
  const [addresses, setAddresses] = useState([]);
  const navigate = useNavigate();
  const { onlyCustomer = false, fetchUserList, onSuccess=undefined, userId = 0 } = props;

  const handleSubmit = async (values, { setSubmitting }) => {
    const url = customerData ? `${updateUserApi}/${customerData?.id}` : createUserApi;

    if (!onlyCustomer) {
      if (!customerData && !addressDetails) {
        toast.error("Address is required");
        setSubmitting(false);
        return;
      }
    }

    try {
      // Remove address from values if it's a new customer
      const userValues = { ...values };
      delete userValues.address;
      const response = await callSetterRow({
        url,
        bodyData: userValues,
      });
      if (!response.status) {
        throw new Error(response.msg || "Failed to process user");
      }

      // if (!customerData) {
        if (!onlyCustomer && addressDetails) {
          console.log(addressDetails)

          const addressRes = await callSetterRow({
            url: createUserAddressApi,
            bodyData: { ...addressDetails, user_id: customerData ?customerData?.id:response.data?.id },
          });

          if (!addressRes.status) {
            throw new Error(addressRes.msg || "Failed to create address");
          }
          else
            {
              console.log(addressRes);
              toast.success(addressRes?.msg || "User created successfully");
            }
        }
        else {
          if(onSuccess)
          {
            onSuccess(response.data);
          }
          if(fetchUserList)
          {
            fetchUserList()
          }
          
          toast.success(response?.msg || "User created successfully");
        }
      // } else {
      //   toast.success("User updated successfully");
      // }

      setTimeout(() => {
        if (!onlyCustomer) {
          navigate("/customer");
        }
      }, 2000);
    } catch (error) {
      toast.error(error.message || "An error occurred");
    } finally {
      setSubmitting(false);
    }
  };
  useEffect(() => {
    handleCustomerSelect();
  }, [customerData]);
  const handleCustomerSelect = async () => {
    try {
      if (!customerData?.id) return;

      const response = await callSetter({
        url: `${addressAndalBanceAPI}/${customerData.id}`,
        bodyData: {}
      });
      if (response?.status) {
        const addressOptions = response?.data?.userAddresses?.map(address => ({
          id: address.id,
          first_name: address.first_name,
          last_name: address.last_name,
          phone_number: address.phone_number,
          address: address.address,
          email: address.email,
          city: address.city,
          state: address.state,
          pincode: address.pincode,
          country: address.country,
          default: address.default,
        })) || [];
        setAddresses(addressOptions || []);
      }
      else {
        setAddresses([]);
      }
    } catch (error) {
      console.error("Error fetching customer details:", error);
    }
  };

  return (
    <div className="w-full py-6 px-6 flex flex-col">
      {!props.no_customer && (
        <div className="w-full flex md:flex-row flex-col justify-between md:items-center mb-6 mt-2 gap-2">
          <MotionComp>
            <div className="flex flex-row justify-end align-middle items-center gap-2">
              <BackButton />
              <h1 className="text-textPri font-bold text-[18px]">
                {customerData ? 'Update' : 'New'} Customer
              </h1>
            </div>
          </MotionComp>
        </div>
      )}

      <Formik
        initialValues={{
          first_name: customerData?.first_name || '',
          last_name: customerData?.last_name || '',
          email: customerData?.email || '',
          mobile_number: customerData?.mobile_number || '',
          received_email: customerData?.received_email || false,
          received_sms: customerData?.received_sms || false,
          address: customerData?.address || null,
        }}
        validationSchema={customerSchema}
        onSubmit={handleSubmit}
      >
        {({ values, setFieldValue, isSubmitting, errors, touched }) => (
          <Form>
            <div className={props.no_class ? '' : "grid grid-cols-1 md:grid-cols-12 gap-5"}>

              <div className="flex flex-col md:col-span-8 col-span-12 gap-5">
                <div className="bg-primary rounded-xl flex flex-col gap-4">
                  <div className={props.no_class ? '' : "py-5 px-5"}>
                    {!props.no_overview && (
                      <h6 className="block mb-2 text-grey600 text-[14px] font-semibold">
                        Customer Overview
                      </h6>
                    )}

                    <div className="w-full">
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
                        <div>
                          <label className="block text-gray-600 font-medium mb-1">
                            First Name*
                          </label>
                          <input
                            type="text"
                            name="first_name"
                            placeholder=""
                            value={values.first_name}
                            onChange={(e) => setFieldValue("first_name", e.target.value)}
                            className={`w-full px-4 rounded-xl py-2 border ${errors.first_name && touched.first_name ? 'border-red' : 'border-gray-300'} focus:ring-2 focus:ring-blue-500 focus:outline-none`}
                            
                          />
                          {errors.first_name && touched.first_name && (
                            <div className="text-red text-sm mt-1">{errors.first_name}</div>
                          )}
                        </div>

                        <div>
                          <label className="block text-gray-600 font-medium mb-1">
                            Last Name
                          </label>
                          <input
                            type="text"
                            name="last_name"
                            placeholder=""
                            value={values.last_name}
                            onChange={(e) => setFieldValue("last_name", e.target.value)}
                            className={`w-full px-4 py-2 border rounded-xl ${errors.last_name && touched.last_name ? 'border-red' : 'border-gray-300'} focus:ring-2 focus:ring-blue-500 focus:outline-none`}
                          />
                          {errors.last_name && touched.last_name && (
                            <div className="text-red text-sm mt-1">{errors.last_name}</div>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="w-full">
                      <label className="block text-gray-600 font-medium mb-1">
                        Email Address*
                      </label>
                      <input
                        type="email"
                        name="email"
                        placeholder=""
                        value={values.email}
                        onChange={(e) => setFieldValue("email", e.target.value)}
                        className={`w-full px-4 py-2 border rounded-xl ${errors.email && touched.email ? 'border-red' : 'border-gray-300'} focus:ring-2 focus:ring-blue-500 focus:outline-none`}
                      />
                      {errors.email && touched.email && (
                        <div className="text-red text-sm mt-1">{errors.email}</div>
                      )}
                    </div>

                    <div className="w-full mt-4">
                      <label className="block text-gray-600 font-medium mb-1">
                        Phone Number*
                      </label>
                      <input
                        type="tel"
                        name="mobile_number"
                        placeholder=""
                        value={values.mobile_number}
                        onChange={(e) => setFieldValue("mobile_number", e.target.value)}
                        className={`w-full px-4 py-2 border rounded-xl ${errors.mobile_number && touched.mobile_number ? 'border-red' : 'border-gray-300'} focus:ring-2 focus:ring-blue-500 focus:outline-none`}
                      />
                      {errors.mobile_number && touched.mobile_number && (
                        <div className="text-red text-sm mt-1">{errors.mobile_number}</div>
                      )}

                      {/* <div className="email-marketing mt-4 mb-2 flex gap-2">
                        <input
                          type="checkbox"
                          id="received_email"
                          checked={values.received_email}
                          onChange={(e) => setFieldValue("received_email", e.target.checked)}
                          className="w-4 h-4 border-gray-300 rounded focus:ring-2 focus:ring-gray-500"
                        />
                        <label htmlFor="received_email">Customer agreed to receive marketing emails.</label>
                      </div> */}

                      {/* <div className="email-marketing mt-4 mb-2 flex gap-2">
                        <input
                          type="checkbox"
                          id="received_sms"
                          checked={values.received_sms}
                          onChange={(e) => setFieldValue("received_sms", e.target.checked)}
                          className="w-4 h-4 border-gray-300 rounded focus:ring-2 focus:ring-gray-500"
                        />
                        <label htmlFor="received_sms">Customer agreed to receive SMS marketing text messages.</label>
                      </div> */}
                    </div>

                    {/* <div className="w-full">
                      <p className="text-gray-600 text-[12px] mt-2">
                        You should ask your customers for permission before you subscribe them to your marketing emails or SMS.
                      </p>
                    </div> */}
                  </div>
                </div>

                {/* {customerData && (
                  <div className="button-save flex justify-end">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="black-button"
                    >
                      {isSubmitting ? "Updating..." : "Update"}
                    </button>
                  </div>
                )} */}
              </div>

              <div className="flex flex-col md:col-span-4 col-span-12 gap-5">
                {!props.no_address && (
                  <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
                    <Addressform
                      initialValues={customerData?.address}
                      onAddressChange={(addressData) => {
                        setAddressDetails(addressData);
                      }}
                    />
                  </div>
                )}
                {addresses.length > 0 && (
                  <div className="space-y-2 mb-4">

                    {addresses.map(address => (
                      <div key={`shipping-${address.id}`} className="m-0">
                        <label className="flex items-center space-x-2">

                          <div className="w-full text-sm p-2 bg-gray-50 rounded border border-gray-200">
                            {address?.default == 1 ? <input
                              type="radio"
                              name="shippingAddress"
                              checked={true}
                              readOnly={true}
                              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                            /> : ''}
                            <div><span className="font-medium">Name:</span> {address.first_name} {address.last_name}</div>
                            <div><span className="font-medium">Phone:</span> {address.phone_number}</div>
                            <div className="truncate"><span className="font-medium">Address:</span> {address.address}, {address.city}, {address.state} {address.pincode}, {address.country}</div>
                            <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
                              <Addressform
                                initialValues={address}
                                onAddressChange={(addressData) => {
                                  setAddressDetails(addressData);
                                }}
                                no_content={true}
                                handleCustomerSelect={handleCustomerSelect}

                              />
                            </div>
                          </div>
                        </label>
                      </div>
                    ))}
                  </div>
                )}

                <div className="button-save flex justify-end">
                  <button
                    type="submit"
                    
                    className="black-button"
                  >
                    {isSubmitting
                      ? (customerData ? "Updating..." : "Saving...")
                      : (customerData ? "Update" : "Save")}
                  </button>
                </div>
              </div>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default AddCustomer;