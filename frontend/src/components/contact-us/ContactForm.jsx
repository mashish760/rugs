"use client";
import { Formik, Field, Form, ErrorMessage } from "formik";
import * as Yup from "yup";
import { usePostAxios } from "../../apis";
import { toast } from "react-toastify";

export default function contactForm() {
  const initialValues = {
    name: "",
    email: "",
    mobile_number: "",
    // subject: "",
    message: "",
  };


  const post_axios = usePostAxios();

  const validationSchema = Yup.object({
    name: Yup.string().required("Full Name is required"),
    email: Yup.string().email("Invalid email").required("Email is required"),
    mobile_number: Yup.string()
      .matches(/^\+?\d{10,15}$/, "Invalid phone number")
      .required("Phone is required"),
    // subject: Yup.string().required("Subject is required"),
    message: Yup.string().required("Message is required"),
  });

  const onSubmit = (values) => {
    console.log("Form Data:", values);
    const data = {
      name: values?.name,
      email: values?.email,
      mobile_number: values?.mobile_number,
      message: values?.message,
    };
    post_axios?.postData({ url: "api/v1/contact-us", body: data }).then((res) => {
      if (res.data.status) {
        toast.success('Enquiry submitted successfully!');
        window.location.reload();
      }
    }).catch((err) => {
      console.warn(err);
    })
  };

  return (
    <div className="bg-white p-4 lg:p-14 rounded-lg shadow-md w-full max-w-2xl">
      <Formik
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={onSubmit}
      >
        <Form className="space-y-4">
          <div>
            <label htmlFor="name">Full Name</label>
            <Field
              name="name"
              className="w-full border border-gray-300 px-3 py-2 rounded mt-1 focus:outline-none focus:border-gray-500"
              placeholder="Full Name"
            />
            <ErrorMessage
              name="name"
              component="div"
              className="text-red-500 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="email">Email Address</label>
              <Field
                name="email"
                type="email"
                className="w-full border border-gray-300 px-3 py-2 rounded mt-1 focus:outline-none focus:border-gray-500"
                placeholder="Email Address"
              />
              <ErrorMessage
                name="email"
                component="div"
                className="text-red-500 text-sm"
              />
            </div>
            <div>
              <label htmlFor="mobile_number">Phone Number</label>
              <Field
                name="mobile_number"
                className="w-full border border-gray-300 px-3 py-2 rounded mt-1 focus:outline-none focus:border-gray-500"
                placeholder="Phone Number"
              />
              <ErrorMessage
                name="mobile_number"
                component="div"
                className="text-red-500 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="message">Message</label>
            <Field
              name="message"
              as="textarea"
              rows="4"
              className="w-full border border-gray-300 px-3 py-2 rounded mt-1 focus:outline-none focus:border-gray-500"
              placeholder="Enter Message"
            />
            <ErrorMessage
              name="message"
              component="div"
              className="text-red-500 text-sm"
            />
          </div>

          <button
            type="submit"
            className="cursor-pointer bg-[var(--base-color)] hover:bg-[var(--base-color-hover)] text-white py-2 px-6 rounded"
          >
            Submit
          </button>
        </Form>
      </Formik>
    </div>
  );
}
