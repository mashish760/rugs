import { useState, useEffect } from "react";
import { Formik, Form, Field } from "formik";
import SelectedBrandSection from "../sharedComponents/SelectedBrandSection";
import SelectCategorySection from "../sharedComponents/SelectCategorySection";
import { useSetterRow } from "../hooks/setterRow";
import { useSetter } from "../hooks/setter";
import { homeCreateOrUpdateApi, homepageViewApi } from "../constant/url";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
const ShopByBrand = ({ type }) => {
  const { callSetterRow } = useSetterRow();
  const [heading, setHeading] = useState("");
  const [selectedBrandsList, setSelectedBrandsList] = useState("");
  const [appliesToList, setAppliesToList] = useState();
  const { callSetter } = useSetter();
  console.log(type, "********");
  useEffect(() => {
    getHomeSectionData();
  }, []);
  const getHomeSectionData = async () => {
    const url =
      type === "brand"
        ? `${homepageViewApi}/ShopByBrand`
        : `${homepageViewApi}/ShopByCategory`;
    const response = await callSetter({ url });
    if (response.status) {
      setHeading(response?.data[0]?.heading);
      const selectedBrands = (
        response?.data[0]?.new_section_product_ids || []
      ).map((brand) => ({
        id: brand?.id ?? "",
        name: brand?.name ?? "",
        image: brand?.file ?? "",
      }));
      console.log(response?.data, "&&&&&");
      setSelectedBrandsList(selectedBrands);
    }
  };
  return (
    <div className="w-full flex flex-col">
      <ToastContainer />
      <Formik
        enableReinitialize
        initialValues={{
          carouselHeading: heading || undefined,
        }}
        onSubmit={async (values) => {
          let getOhtListData = appliesToList.map(
            (appliesData) => appliesData?.id
          );
          const finalData = {
            heading: values?.carouselHeading,
            type: "update",
            section_name: type === "brand" ? `ShopByBrand` : `ShopByCategory`,
            new_section_product_ids: getOhtListData,
          };
          console.log("Final Form Submission:", finalData);
          const url = homeCreateOrUpdateApi;
          //   type === "brand"
          // ? `${homepageViewApi}/ShopByBrand`
          // : `${homepageViewApi}/ShopByCategory`;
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
                  <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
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
                  </div>
                  {type == "brand" ? (
                    <SelectedBrandSection
                      setAppliesToList={(data) => setAppliesToList(data)}
                      selectedBrandsList={selectedBrandsList}
                    />
                  ) : (
                    <SelectCategorySection
                      setAppliesToList={(data) => setAppliesToList(data)}
                      selectedCategoriesList={selectedBrandsList}
                    />
                  )}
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

export default ShopByBrand;
