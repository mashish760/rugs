import { useState, useEffect } from "react";
import { Formik, Form } from "formik";
import MotionComp from "../../sharedComponents/MotionComp";
import TextEditor from "../../sharedComponents/TextEditor";
import FileUpload from "../../sharedComponents/FileUpload";
import CustomSelectDropdown from "../../sharedComponents/CustomSelect";
import { ProductStatusTypes } from "../../constant";
import BackButton from "../../sharedComponents/BackButton";
import TagsSection from "../../pages/TagsSection";
import VariantsSection from "../../components/ProductsComp/VariantsSection";
import CategorySection from "../../pages/CategorySection";
import { useSetterRow } from "../../hooks/setterRow";
import {
  updateProductApi,
  viewProductApi,
  brandListApi,
} from "../../constant/url";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useNavigate, useParams } from "react-router-dom";
import { useSetter } from "../../hooks/setter";
import HsnCodeSection from "../../pages/HsnCodeSection";
const EditProduct = () => {
  const { callSetter } = useSetter();
  const { callSetterRow } = useSetterRow();
  const { id } = useParams();
  const navigate = useNavigate();
  // const [hoverImage, setHoverImage] = useState(null);

  // Form state
  const [formData, setFormData] = useState({
    title: "",
    metadescription: "",
    description: "",
    productDetails: "",
    technicalDetails: "",
    lenght: "",
    height: "",
    width: "",
    mediaUpload: [],
    thumbnailUpload: null,
    productVideo: null,
    metaImage: null,
    hoverImage: null,
    statusSel: "1",
    isFeatured: false,
    price: "",
    pricingCateg: "",
    quantity: false,
    isChargeTax: true,
    weight: "",
    category: [],
    tag: [],
    isSalesChannels: false,
    TT: "",
    sku: "",
    weight_unit: "kg",
    lenght_unit: "cm",
    height_unit: "cm",
    width_unit: "cm",
    hsnCode: "",
    brand: "",
  });
  const [categoryData, setCategoryData] = useState([]);
  const [hsnCodeData, setHsnCodeData] = useState([]);
  const [tagData, setTagData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [variantAttributes, setVariantAttributes] = useState([]);
  const [variantGroupsData, setVariantGroupsData] = useState([]);
  const [variantGroupsRowData, setVariantGroupsRowData] = useState([]);
  const [brands, setBrands] = useState([]);
  const [sku, setSku] = useState("");
  const [quantity, setQuantity] = useState(0);
  const [price, setPrice] = useState("");
  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "brand") {
      const selectedBrand = brands.find((b) => b.value === parseInt(value));
      setFormData((prev) => ({
        ...prev,
        brand: selectedBrand?.value || null, // ✅ store the whole brand object
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleFileUpload = (name, files) => {
    setFormData((prev) => ({
      ...prev,
      [name]: files,
    }));
  };

  const handleVariantsChange = (data) => {
    const categories = data.filter((c) => c.level === "category");
    const subCategory = data.find((c) => c.level === "subcategory") || null;
    setFormData((prev) => ({
      ...prev,
      category: data,
      subCategory: subCategory ? subCategory.id : null,
    }));
  };
  const handleHsnCodeChange = (data) => {
    setFormData((prev) => ({
      ...prev,
      hsnCode: data,
    }));
  };

  const handleTagChange = (data) => {
    setFormData((prev) => ({
      ...prev,
      tag: data,
    }));
  };

  const getUrl = (item) => {
    if (!item) return null;
    if (Array.isArray(item)) {
      return item.map((i) => i?.id || i);
    }
    return item.id || item;
  };

  useEffect(() => {
    if (id) {
      viewProductFun();
    }
  }, [id]);

  useEffect(() => {
    getBrandListFun();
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
        const brandList = product?.brands?.map((brand) => ({
          value: brand?.id,
          label: brand?.name,
        }));
        setBrands(brandList);
      }
    } catch (error) {
      console.error("Error fetching product:", error);
      toast.error("Failed to load product data");
    } finally {
      setIsLoading(false);
    }
  };

  const viewProductFun = async () => {
    setIsLoading(true);
    try {
      const response = await callSetter({
        url: `${viewProductApi}/${id}`,
      });

      if (response?.status) {
        const product = response.data;
        const variantGroups = product?.attributes?.map((group) => ({
          id: group?.id,
          name: group?.name,
          selectedValues: group?.values?.map((value) => value?.name),
          selectedValueIds: group?.values?.map((value) => value?.id),
          isMulti: true,
          attributeId: group?.id,
        }));
        setVariantGroupsData(variantGroups);
        setVariantGroupsRowData(product?.variants);
        console.log(
          product?.categories,
          "(((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((("
        );
        if (product?.subCategories) {
          const updatedCategories = [
            ...(product?.categories || []),
            product.subCategories,
          ];
          setCategoryData(updatedCategories);
        } else {
          setCategoryData(product?.categories);
        }
        setHsnCodeData(product?.hsn_code || []);
        setTagData(product?.tags || []);
        setPrice(product?.price);
        setSku(product?.sku);
        setQuantity(product?.quantity);
        setFormData({
          title: product.title || "",
          description: product.description || "",
          productDetails: product.detail || "",
          technicalDetails: product.technical_detail || "",
          metadescription: product.meta_description || "",
          lenght: product.lenght || "",
          height: product.height || "",
          width: product.width || "",
          mediaUpload: product.media || [],
          thumbnailUpload: product.thumbnail_url || null,
          productVideo: product.video_url || null,
          metaImage: product.meta_image_url || null,
          hoverImage: product.hover_image_url || null,
          statusSel:
            product.status === "active"
              ? "1"
              : product.status === "draft"
              ? "2"
              : "3",
          isFeatured:
            product.is_featured === true || product.is_featured === "yes",
          price: product.price || "",
          pricingCateg: product.compare_price || "",
          quantity: product.quantity || false,
          isChargeTax: product.tax === true || product.tax === "yes",
          weight: product.weight || "",
          category: product.categories || [],
          subCategory: product.subCategories || 0,
          // category: product.categories || [],
          tag: product.tags || [],
          isSalesChannels:
            product.is_trending === true || product.is_trending === "yes",
          TT: product.meta_title || "",
          sku: product.sku || "",
          weight_unit: product.weight_unit || "kg",
          lenght_unit: product.lenght_unit || "cm",
          height_unit: product.height_unit || "cm",
          width_unit: product.width_unit || "cm",
          hsnCode: product.hsn_code || "",
          min_purchase_qtn: product.min_purchase_qtn || null,
          max_purchase_qtn: product.max_purchase_qtn || null,
          is_shipping: product.is_shipping || 0,
          brand: product?.brand || {},
        });
      }
    } catch (error) {
      console.error("Error fetching product:", error);
      toast.error("Failed to load product data");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (values, { setSubmitting }) => {
    try {
      console.log(
        //values,
        formData.hoverImage?.id,
        "&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&77777777777777777777777777"
      );
      const productData = {
        ...(id && { id }),
        media: getUrl(formData.mediaUpload),
        thumbnail_image: getUrl(formData.thumbnailUpload),
        product_video: getUrl(formData.productVideo),
        meta_image: getUrl(formData.metaImage),
        hover_image: formData.hoverImage?.id
          ? getUrl(formData.hoverImage)
          : null,
        title: formData.title,
        description: formData.description,
        detail: formData.productDetails,
        technical_detail: formData.technicalDetails,
        meta_title: formData.TT,
        meta_description: formData.metadescription,
        status:
          formData.statusSel === "1"
            ? "active"
            : formData.statusSel === "2"
            ? "draft"
            : "archived",
        is_featured: formData.isFeatured ? "yes" : "no",
        is_trending: formData.isSalesChannels ? "yes" : "no",
        category: formData.category
          .filter((c) => c.level === "category")
          .map((c) => c.id),
        sub_category:
          formData.subCategory ||
          formData.category.find((c) => c.level === "subCategory")?.id ||
          undefined,
        tags: formData.tag[0]?.values || formData.tag,
        price: formData.price || 0,
        compare_price: formData.pricingCateg || 0,
        is_charge_tax: formData.isChargeTax ? "yes" : "no",
        is_shipping: formData.is_shipping ? 1 : 0,
        weight: formData.weight || 0,
        weight_unit: formData.weight_unit,
        lenght: formData.lenght || 0,
        lenght_unit: formData.lenght_unit,
        height: formData.height || 0,
        height_unit: formData.height_unit,
        width: formData.width || 0,
        width_unit: formData.width_unit,
        sku: formData.sku,
        min_purchase_qtn: formData.min_purchase_qtn || 0,
        max_purchase_qtn: formData.max_purchase_qtn || 0,
        hsn_code: formData.hsnCode[0]?.values[0] || 0,
        quantity: formData.quantity || 0,
        attribute: variantAttributes || [],
        variants: values.variants || [],
        brand: formData.brand?.id || null,
      };
      const response = await callSetterRow({
        url: `${updateProductApi}/${id}`,
        bodyData: productData,
      });

      if (response?.status) {
        toast.success(response?.msg || "Product updated successfully");
        // setTimeout(() => {
        //   navigate("/products");
        // }, 2000);
      } else {
        //toast.error(response?.msg || "Failed to update product");
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      toast.error("Error submitting form");
    } finally {
      setSubmitting(false);
    }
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
    is_featured: false,
    is_trending: false,
    tags: [],
    meta_title: "",
    meta_description: "",
    meta_image: null,
    hsn_code: "",
    sku: "",
    weight: 0,
    lenght: 0,
    height: 0,
    width: 0,
    status: "active",
    category: [],
    product_details: "",
    technical_details: "",
  };

  return (
    <div className="w-full py-6 px-6 flex flex-col">
      <div className="w-full flex md:flex-row flex-col justify-between md:items-center mb-6 mt-2 gap-2">
        <MotionComp direction={"left"}>
          <div className="flex flex-row justify-end align-middle items-center gap-2">
            <BackButton />
            <h1 className="text-textPri font-bold text-[18px]">
              {id ? "Edit Product" : "Add Product"}
            </h1>
          </div>
        </MotionComp>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <p>Loading product data...</p>
        </div>
      ) : (
        <Formik initialValues={initialValues} onSubmit={handleSubmit}>
          {({ isSubmitting }) => (
            <Form className="w-full">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                {/* Left Column */}
                <div className="flex flex-col md:col-span-8 col-span-12 gap-5">
                  {/* Product Information */}
                  <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
                    <div className="w-full">
                      <label
                        htmlFor="title"
                        className="block mb-2 text-grey600 text-[14px]"
                      >
                        Title
                      </label>
                      <input
                        type="text"
                        id="title"
                        name="title"
                        maxLength={100}
                        value={formData.title}
                        onChange={handleChange}
                        className="w-full text-grey600 px-4 py-[10px] border-grey300 border-[1px] rounded-[4px] placeholder-gray-500 focus:outline-none focus:ring-0 focus:ring-lightBlue"
                      />
                    </div>

                    <div className="w-full">
                      <label
                        htmlFor="description"
                        className="block mb-2 text-grey600 text-[14px]"
                      >
                        Description
                      </label>
                      <TextEditor
                        setValue={(value) =>
                          setFormData((prev) => ({
                            ...prev,
                            description: value,
                          }))
                        }
                        value={formData.description}
                        name="description"
                      />
                    </div>

                    <div className="w-full">
                      <label
                        htmlFor="productDetails"
                        className="block mb-2 text-grey600 text-[14px]"
                      >
                        Product Details
                      </label>
                      <TextEditor
                        setValue={(value) =>
                          setFormData((prev) => ({
                            ...prev,
                            productDetails: value,
                          }))
                        }
                        value={formData.productDetails}
                        name="productDetails"
                      />
                    </div>

                    <div className="w-full">
                      <label
                        htmlFor="technicalDetails"
                        className="block mb-2 text-grey600 text-[14px]"
                      >
                        Technical Data
                      </label>
                      <TextEditor
                        setValue={(value) =>
                          setFormData((prev) => ({
                            ...prev,
                            technicalDetails: value,
                          }))
                        }
                        value={formData.technicalDetails}
                        name="technicalDetails"
                      />
                    </div>
                    <div className="w-full flex md:flex-row flex-col gap-4">
                      <div className="md:w-1/2 w-full">
                        <label
                          htmlFor="min_purchase_qtn"
                          className="block mb-2 text-grey600 text-[14px]"
                        >
                          Min Purchase
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="0.1"
                          id="min_purchase_qtn"
                          name="min_purchase_qtn"
                          value={formData.min_purchase_qtn}
                          onChange={handleChange}
                          className="w-full text-grey600 px-4 py-[10px] border-grey300 border-[1px] rounded-[4px] placeholder-gray-500 focus:outline-none focus:ring-0 focus:ring-lightBlue"
                        />
                      </div>
                      <div className="md:w-1/2 w-full">
                        <label
                          htmlFor="max_purchase_qtn"
                          className="block mb-2 text-grey600 text-[14px]"
                        >
                          Max Purchase
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="0.1"
                          id="max_purchase_qtn"
                          name="max_purchase_qtn"
                          value={formData.max_purchase_qtn}
                          onChange={handleChange}
                          className="w-full text-grey600 px-4 py-[10px] border-grey300 border-[1px] rounded-[4px] placeholder-gray-500 focus:outline-none focus:ring-0 focus:ring-lightBlue"
                        />
                      </div>
                    </div>

                    <div className="w-full">
                      <label
                        htmlFor="media"
                        className="block mb-2 text-grey600 text-[14px]"
                      >
                        Media
                      </label>
                      <FileUpload
                        onFileSelect={(files) =>
                          handleFileUpload("mediaUpload", files)
                        }
                        file={formData.mediaUpload}
                        multiple={true}
                        showPreview={true}
                      />
                    </div>

                    <div className="w-full">
                      <label
                        htmlFor="thumbnailUpload"
                        className="block mb-2 text-grey600 text-[14px]"
                      >
                        Thumbnail Image
                      </label>
                      <FileUpload
                        onFileSelect={(file) =>
                          handleFileUpload("thumbnailUpload", file)
                        }
                        file={formData.thumbnailUpload}
                        multiple={false}
                        showPreview={true}
                      />
                    </div>
                    <div className="w-full">
                      <label
                        htmlFor="hoverImage"
                        className="block mb-2  text-grey600 text-[14px]"
                      >
                        Hover Image
                      </label>
                      <FileUpload
                        onFileSelect={(file) =>
                          handleFileUpload("hoverImage", file)
                        }
                        file={formData.hoverImage}
                        multiple={false}
                        showPreview={true}
                      />
                    </div>
                    <div className="w-full">
                      <label
                        htmlFor="ProductVideo"
                        className="block mb-2 text-grey600 text-[14px]"
                      >
                        Product Video
                      </label>
                      <FileUpload
                        onFileSelect={(file) =>
                          handleFileUpload("productVideo", file)
                        }
                        file={formData.productVideo}
                        multiple={false}
                        showPreview={true}
                        name="product-video"
                        video={true}
                      />
                    </div>
                  </div>

                  {/* Pricing Section */}
                  <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
                    <h6 className="text-blackPri">Pricing</h6>
                    <div className="flex flex-col gap-2">
                      <div className="w-full flex md:flex-row flex-col gap-4">
                        <div className="md:w-1/2 w-full">
                          <label
                            htmlFor="price"
                            className="block mb-2 text-grey600 text-[14px]"
                          >
                            Price
                          </label>
                          <input
                            type="number"
                            min="0"
                            step="0.1"
                            id="price"
                            name="price"
                            value={formData.price}
                            onChange={handleChange}
                            className="w-full text-grey600 px-4 py-[10px] border-grey300 border-[1px] rounded-[4px] placeholder-gray-500 focus:outline-none focus:ring-0 focus:ring-lightBlue"
                          />
                        </div>
                        <div className="md:w-1/2 w-full">
                          <label
                            htmlFor="pricingCateg"
                            className="block mb-2 text-grey600 text-[14px]"
                          >
                            Compare-at price
                          </label>
                          <input
                            type="number"
                            min="0"
                            step="0.1"
                            id="pricingCateg"
                            name="pricingCateg"
                            value={formData.pricingCateg}
                            onChange={handleChange}
                            className="w-full text-grey600 px-4 py-[10px] border-grey300 border-[1px] rounded-[4px] placeholder-gray-500 focus:outline-none focus:ring-0 focus:ring-lightBlue"
                          />
                        </div>
                        <div className="md:w-1/2 w-full">
                          <label
                            htmlFor="pricingCateg"
                            className="block mb-2 text-grey600 text-[14px]"
                          >
                            Quantity
                          </label>
                          <input
                            type="number"
                            id="quantity"
                            name="quantity"
                            min="0"
                            step="0.1"
                            value={formData.quantity}
                            onChange={handleChange}
                            readOnly
                            className="w-full text-grey600 px-4 py-[10px] border-grey300 border-[1px] rounded-[4px] placeholder-gray-500 focus:outline-none focus:ring-0 focus:ring-lightBlue"
                            style={{
                              backgroundColor: "#f5f5f5",
                              color: "#333",
                              cursor: "default",
                              border: "none",
                            }}
                          />
                        </div>
                      </div>
                      {/* <div className="flex flex-row items-center">
                        <input
                          type="checkbox"
                          id="isChargeTax"
                          name="isChargeTax"
                          checked={formData.isChargeTax}
                          onChange={handleChange}
                          className="w-4 h-4 border-gray-300 rounded focus:ring-2 focus:ring-gray-500"
                        />
                        <label
                          htmlFor="isChargeTax"
                          className="ml-2 text-grey600 text-[14px]"
                        >
                          Charge Tax on this product
                        </label>
                      </div> */}
                    </div>
                    <p className="text-grey400 text-[12px] mt-2">
                      Manage International Pricing is for store purpose only
                    </p>
                  </div>

                  {/* Shipping Section */}
                  <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
                    <h6 className="text-blackPri">Shipping</h6>
                    <div className="flex flex-col gap-2">
                      <div className="flex flex-row items-center">
                        <input
                          type="checkbox"
                          id="shipping"
                          name="is_shipping"
                          checked={formData.is_shipping}
                          onChange={handleChange}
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
                      <div className="md:w-40 w-full">
                        <label
                          htmlFor="Weight"
                          className="block mb-2 text-grey600 text-[14px]"
                        >
                          Weight
                        </label>
                        <input
                          type="number"
                          id="Weight"
                          name="weight"
                          value={formData.weight}
                          onChange={handleChange}
                          className="w-full text-grey600 px-4 py-[8px] border-grey300 border-[1px] rounded-[4px] placeholder-gray-500 focus:outline-none focus:ring-0 focus:border-lightBlue"
                        />
                      </div>
                      <div className="md:w-32 w-full">
                        <label
                          htmlFor="weight_unit"
                          className="block mb-2 text-grey600 text-[14px]"
                        >
                          Unit
                        </label>
                        <select
                          id="weight_unit"
                          name="weight_unit"
                          value={formData.weight_unit}
                          onChange={handleChange}
                          className="w-full text-grey600 px-4 py-[12px] border-grey300 border-[1px] rounded-[4px] bg-white focus:outline-none focus:ring-0 focus:border-lightBlue cursor-pointer"
                        >
                          <option value="kg">Kg</option>
                          <option value="gm">Gm</option>
                          <option value="lb">Lb</option>
                        </select>
                      </div>
                    </div>

                    <div className="w-full flex md:flex-row flex-col gap-4">
                      <div className="md:w-40 w-full">
                        <label
                          htmlFor="length"
                          className="block mb-2 text-grey600 text-[14px]"
                        >
                          Length
                        </label>
                        <input
                          type="number"
                          id="lenght"
                          name="lenght"
                          value={formData.lenght}
                          onChange={handleChange}
                          className="w-full text-grey600 px-4 py-[10px] border-grey300 border-[1px] rounded-[4px] placeholder-gray-500 focus:outline-none focus:ring-0 focus:border-lightBlue"
                        />
                      </div>
                      <div className="md:w-32 w-full">
                        <label
                          htmlFor="length_unit"
                          className="block mb-2 text-grey600 text-[14px]"
                        >
                          Unit
                        </label>
                        <select
                          id="lenght_unit"
                          name="lenght_unit"
                          value={formData.lenght_unit}
                          onChange={handleChange}
                          className="w-full text-grey600 px-4 py-[13px] border-grey300 border-[1px] rounded-[4px] bg-white focus:outline-none focus:ring-0 focus:border-lightBlue cursor-pointer"
                        >
                          <option value="m">m</option>
                          <option value="cm">cm</option>
                          <option value="mm">mm</option>
                          <option value="in">in</option>
                        </select>
                      </div>

                      <div className="md:w-40 w-full">
                        <label
                          htmlFor="height"
                          className="block mb-2 text-grey600 text-[14px]"
                        >
                          Height
                        </label>
                        <input
                          type="number"
                          id="height"
                          name="height"
                          value={formData.height}
                          onChange={handleChange}
                          className="w-full text-grey600 px-4 py-[10px] border-grey300 border-[1px] rounded-[4px] placeholder-gray-500 focus:outline-none focus:ring-0 focus:border-lightBlue"
                        />
                      </div>
                      <div className="md:w-32 w-full">
                        <label
                          htmlFor="height_unit"
                          className="block mb-2 text-grey600 text-[14px]"
                        >
                          Unit
                        </label>
                        <select
                          id="height_unit"
                          name="height_unit"
                          value={formData.height_unit}
                          onChange={handleChange}
                          className="w-full text-grey600 px-4 py-[13px] border-grey300 border-[1px] rounded-[4px] bg-white focus:outline-none focus:ring-0 focus:border-lightBlue cursor-pointer"
                        >
                          <option value="m">m</option>
                          <option value="cm">cm</option>
                          <option value="mm">mm</option>
                          <option value="in">in</option>
                        </select>
                      </div>
                    </div>

                    <div className="w-full flex md:flex-row flex-col gap-4">
                      <div className="md:w-40 w-full">
                        <label
                          htmlFor="width"
                          className="block mb-2 text-grey600 text-[14px]"
                        >
                          Width
                        </label>
                        <input
                          type="number"
                          id="width"
                          name="width"
                          value={formData.width}
                          onChange={handleChange}
                          className="w-full text-grey600 px-4 py-[10px] border-grey300 border-[1px] rounded-[4px] placeholder-gray-500 focus:outline-none focus:ring-0 focus:border-lightBlue"
                        />
                      </div>
                      <div className="md:w-32 w-full">
                        <label
                          htmlFor="width_unit"
                          className="block mb-2 text-grey600 text-[14px]"
                        >
                          Unit
                        </label>
                        <select
                          id="width_unit"
                          name="width_unit"
                          value={formData.width_unit}
                          onChange={handleChange}
                          className="w-full text-grey600 px-4 py-[13px] border-grey300 border-[1px] rounded-[4px] bg-white focus:outline-none focus:ring-0 focus:border-lightBlue cursor-pointer"
                        >
                          <option value="m">m</option>
                          <option value="cm">cm</option>
                          <option value="mm">mm</option>
                          <option value="in">in</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Column */}
                <div className="flex flex-col md:col-span-4 col-span-12 gap-5">
                  {/* Status Section */}
                  <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
                    <div className="w-full">
                      <label
                        htmlFor="statusSel"
                        className="block mb-2 text-grey600 text-[14px]"
                      >
                        Status
                      </label>
                      <div className="border-grey300 border-[1px] rounded-[4px]">
                        <CustomSelectDropdown
                          data={ProductStatusTypes}
                          selectedValue={formData.statusSel}
                          handleChange={(value) =>
                            setFormData((prev) => ({
                              ...prev,
                              statusSel: value,
                            }))
                          }
                        />
                      </div>
                    </div>
                  </div>

                  {/* Featured Product Section */}
                  <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
                    <h6 className="text-blackPri">Featured Product</h6>
                    <div className="flex flex-row items-center">
                      <input
                        type="checkbox"
                        id="isFeatured"
                        name="isFeatured"
                        checked={formData.isFeatured}
                        onChange={()=>handleChange({target:{name:'isFeatured',value:formData?.isFeatured?false:true}})}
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
                        name="isSalesChannels"
                        checked={formData.isSalesChannels}
                        onChange={()=>handleChange({target:{name:'isSalesChannels',value:formData?.isSalesChannels?false:true}})}
                        // onChange={handleChange}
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

                  {/* Product Organization */}
                  <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
                    <h6 className="text-blackPri">Product Organization</h6>
                    <div className="w-full">
                      <label
                        htmlFor="tags"
                        className="block mb-2 text-grey600 text-[14px]"
                      >
                        Category
                      </label>
                      <CategorySection
                        onVariantsChange={handleVariantsChange}
                        selectedCategories={categoryData}
                      />
                    </div>
                    <div className="w-full">
                      <label
                        htmlFor="tags"
                        className="block mb-2 text-grey600 text-[14px]"
                      >
                        Tags
                      </label>
                      <TagsSection
                        onTagChange={handleTagChange}
                        selectedTags={tagData}
                      />
                    </div>
                  </div>

                  {/* SEO Section */}
                  <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
                    <div className="w-full">
                      <label
                        htmlFor="TT"
                        className="block mb-2 text-grey600 text-[14px]"
                      >
                        Meta Title
                      </label>
                      <input
                        type="text"
                        id="TT"
                        name="TT"
                        maxLength={100}
                        value={formData.TT}
                        onChange={handleChange}
                        className="w-full text-grey600 px-4 py-[10px] border-grey300 border-[1px] rounded-[4px] placeholder-gray-500 focus:outline-none focus:ring-0 focus:ring-lightBlue"
                      />
                    </div>
                    <div className="w-full">
                      <label
                        htmlFor="metadescription"
                        className="block mb-2 text-grey600 text-[14px]"
                      >
                        Meta Description
                      </label>
                      <TextEditor
                        setValue={(value) =>
                          setFormData((prev) => ({
                            ...prev,
                            metadescription: value,
                          }))
                        }
                        value={formData.metadescription}
                      />
                    </div>
                    <div className="w-full">
                      <label
                        htmlFor="metaImage"
                        className="block mb-2 text-grey600 text-[14px]"
                      >
                        Meta Image
                      </label>
                      <FileUpload
                        onFileSelect={(file) =>
                          handleFileUpload("metaImage", file)
                        }
                        file={formData.metaImage}
                        multiple={false}
                        showPreview={true}
                      />
                    </div>
                  </div>

                  {/* Product Identification */}
                  <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
                    <h6 className="text-blackPri">Product Identification</h6>
                    <div className="w-full">
                      <label
                        htmlFor="hsnCode"
                        className="block mb-2 text-grey600 text-[14px]"
                      >
                        HSN Code
                      </label>
                      {/* <input
                        type="text"
                        id="hsnCode"
                        name="hsnCode"
                        maxLength={100}
                        value={formData.hsnCode}
                        onChange={handleChange}
                        className="w-full text-grey600 px-4 py-[10px] border-grey300 border-[1px] rounded-[4px] placeholder-gray-500 focus:outline-none focus:ring-0 focus:ring-lightBlue"
                      /> */}
                      <HsnCodeSection
                        onHsnCodeChange={handleHsnCodeChange}
                        selectedCategories={[
                          { id: hsnCodeData?.id, name: hsnCodeData?.code },
                        ]}
                      />
                    </div>
                    <div className="w-full">
                      <label
                        htmlFor="sku"
                        className="block mb-2 text-grey600 text-[14px]"
                      >
                        SKU/PART Number
                      </label>
                      <input
                        type="text"
                        id="sku"
                        name="sku"
                        maxLength={100}
                        value={formData.sku}
                        onChange={handleChange}
                        className="w-full text-grey600 px-4 py-[10px] border-grey300 border-[1px] rounded-[4px] placeholder-gray-500 focus:outline-none focus:ring-0 focus:ring-lightBlue"
                      />
                    </div>
                    <div className="w-full">
                      <label
                        htmlFor="brand"
                        className="block mb-2 text-grey600 text-[14px]"
                      >
                        Brand
                      </label>
                      <select
                        id="brand"
                        name="brand" // ✅ important
                        value={formData.brand?.id}
                        onChange={handleChange}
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

              {/* Submit Button */}

              <div className="w-full pt-5">
                <VariantsSection
                  sku={sku}
                  price={price}
                  quantity={quantity}
                  onVariantChange={setVariantAttributes}
                  variantGroups={variantGroupsData}
                  variantGroupsRow={variantGroupsRowData}
                />
                <div className="w-full mt-4 relative flex justify-end mb-2 float-left">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="black-button px-4 py-2 rounded"
                  >
                    {isSubmitting ? "Saving..." : "Save"}
                  </button>
                </div>
              </div>
            </Form>
          )}
        </Formik>
      )}
    </div>
  );
};

export default EditProduct;
