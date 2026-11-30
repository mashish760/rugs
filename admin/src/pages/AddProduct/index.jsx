import { useState,useEffect } from "react";
import { Formik, Form } from "formik";
import MotionComp from "../../sharedComponents/MotionComp";
import TextEditor from "../../sharedComponents/TextEditor";
import FileUpload from "../../sharedComponents/FileUpload";
import CustomSelectDropdown from "../../sharedComponents/CustomSelect";
import { ProductStatusTypes } from "../../constant";
import BackButton from '../../sharedComponents/BackButton';
import TagsSection from "../../pages/TagsSection"
import VariantsSection from "../../components/ProductsComp/VariantsSection"
import CategorySection from "../../pages/CategorySection";
import HsnCodeSection from "../../pages/HsnCodeSection";
import { useSetterRow } from "../../hooks/setterRow";
import { createProductApi } from "../../constant/url";
import { toast, ToastContainer } from "react-toastify";
import { updateProductApi, viewProductApi, brandListApi } from "../../constant/url";
import "react-toastify/dist/ReactToastify.css";
import { useNavigate } from "react-router-dom";
import Select from 'react-select';
import { useSetter } from "../../hooks/setter";
const AddProduct = () => {
  const { callSetterRow } = useSetterRow()
  const { callSetter } = useSetter();
  const [title, setTitle] = useState("");
  const [metadescription, setMetaDescription] = useState("")
  const [description, setDescription] = useState("");
  const [lenght, setLenght] = useState("");
  const [height, setHeight] = useState("");
  const [width, setWidth] = useState("");
  const [mediaUpload, setMediaUpload] = useState(null);
  const [thumbnailUpload, setThumbnailUpload] = useState(null);
  const [productVideo, setProductVideo] = useState(null);
  const [metaImage, setMetaImage] = useState(null);
  const [hoverImage, setHoverImage] = useState(null);
  const [statusSel, setStatusSel] = useState("1");
  const [isFeatured, setIsFeatured] = useState(false);
  const [price, setPrice] = useState("");
  const [pricingCateg, setPricingCateg] = useState("");
  const [shipping, setShipping] = useState("");
  const [isChargeTax, setIsChargeTax] = useState(true);
  const [costPerItem, setCostPerItem] = useState("");
  const [weight, setWeight] = useState("");
  const [category, setCategory] = useState([]);
  const [tag, setTag] = useState([]);
  const [profit, setProfit] = useState("");
  const [margin, setMargin] = useState("");
  const [productDetails, setProductDetails] = useState('')
  const [technicalDetails, setTechnicalDetails] = useState('');
  const [minPurchaseQtn, setMinPurchaseQtn] = useState('');
  const [maxPurchaseQtn, setMaxPurchaseQtn] = useState('');

  const [isSalesChannels, setIsSalesChannels] = useState(false);
  const [TT, setTT] = useState("");
  const [hsnCode, setHsnCode] = useState(0);
  const [sku, setSku] = useState("");
  const [weight_unit, setWeight_unit] = useState("");
  const [lenght_unit, setLenght_unit] = useState("");
  const [height_unit, setHeight_unit] = useState("");
  const [width_unit, setWidth_unit] = useState("");
  const [brand, setBrand] = useState("");
  const [quantity, setQuantity] = useState(0);
  const [variantAttributes, setVariantAttributes] = useState([]);
  const [brands, setBrands] = useState([]);
  const navigate = useNavigate();

  const getUrl = (item) => {
    if (!item) return null;
    if (Array.isArray(item)) {
      return item.map(i => i?.id || URL.createObjectURL(i));
    }
    return item.id || URL.createObjectURL(item);
  };
  const handleVariantsChange = (data) => {
    console.log(data, "&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&77777777777777777");
    setCategory(data);
  };
  const handleHsnCodeChange = (data) => {
    setHsnCode(data[0]?.values[0] || 0);
  };
  const handleTagChange = (data) => {
    setTag(data)
  }
  const [selectedOption, setSelectedOption] = useState(null);

  useEffect(() => {
    getBrandListFun()
  }, []);
  const getBrandListFun = async (params = {}) => {
    try {
      const { page = 1, limit = 10000, search = "", status = "All" } = params;
      const response = await callSetter({
        url: brandListApi,
        bodyData: {
          page,
          limit,
          search,
          status: status === "All" ? "" : status,
        },
      });

      if (response?.status) {
        const product = response.data;
        const brandList = product?.brands?.map(brand => ({
          value: brand?.id,
          label: brand?.name,
        }));
        setBrands(brandList);
      }
    } catch (error) {
      console.error("Error fetching product:", error);
      toast.error("Failed to load product data");
    } 
  };
  const validate = (values) => {
    const errors = {};

    // Title validation
    if (!title) {
      errors.title = 'Title is required';
    } else if (title.length > 100) {
      errors.title = 'Title must be 100 characters or less';
    }

    // Description validation
    if (!description) {
      errors.description = 'Description is required';
    }

    // Thumbnail validation
    if (!thumbnailUpload) {

      errors.thumbnailUpload = 'Thumbnail image is required';
    }

    // Price validation
    if (!price) {
      errors.price = 'Price is required';
    } else if (isNaN(price)) {
      errors.price = 'Price must be a number';
    } else if (price <= 0) {
      errors.price = 'Price must be greater than 0';
    }

    // Weight validation
    if (!weight) {
      errors.weight = 'Weight is required';
    } else if (isNaN(weight)) {
      errors.weight = 'Weight must be a number';
    }

    // Length validation
    if (!lenght) {
      errors.lenght = 'Length is required';
    } else if (isNaN(lenght)) {
      errors.lenght = 'Length must be a number';
    }

    // Height validation
    if (!height) {
      errors.height = 'Height is required';
    } else if (isNaN(height)) {
      errors.height = 'Height must be a number';
    }

    // Width validation
    if (!width) {
      errors.width = 'Width is required';
    } else if (isNaN(width)) {
      errors.width = 'Width must be a number';
    }

    // Category validation
    if (!category || category.length === 0 || !category.some(c => c.level === 'category')) {
      errors.category = 'Category is required';
    }

    // HSN Code validation
    if (!hsnCode) {
      errors.hsnCode = 'HSN Code is required';
    }

    // SKU validation
    if (!sku) {
      errors.sku = 'SKU/Part Number is required';
    }

    return errors;
  };

  const initialValues = {
    variants: [],
    title: "",
    description: "",
    media: [],
    thumbnail_image: [],
    product_video: "",
    price: 0,
    compare_price: 0,
    cost_per_item: 0,
    profit: 0,
    margin: 0,
    is_featured: 'yes',
    is_trending: 'yes',
    tags: "",
    meta_title: "",
    meta_description: "",
    meta_image: 0,
    hsn_code: 0,
    sku: "",
    weight: 0,
    lenght: 0,
    height: 0,
    width: 50,
    status: "",
    colors: [],
    category,
    tag: tag
  };
  const handleSubmit = async (values, { setSubmitting, resetForm }) => {
    console.log(category.filter(c => c.level === 'category').map(c => c.id), "&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&")
    const productData = {
      media: getUrl(mediaUpload),
      thumbnail_image: getUrl(thumbnailUpload),
      product_video: getUrl(productVideo),
      meta_image: getUrl(metaImage),
      hover_image: getUrl(hoverImage),
      title,
      description,
      meta_title: TT,
      meta_description: metadescription,
      technical_detail: technicalDetails,
      min_purchase_qtn: minPurchaseQtn,
      max_purchase_qtn: maxPurchaseQtn,
      detail: productDetails,
      status: statusSel == "1" ? "active" : statusSel == 2 ? 'draft' : "archived",
      is_featured: isFeatured ? 'yes' : 'no',
      is_trending: isSalesChannels ? 'yes' : 'no',
      category: category.filter(c => c.level === 'category').map(c => c.id) || [],
      sub_category: category.find(c => c.level === 'subCategory')?.id || undefined,
      tags: tag[0]?.values,
      price: price || 0,
      compare_price: pricingCateg || 0,
      cost_per_item: costPerItem || 0,
      profit: profit || 0,
      margin: margin || 0,
      is_charge_tax: isChargeTax ? 'yes' : 'no',
      weight: weight || 0,
      weight_unit: weight_unit || "",
      lenght: lenght || 0,
      lenght_unit: lenght_unit || "",
      height: height || 0,
      height_unit: height_unit || "",
      width: width || 0,
      width_unit: width_unit || "",
      brand: brand || "",
      sku,
      hsn_code: hsnCode,
      quantity: quantity || 0,
      colors: [],
      variants: values.variants || [],
      attribute: variantAttributes || []
    };

    console.log('Form submitted with values:', productData);

    try {
      const response = await callSetterRow({
        url: createProductApi,
        bodyData: productData,
      });


      if (response?.status) {

        toast.success(response?.msg || "Product created successfully");
        resetForm();
        setTimeout(() => {
          navigate("/products");
        }, 2000);
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      toast.error("Error submitting form");
    } finally {
      setSubmitting(false);
    }
  };
  return (
    <div className="w-full py-6 px-6 flex flex-col">
      <div className="w-full flex md:flex-row flex-col justify-between md:items-center mb-6 mt-2 gap-2">
        <MotionComp
          direction={"left"}
        >

          <div className="flex flex-row justify-end align-middle items-center gap-2">
            <h1 className="text-textPri font-bold text-[18px]">  Add Product</h1>
          </div>
        </MotionComp>
      </div>
      <Formik initialValues={initialValues} onSubmit={handleSubmit} validate={validate}>
        {({ values, setFieldValue, isSubmitting, errors, touched }) => (
          <Form className="w-full">
            <div className="  grid grid-cols-1 md:grid-cols-12 gap-5">
              <div className="flex flex-col md:col-span-8 col-span-12 gap-5">
                <div className="bg-primary  rounded-xl py-5 px-5 flex flex-col gap-4">
                  <div className="w-full">
                    <label
                      htmlFor="title"
                      className="block mb-2  text-grey600 text-[14px]"
                    >
                      Title
                    </label>
                    <input
                      type="text"
                      id="title"
                      maxLength={100}
                      value={title}
                      onChange={(e) => {
                        setTitle(e.target.value);
                      }}
                      name="title"
                      placeholder=""
                      className="w-full text-grey600  px-4 py-[10px] border-grey300 border-[1px]   rounded-[4px]  placeholder-gray-500 focus:outline-none focus:ring-0 focus:ring-lightBlue"
                    />
                    {errors.title && touched.title && (
                      <div className="text-red text-sm mt-1">{errors.title}</div>
                    )}
                  </div>
                  <div className="w-full">
                    <label
                      htmlFor="description"
                      className="block mb-2  text-grey600 text-[14px]"
                    >
                      Description
                    </label>
                    <TextEditor
                      setValue={(val) => setDescription(val)}
                      value={description}
                      name="description"
                    />
                    {errors.description && touched.description && (
                      <div className="text-red text-sm mt-1">{errors.description}</div>
                    )}
                  </div>
                  <div className="w-full">
                    <label
                      htmlFor="productDetails"
                      className="block mb-2  text-grey600 text-[14px]"
                    >
                      Product Details
                    </label>
                    <TextEditor
                      setValue={(val) => setProductDetails(val)}
                      value={productDetails}
                      name="productDetails"
                    />
                  </div>
                  <div className="w-full">
                    <label
                      htmlFor="technicalDetails"
                      className="block mb-2  text-grey600 text-[14px]"
                    >
                      Technical Data
                    </label>
                    <TextEditor
                      setValue={(val) => setTechnicalDetails(val)}
                      value={technicalDetails}
                      name="technicalDetails"
                    />
                  </div>
                  <div className="w-full flex md:flex-row flex-col gap-4">
                    <div className="md:w-1/2 w-full">
                      <label htmlFor="min_purchase_qtn" className="block mb-2 text-grey600 text-[14px]">
                        Min Purchase
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.1"
                        id="min_purchase_qtn"
                        name="min_purchase_qtn"
                        value={minPurchaseQtn}
                        onChange={(e) => {
                          const value = e.target.value;
                          setMinPurchaseQtn(value);
                          if (parseInt(value) > parseInt(maxPurchaseQtn)) {
                            setMaxPurchaseQtn(value); // auto-adjust max to match min if needed
                          }
                        }}
                        className="w-full text-grey600 px-4 py-[10px] border-grey300 border-[1px] rounded-[4px] placeholder-gray-500 focus:outline-none focus:ring-0 focus:ring-lightBlue"
                      />
                    </div>
                    <div className="md:w-1/2 w-full">
                      <label htmlFor="max_purchase_qtn" className="block mb-2 text-grey600 text-[14px]">
                        Max Purchase
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.1"
                        id="max_purchase_qtn"
                        name="max_purchase_qtn"
                        value={maxPurchaseQtn}
                        onChange={(e) => {
                          const value = e.target.value;
                          if (parseInt(value) >= parseInt(minPurchaseQtn)) {
                            setMaxPurchaseQtn(value);
                          }
                        }}
                        className="w-full text-grey600 px-4 py-[10px] border-grey300 border-[1px] rounded-[4px] placeholder-gray-500 focus:outline-none focus:ring-0 focus:ring-lightBlue"
                      />
                    </div>
                  </div>



                  <div className="w-full">
                    <label
                      htmlFor="media"
                      className="block mb-2  text-grey600 text-[14px]"
                    >
                      Media
                    </label>
                    <FileUpload onFileSelect={(files) => setMediaUpload(files)} file={mediaUpload} multiple={true} showPreview={true} />
                  </div>
                  <div className="w-full">
                    <label
                      htmlFor="thumbnailUpload"
                      className="block mb-2  text-grey600 text-[14px]"
                    >
                      Thumbnail Image
                    </label>
                    <FileUpload onFileSelect={setThumbnailUpload} file={thumbnailUpload} />
                  </div>
                  {errors.thumbnailUpload && (
                    <div className="text-red text-sm mt-1">{errors.thumbnailUpload}</div>
                  )}

                  <div className="w-full">
                    <label
                      htmlFor="hoverImage"
                      className="block mb-2  text-grey600 text-[14px]"
                    >
                      Hover Image
                    </label>
                    <FileUpload onFileSelect={(files) => setHoverImage(files)} file={hoverImage} multiple={false} showPreview={true} />

                  </div>
                  <div className="w-full">
                    <label
                      htmlFor="ProductVideo"
                      className="block mb-2  text-grey600 text-[14px]"
                    >
                      Product Video
                    </label>
                    <FileUpload onFileSelect={setProductVideo} file={productVideo} multiple={false} showPreview={true} name="product-video" video={true} />
                    {/* <VideoInput width={400} height={300} /> */}
                  </div>

                </div>
                <div className="bg-primary  rounded-xl py-5 px-5 flex flex-col gap-4">
                  <h6 className="text-blackPri ">Pricing</h6>
                  <div className="flex flex-col gap-2">
                    <div className="w-full flex md:flex-row flex-col gap-4">
                      <div className="md:w-1/2 w-full">
                        <label
                          htmlFor="price"
                          className="block mb-2  text-grey600 text-[14px]"
                        >
                          Price
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="0.1"
                          id="price"
                          maxLength={100}
                          value={price}
                          name="price"
                          onChange={(e) => {
                            setPrice(e.target.value);
                          }}
                          placeholder=""
                          className="w-full text-grey600  px-4 py-[10px] border-grey300 border-[1px]   rounded-[4px]  placeholder-gray-500 focus:outline-none focus:ring-0 focus:ring-lightBlue"
                        />
                        {errors.price && touched.price && (
                          <div className="text-red text-sm mt-1">{errors.price}</div>
                        )}
                      </div>
                      <div className="md:w-1/2 w-full">
                        <label
                          htmlFor="pricingCateg"
                          className="block mb-2  text-grey600 text-[14px]"
                        >
                          Compare-at price
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="0.1"
                          id="pricingCateg"
                          name="compare_price"
                          maxLength={100}
                          value={pricingCateg}
                          onChange={(e) => {
                            setPricingCateg(e.target.value);
                          }}
                          placeholder=""
                          className="w-full text-grey600  px-4 py-[10px] border-grey300 border-[1px]   rounded-[4px]  placeholder-gray-500 focus:outline-none focus:ring-0 focus:ring-lightBlue"
                        />
                      </div>
                      <div className="md:w-1/2 w-full">
                        <label htmlFor="pricingCateg" className="block mb-2 text-grey600 text-[14px]">
                          Quantity
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="0.1"
                          id="quantity"
                          name="quantity"
                          maxLength={100}
                          value={quantity}
                          onChange={(e) => {
                            setQuantity(e.target.value);
                          }}
                          placeholder="Quantity"
                          className="w-full text-grey600  px-4 py-[10px] border-grey300 border-[1px]   rounded-[4px]  placeholder-gray-500 focus:outline-none focus:ring-0 focus:ring-lightBlue"
                        />
                      </div>
                    </div>
                    <div className="flex flex-row items-center">
                      <input
                        type="checkbox"
                        id="isChargeTax"

                        checked={isChargeTax}
                        onChange={(e) => setIsChargeTax(e.target.checked)}
                        className="w-4 h-4 border-gray-300 rounded focus:ring-2 focus:ring-gray-500"
                      />
                      <label
                        htmlFor="isChargeTax"
                        className="ml-2 text-grey600 text-[14px]"
                      >
                        Charge Tax on this product
                      </label>
                    </div>
                  </div>
                  <p className="text-grey400 text-[12px] mt-2">
                    Manage International Pricing is for store purpose  only
                  </p>
                </div>
                <div className="bg-primary  rounded-xl py-5 px-5 flex flex-col gap-4">
                  <h6 className="text-blackPri ">Shipping</h6>
                  <div className="flex flex-col gap-2">
                    <div className="flex flex-row items-center">
                      <input
                        type="checkbox"
                        id="shipping"
                        checked={shipping}
                        onChange={(e) => setShipping(e.target.checked)}
                        className="w-4 h-4 border-gray-300 rounded focus:ring-2 focus:ring-gray-500"
                      />
                      <label
                        htmlFor="shipping"
                        className="ml-2 text-grey600 text-[14px]"
                      >
                        This is a physical product
                      </label>
                    </div>
                  </div>
                  <div className="w-full flex md:flex-row flex-col gap-4">
                    {/* Cost Per Item Input */}
                    <div className="md:w-40 w-full">
                      <label htmlFor="costPrItem" className="block mb-2 text-grey600 text-[14px]">
                        Weight

                      </label>
                      <input
                        type="number"
                        min="0"
                        id="weight"
                        step="0.1"
                        name="weight"
                        maxLength={100}
                        value={weight}
                        onChange={(e) => setWeight(e.target.value)}
                        placeholder=""
                        className="w-full text-grey600 px-4 py-[8px] border-grey300 border-[1px] rounded-[4px] placeholder-gray-500 focus:outline-none focus:ring-0 focus:border-lightBlue"
                      />
                      {errors.weight && touched.weight && (
                        <div className="text-red text-sm mt-1">{errors.weight}</div>
                      )}
                    </div>

                    {/* Select Dropdown */}
                    <div className="md:w-32 w-full">
                      <label htmlFor="unit" className="block mb-2 text-grey600 text-[14px]">
                        Unit
                      </label>
                      <select
                        id="unit"
                        name="weight_unit"
                        className="w-full text-grey600 px-4 py-[12px] border-grey300 border-[1px] rounded-[4px] bg-white focus:outline-none focus:ring-0 focus:border-lightBlue cursor-pointer"
                      >
                        <option value="kg">Kg</option>
                        <option value="gm">Gm</option>
                        <option value="li">Li</option>
                      </select>
                    </div>
                  </div>
                  <div className="w-full flex md:flex-row flex-col gap-4">
                    {/* Length Input */}
                    <div className="md:w-40 w-full">
                      <label className="block mb-2 text-grey600 text-[14px]">Length</label>
                      <input
                        type="number"
                        min="0"
                        step="0.1"
                        maxLength={100}
                        value={lenght}
                        name="lenght"
                        onChange={(e) => setLenght(e.target.value)}
                        className="w-full text-grey600 px-4 py-[10px] border-grey300 border-[1px] rounded-[4px] placeholder-gray-500 focus:outline-none focus:ring-0 focus:border-lightBlue"
                      />
                      {errors.lenght && touched.lenght && (
                        <div className="text-red text-sm mt-1">{errors.lenght}</div>
                      )}
                    </div>

                    {/* Length Unit Dropdown */}
                    <div className="md:w-32 w-full">
                      <label className="block mb-2 text-grey600 text-[14px]">Unit</label>
                      <select
                        name="lenght_unit"
                        className="w-full text-grey600 px-4 py-[13px] border-grey300 border-[1px] rounded-[4px] bg-white focus:outline-none focus:ring-0 focus:border-lightBlue cursor-pointer"
                        value={lenght_unit}
                        onChange={(e) => setLenght_unit(e.target.value)}>


                        <option value="m">m</option>
                        <option value="cm">cm</option>
                        <option value="mm">mm</option>
                      </select>
                    </div>

                    {/* Height Input */}
                    <div className="md:w-40 w-full">
                      <label className="block mb-2 text-grey600 text-[14px]">Height</label>
                      <input
                        type="number"
                        min="0"
                        step="0.1"
                        name="height"
                        maxLength={100}
                        value={height}
                        onChange={(e) => setHeight(e.target.value)}
                        className="w-full text-grey600 px-4 py-[10px] border-grey300 border-[1px] rounded-[4px] placeholder-gray-500 focus:outline-none focus:ring-0 focus:border-lightBlue"
                      />
                      {errors.height && touched.height && (
                        <div className="text-red text-sm mt-1">{errors.height}</div>
                      )}
                    </div>

                    {/* Height Unit Dropdown */}
                    <div className="md:w-32 w-full">
                      <label className="block mb-2 text-grey600 text-[14px]">Unit</label>
                      <select
                        name="height_unit"
                        className="w-full text-grey600 px-4 py-[13px] border-grey300 border-[1px] rounded-[4px] bg-white focus:outline-none focus:ring-0 focus:border-lightBlue cursor-pointer"
                        value={height_unit}
                        onChange={(e) => setHeight_unit(e.target.value)}>


                        <option value="inch">Inch</option>
                        <option value="cm">cm</option>
                        <option value="mm">mm</option>
                      </select>
                    </div>

                    {/* Width Input */}
                    <div className="md:w-40 w-full">
                      <label className="block mb-2 text-grey600 text-[14px]">Width</label>
                      <input
                        type="number"
                        min="0"
                        step="0.1"
                        name="width"
                        maxLength={100}
                        value={width}
                        onChange={(e) => setWidth(e.target.value)}
                        className="w-full text-grey600 px-4 py-[10px] border-grey300 border-[1px] rounded-[4px] placeholder-gray-500 focus:outline-none focus:ring-0 focus:border-lightBlue"
                      />
                      {errors.width && touched.width && (
                        <div className="text-red text-sm mt-1">{errors.width}</div>
                      )}
                    </div>

                    {/* Width Unit Dropdown */}
                    <div className="md:w-32 w-full">
                      <label className="block mb-2 text-grey600 text-[14px]">Unit</label>
                      <select
                        name="width_unit"
                        className="w-full text-grey600 px-4 py-[13px] border-grey300 border-[1px] rounded-[4px] bg-white focus:outline-none focus:ring-0 focus:border-lightBlue cursor-pointer"
                        value={width_unit}
                        onChange={(e) => setWidth_unit(e.target.value)}>
                        <option value="w">Inch</option>
                        <option value="cm">cm</option>
                        <option value="mm">mm</option>
                      </select>
                    </div>
                  </div>


                </div>


              </div>

              <div className="flex flex-col md:col-span-4 col-span-12 gap-5">
                <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
                  <div className="w-full">
                    <label
                      htmlFor="status"
                      className="block mb-2  text-grey600 text-[14px]"
                    >
                      Status
                    </label>
                    <div className="border-grey300 border-[1px]   rounded-[4px]">
                      <CustomSelectDropdown
                        data={ProductStatusTypes}
                        selectedValue={statusSel}
                        handleChange={(val) => {
                          setStatusSel(val);
                        }}
                      />
                    </div>
                  </div>
                </div>
                <div className="bg-primary  rounded-xl py-5 px-5 flex flex-col gap-4">
                  <h6 className="text-blackPri ">Featured Product</h6>

                  <div className="flex flex-row items-center">
                    <input
                      type="checkbox"
                      id="isFeatured"
                      checked={isFeatured}
                      onChange={(e) => setIsFeatured(e.target.checked)}
                      className="w-4 h-4 border-gray-300 rounded focus:ring-2 focus:ring-gray-500"
                    />
                    <label
                      htmlFor="isFeatured"
                      className="ml-2 text-grey600 text-[14px]"
                    >
                      Is Featured
                    </label>
                  </div>

                  <div className="flex flex-row items-center">
                    <input
                      type="checkbox"
                      id="isSalesChannels"
                      checked={isSalesChannels}
                      onChange={(e) => setIsSalesChannels(e.target.checked)}
                      className="w-4 h-4 border-gray-300 rounded focus:ring-2 focus:ring-gray-500"
                    />
                    <label
                      htmlFor="isSalesChannels"
                      className="ml-2 text-grey600 text-[14px]"
                    >
                      Is Trending
                    </label>
                  </div>
                </div>
                <div className="bg-primary  rounded-xl py-5 px-5 flex flex-col gap-4">
                  <h6 className="text-blackPri ">Product Organization</h6>
                  <div className=" w-full">
                    <label
                      htmlFor="tags"
                      className="block mb-2  text-grey600 text-[14px]"
                    >
                      Category
                    </label>
                    <CategorySection onVariantsChange={handleVariantsChange} />
                    {errors.category && (
                      <div className="text-red text-sm mt-1">{errors.category}</div>
                    )}
                  </div>

                  <div className=" w-full">
                    <label
                      htmlFor="tags"
                      className="block mb-2  text-grey600 text-[14px]"
                    >
                      Tags
                    </label>
                    <TagsSection onTagChange={handleTagChange} />
                  </div>


                </div>
                <div className="bg-primary  rounded-xl py-5 px-5 flex flex-col gap-4">
                  <div className=" w-full">
                    <label
                      htmlFor="TT"
                      className="block mb-2  text-grey600 text-[14px]"
                    >
                      Meta Title
                    </label>
                    <input
                      type="text"
                      id="TT"
                      maxLength={100}
                      value={TT}
                      onChange={(e) => {
                        setTT(e.target.value);
                      }}
                      placeholder=""
                      className="w-full text-grey600  px-4 py-[10px] border-grey300 border-[1px]   rounded-[4px]  placeholder-gray-500 focus:outline-none focus:ring-0 focus:ring-lightBlue"
                    />
                  </div>
                  <div className="w-full">
                    <label
                      htmlFor="metadescription"
                      className="block mb-2  text-grey600 text-[14px]"
                    >
                      Meta  Description
                    </label>
                    <TextEditor
                      setValue={(val) => setMetaDescription(val)}
                      value={metadescription}
                    />
                  </div>
                  <div className="w-full">
                    <label
                      htmlFor="media"
                      className="block mb-2  text-grey600 text-[14px]"
                    >
                      Meta Image
                    </label>
                    <FileUpload onFileSelect={(files) => setMetaImage(files)} file={metaImage} multiple={false} showPreview={true} />
                    {/* <FileUpload setFile={setMediaUpload} file={mediaUpload} /> */}
                  </div>
                </div>

                <div className="bg-primary  rounded-xl py-5 px-5 flex flex-col gap-4">
                  <h6 className="text-blackPri ">Product Identification</h6>

                  <div className=" w-full">
                    <label
                      htmlFor="TT"
                      className="block mb-2  text-grey600 text-[14px]"
                    >
                      HSN Code
                    </label>
                    {/* <input
                      type="text"
                      id="TT"
                      maxLength={100}
                      value={TT}
                      onChange={(e) => {
                        setTT(e.target.value);
                      }}
                      placeholder=""
                      className="w-full text-grey600  px-4 py-[10px] border-grey300 border-[1px]   rounded-[4px]  placeholder-gray-500 focus:outline-none focus:ring-0 focus:ring-lightBlue"
                    /> */}
                    <HsnCodeSection onHsnCodeChange={handleHsnCodeChange} />
                    {errors.hsnCode && (
                      <div className="text-red text-sm mt-1">{errors.hsnCode}</div>
                    )}
                  </div>
                  <div className=" w-full">
                    <label
                      htmlFor="sku"
                      className="block mb-2  text-grey600 text-[14px]"
                    >
                      SKU/PART Number
                    </label>
                    <input
                      type="text"
                      id="sku"
                      name="sku"
                      maxLength={100}
                      value={sku}
                      onChange={(e) => {
                        setSku(e.target.value);
                      }}
                      placeholder=""
                      className="w-full text-grey600  px-4 py-[10px] border-grey300 border-[1px]   rounded-[4px]  placeholder-gray-500 focus:outline-none focus:ring-0 focus:ring-lightBlue"
                    />
                    {errors.sku && touched.sku && (
                      <div className="text-red text-sm mt-1">{errors.sku}</div>
                    )}
                  </div>
                  <div className="w-full">
                    <label htmlFor="brand" className="block mb-2 text-grey600 text-[14px]">
                      Brand
                    </label>
                    <select
                      id="brand"
                      value={brand}
                      onChange={(e) => setBrand(e.target.value)}
                      className="w-full text-grey600 px-4 py-[10px] border-grey300 border-[1px] rounded-[4px] bg-white focus:outline-none focus:ring-0 focus:border-lightBlue cursor-pointer"
                    >
                      <option value="">Select a brand</option>
                      {brands.map((b) => (
                        <option key={b.value} value={b.value}>
                          {b.label}
                        </option>
                      ))}
                    </select>
                  </div>

                </div>
              </div>

            </div>
            <div className="w-full pt-5" >
              <VariantsSection sku={sku} price={price} onVariantChange={setVariantAttributes} />
              {/* <VariantsSection sku={sku} price={price} /> */}
              <div className="w-full mt-4 relative flex justify-end  mb-2  float-left">
                <button type="submit" disabled={isSubmitting} className="save-button">
                  {isSubmitting ? "Saving..." : "Save"}
                </button>
              </div>
            </div>
          </Form>
        )}
      </Formik>


    </div>
  );
};
export default AddProduct;
