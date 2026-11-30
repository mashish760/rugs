import { useState, useEffect } from "react";
import { Formik, Form, Field } from "formik";
import { useSetterRow } from "../../hooks/setterRow";
import { useSetter } from "../../hooks/setter";
import MotionComp from "../../sharedComponents/MotionComp";
import {
  homeCreateOrUpdateApi,
  homepageViewApi,
  levelManagementListApi,
} from "../../constant/url";
import { toast } from "react-toastify";
import ProductSpeciality from "../../sharedComponents/ProductSpeciality";
import "react-toastify/dist/ReactToastify.css";

const LevelWithProduct = () => {
  const { callSetterRow } = useSetterRow();
  const { callSetter } = useSetter();

  const [heading, setHeading] = useState("");
  const [subHeading, setSubHeading] = useState("");
  const [buttonText, setButtonText] = useState("");
  const [buttonStyle, setButtonStyle] = useState("");
  const [buttonUrl, setButtonUrl] = useState("");
  const [appliesToList, setAppliesToList] = useState([
    { appliesTo: "", selectedProducts: [] },
  ]);
  const [categoryOptions, setCategoryOptions] = useState([]);

//   useEffect(() => {
//     getHomeSectionData();
//   }, []);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await callSetter({
          url: levelManagementListApi,
          bodyData: { flag: "both", page: 1, limit: 100000 },
        });
        if (response?.status) {
          setCategoryOptions(
            response.data?.levelManagements.map((cat) => ({
              value: cat.id,
              label: cat.name,
            })) || []
          );
        }
      } catch (error) {
        console.error("Error fetching categories:", error);
      }
    };

    fetchCategories();
  }, []);

  const handleProductChange = (products, index) => {
    const newList = [...appliesToList];
    newList[index].selectedProducts = products;
    setAppliesToList(newList);
  };

  const handleLevelChange = (e, index) => {
    const newList = [...appliesToList];
    newList[index].appliesTo = e.target.value;
    setAppliesToList(newList);
  };
  return (
    <div className="w-full py-6 px-6 flex flex-col">
      <div className="w-full flex md:flex-row flex-col justify-between md:items-center mb-6 mt-2 gap-2">
        <MotionComp
          direction={"left"}
          className="text-textPri font-bold text-[18px]"
        >
          <h1 className="text-textPri font-bold text-[18px]">
            Add Level Product
          </h1>
        </MotionComp>
      </div>

      <Formik
        enableReinitialize
        initialValues={{
          carouselHeading: heading || "",
          subHeading: subHeading || "",
          buttonText: buttonText || "",
          buttonUrl: buttonUrl || "",
          buttonStyle: buttonStyle || "",
        }}
        onSubmit={async (values) => {
          const hotListData = appliesToList.map((appliesData) => ({
            hot_list_id: appliesData?.appliesTo || 0,
            product_ids:
              appliesData?.selectedProducts.map(
                (selectedProduct) => selectedProduct?.id
              ) || [],
          }));

          const finalData = {
            heading: values?.carouselHeading,
            section_name: "Carousel",
            sub_heading: values?.subHeading,
            button_text: values?.buttonText,
            button_url: values?.buttonUrl,
            button_style: values?.buttonStyle,
            hot_list: hotListData,
          };

          const response = await callSetterRow({
            url: homeCreateOrUpdateApi,
            bodyData: finalData,
          });

          if (response.status) {
            toast.success(response.msg);
          }
        }}
      >
        {({ values, setFieldValue }) => (
          <Form>
            <div className="max-w-5xl mx-auto px-6 flex flex-col gap-6">
              {/* Applies To Section */}
              <div className="bg-white shadow rounded-xl p-6 flex flex-col gap-6">
                <h2 className="font-semibold text-lg">Select Level & Products</h2>

                {appliesToList.map((item, index) => (
                  <div
                    key={index}
                    className="border rounded-lg p-4 flex flex-col gap-4"
                  >
                    <Field
                      as="select"
                      name={`appliesTo_${index}`}
                      className="w-full border border-gray-300 rounded-md px-4 py-2"
                      value={item.appliesTo}
                      onChange={(e) => handleLevelChange(e, index)}
                    >
                      <option value="">-- Select Levels --</option>
                      {categoryOptions.map((cat) => (
                        <option key={cat.value} value={cat.value}>
                          {cat.label}
                        </option>
                      ))}
                    </Field>

                    <ProductSpeciality
                      catId={item.appliesTo}
                      selectedProducts={item.selectedProducts}
                      onProductChange={(products) =>
                        handleProductChange(products, index)
                      }
                      type="homepage"
                    />
                  </div>
                ))}
              </div>

              <button
                type="submit"
                className="bg-black text-white px-6 py-3 rounded-lg shadow hover:bg-primary/90 gap-6"
              >
                Save Carousel Section
              </button>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default LevelWithProduct;
