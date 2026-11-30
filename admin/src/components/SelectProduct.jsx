import { useState, useEffect } from "react";
import { Formik, Form, Field } from "formik";
import SelectedProductSection from "../sharedComponents/SelectedProductSection";
import { useSetterRow } from "../hooks/setterRow";
import { useSetter } from "../hooks/setter";
import { homeCreateOrUpdateApi, homepageViewApi } from "../constant/url";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
const SelectProduct = () => {
  const { callSetterRow } = useSetterRow();
  const [showPopup, setShowPopup] = useState(false);
  const [heading, setHeading] = useState("");
  const [subHeading, setSubHeading] = useState("");
  const [buttonText, setButtonText] = useState("");
  const [buttonStyle, setButtonStyle] = useState("");
  const [buttonUrl, setButtonUrl] = useState("");
  const [selectedProductsList, setSelectedProductsList] = useState("");
  const [appliesToList, setAppliesToList] = useState();
  const { callSetter } = useSetter();
  useEffect(() => {
    getHomeSectionData();
  }, []);
  const getHomeSectionData = async () => {
    const url = `${homepageViewApi}/SelectProduct`;
    const response = await callSetter({ url });
    if (response.status) {
      setHeading(response?.data[0]?.heading);
      setSubHeading(response?.data[0]?.sub_heading);
      const selectedProducts = (
        response?.data[0]?.new_section_product_ids || []
      ).map((product) => ({
        id: product?.id ?? "",
        name: product?.title ?? "",
        image: product?.file ?? "",
        price: product?.price ?? "",
      }));
      setSelectedProductsList(selectedProducts);
      setButtonUrl(response?.data[0]?.button_url);
      setButtonText(response?.data[0]?.button_text);
      setButtonStyle(response?.data[0]?.button_style);
    } else {
    }
  };
  return (
    <div className="w-full flex flex-col">
      <ToastContainer />
      <Formik
        enableReinitialize
        initialValues={{
          carouselHeading: heading || undefined,
          subHeading: subHeading || undefined,
          buttonText: buttonText || undefined,
          buttonUrl: buttonUrl || undefined,
          buttonStyle: buttonStyle || undefined,
        }}
        onSubmit={async (values) => {
          let getOhtListData = appliesToList.map(
            (appliesData) => appliesData?.id
          );
          const finalData = {
            heading: values?.carouselHeading,
            section_name: "SelectProduct",
            sub_heading: values?.subHeading,
            button_text: values?.buttonText,
            button_url: values?.buttonUrl,
            button_style: values?.buttonStyle,
            meta_description: values?.metaDescription,
            new_section_product_ids: getOhtListData,
            type: "update",
          };
          console.log("Final Form Submission:", finalData);
          const url = homeCreateOrUpdateApi;
          const response = await callSetterRow({
            url,
            bodyData: finalData,
          });

          if (response.status) {
            console.log(
              response.msg,
              "^^^^^^^^^^^^^^^^^^^^^^^&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&"
            );
            toast.success(response.msg);
          } else {
          }
        }}
      >
        {({ values, setFieldValue }) => (
          <Form>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
              <div className="flex flex-col md:col-span-8 col-span-12 gap-5">
                <div className="bg-primary rounded-xl py-5 px-5 flex flex-col">
                  <label
                    htmlFor="carouselHeading"
                    className="block mb-2 mt-4 text-grey600 text-[14px] font-semibold"
                  >
                    Heading
                  </label>
                  <Field
                    name="carouselHeading"
                    className="w-full text-grey600 rounded-xl px-4 py-[10px] border-grey300 border-[1px]"
                    maxLength={100}
                    placeholder="Enter Carousel Heading"
                  />

                  <label
                    htmlFor="subHeading"
                    className="block mb-2 mt-4 text-grey600 text-[14px] font-semibold"
                  >
                    Sub Heading
                  </label>
                  <Field
                    name="subHeading"
                    className="w-full text-grey600 rounded-xl px-4 py-[10px] border-grey300 border-[1px]"
                    maxLength={100}
                    placeholder="Enter Sub Heading"
                  />
                </div>
                <SelectedProductSection
                  setAppliesToList={(data) => setAppliesToList(data)}
                  selectedProductsList={selectedProductsList}
                />
              </div>

              <div className="flex flex-col md:col-span-4 col-span-12 gap-5">
                <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
                  <h6 className="text-blackPri font-semibold">Button</h6>
                  <label className="block mb-2 mt-4 text-grey600 text-[14px] font-semibold">
                    Button Text
                  </label>
                  <Field
                    name="buttonText"
                    className="w-full text-grey600 px-4 py-[10px] border-grey300 border-[1px] rounded-[4px]"
                    placeholder="About us"
                  />

                  <label className="block mb-2 mt-4 text-grey600 text-[14px] font-semibold">
                    Button URL
                  </label>
                  <Field
                    name="buttonUrl"
                    className="w-full text-grey600 px-4 py-[10px] border-grey300 border-[1px] rounded-[4px]"
                    placeholder="https://truebuymart-admin.in/"
                  />

                  <label className="block mb-2 mt-4 text-grey600 text-[14px] font-semibold">
                    Button Style
                  </label>
                  <Field
                    as="select"
                    name="buttonStyle"
                    className="w-full px-4 py-[10px] border border-gray-300 rounded-md"
                  >
                    <option value="Round">Round</option>
                    <option value="Square">Square</option>
                    <option value="Outline">Outline</option>
                  </Field>
                </div>
                <div className="w-full flex justify-end gap-2 mb-2 max-w-lg">
                  <button type="submit" className="save-button">
                    Save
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

export default SelectProduct;
