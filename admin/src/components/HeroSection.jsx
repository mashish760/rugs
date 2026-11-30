import { useState, useEffect } from "react";
import {
  homeCreateOrUpdateApi,
  homepageViewApi,
  homepageChangeStatusApi,
  homepageDeleteApi,
} from "../constant/url";
import { useSetterRow } from "../hooks/setterRow";
import { useSetter } from "../hooks/setter";
import TextEditor from "../sharedComponents/TextEditor";
import FileUpload from "../sharedComponents/FileUpload";
import { Formik, Form, Field } from "formik";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Plus, Trash2, ChevronDown, ChevronUp } from "lucide-react";

const HeroSection = () => {
  const { callSetterRow } = useSetterRow();
  const { callSetter } = useSetter();

  const [banners, setBanners] = useState([
    {
      id: Date.now(),
      serverId: null,
      mediaType: "",
      sliderImages: [],
      mediaUpload: [],
      heading: "",
      rotatingWords1: "",
      rotatingWords2: "",
      rotatingWords3: "",
      thumbnailUpload: null,
      description: "",
      buttonUrl: "",
      buttonText: "",
      buttonStyle: "",
      heroVideo: [],
      isExpanded: false, // Changed to false - all closed by default
    },
  ]);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [bannerToDelete, setBannerToDelete] = useState(null);

  useEffect(() => {
    getHomeSectionData();
  }, []);

  const getHomeSectionData = async () => {
    const url = `${homepageViewApi}/Hero`;
    const response = await callSetter({ url });
    if (response.status) {
      const setAllData = response?.data.map((item) => {
        const rotatingWords = JSON.parse(item?.rotating_words);

        return {
          id: Date.now() + Math.random(),
          serverId: item?.id,
          mediaType: item?.banner_style,
          sliderImages: item?.banner_media_ids,
          mediaUpload:
            item?.banner_style === "Image" ? item?.banner_media_ids[0] : [],
          heading: item?.heading,
          rotatingWords1: rotatingWords[0] || "",
          rotatingWords2: rotatingWords[1] || "",
          rotatingWords3: rotatingWords[2] || "",
          thumbnailUpload: null,
          description: item?.description,
          buttonUrl: item?.button_url,
          buttonText: item?.button_text,
          buttonStyle: item?.button_style,
          heroVideo:
            item?.banner_style === "Video" ? item?.banner_media_ids[0] : [],
          isExpanded: false, // All closed by default
        };
      });

      if (setAllData.length > 0) {
        setBanners(setAllData);
      }
    }
  };

  // Add new banner
  const addBanner = () => {
    setBanners([
      ...banners,
      {
        id: Date.now(),
        serverId: null,
        mediaType: "",
        sliderImages: [],
        mediaUpload: [],
        heading: "",
        rotatingWords1: "",
        rotatingWords2: "",
        rotatingWords3: "",
        thumbnailUpload: null,
        description: "",
        buttonUrl: "",
        buttonText: "",
        buttonStyle: "",
        heroVideo: [],
        isExpanded: true, // New banner opens by default
      },
    ]);
  };

  // Show delete confirmation modal
  const confirmDelete = (banner) => {
    setBannerToDelete(banner);
    setShowDeleteModal(true);
  };

  // Cancel delete
  const cancelDelete = () => {
    setShowDeleteModal(false);
    setBannerToDelete(null);
  };

  // Delete banner with API call
  const deleteBanner = async () => {
    if (!bannerToDelete) return;

    try {
      // If banner has serverId, call delete API
      if (bannerToDelete.serverId) {
        const url = `${homepageDeleteApi}/${bannerToDelete.serverId}`; // Or your delete endpoint
        const response = await callSetterRow({
          url,
          bodyData: {
            id: bannerToDelete.serverId,
          },
        });

        if (response.status) {
          toast.success(response.msg || "Banner deleted successfully");
          // Remove from state
          setBanners(
            banners.filter((banner) => banner.id !== bannerToDelete.id)
          );
        } else {
          toast.error(response.msg || "Failed to delete banner");
        }
      } else {
        // New banner (not saved to server yet), just remove from state
        setBanners(banners.filter((banner) => banner.id !== bannerToDelete.id));
        toast.success("Banner removed");
      }
    } catch (error) {
      console.error("Delete error:", error);
      toast.error("Error deleting banner");
    } finally {
      setShowDeleteModal(false);
      setBannerToDelete(null);
    }
  };

  // Toggle banner expansion
  const toggleBanner = (id) => {
    setBanners(
      banners.map((banner) =>
        banner.id === id
          ? { ...banner, isExpanded: !banner.isExpanded }
          : banner
      )
    );
  };

  // Update banner field
  const updateBanner = (id, field, value) => {
    setBanners(
      banners.map((banner) =>
        banner.id === id ? { ...banner, [field]: value } : banner
      )
    );
  };

  return (
    <div className="w-full flex flex-col">
      <ToastContainer />

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-bold mb-4">Confirm Delete</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this banner? This action cannot be
              undone.
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={cancelDelete}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={deleteBanner}
                className="px-4 py-2 bg-red text-white rounded-lg hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">Hero Section Banners</h2>
        <button
          onClick={addBanner}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <Plus size={20} />
          Add Banner
        </button>
      </div>

      {banners.map((banner, index) => (
        <div key={banner.id} className="mb-6 border rounded-xl overflow-hidden">
          {/* Banner Header */}
          <div
            className="flex justify-between items-center p-4 bg-gray-100 cursor-pointer"
            onClick={() => toggleBanner(banner.id)}
          >
            <div className="flex items-center gap-3">
              <span className="text-lg font-semibold">Banner {index + 1}</span>
              {banner.mediaType && (
                <span className="px-3 py-1 bg-blue-100 text-blue-700 text-sm rounded-full">
                  {banner.mediaType}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  confirmDelete(banner);
                }}
                className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
              >
                <Trash2 size={20} />
              </button>
              {banner.isExpanded ? (
                <ChevronUp size={20} />
              ) : (
                <ChevronDown size={20} />
              )}
            </div>
          </div>

          {/* Banner Content */}
          {banner.isExpanded && (
            <Formik
              enableReinitialize
              initialValues={{
                heading: banner.heading || "",
                rotatingWords1: banner.rotatingWords1 || "",
                rotatingWords2: banner.rotatingWords2 || "",
                rotatingWords3: banner.rotatingWords3 || "",
                description: banner.description || "",
                aboutUs: banner.buttonText || "",
                buttonUrl: banner.buttonUrl || "",
                buttonStyle: banner.buttonStyle || "",
              }}
              onSubmit={async (values) => {
                let uploadedImageId;
                if (banner.mediaType === "Image") {
                  uploadedImageId = banner.mediaUpload?.id
                    ? [banner.mediaUpload.id]
                    : [];
                } else if (banner.mediaType === "Video") {
                  uploadedImageId = banner.heroVideo?.id
                    ? [banner.heroVideo.id]
                    : [];
                } else if (banner.mediaType === "Slider") {
                  uploadedImageId =
                    banner.sliderImages?.map(
                      (sliderImage) => sliderImage?.id
                    ) || [];
                }

                const isUpdate = banner.serverId !== null;

                const finalData = {
                  heading: values?.heading,
                  banner_style: banner.mediaType,
                  section_name: "Hero",
                  description: values?.description,
                  button_url: values?.buttonUrl,
                  button_style: values?.buttonStyle,
                  button_text: values?.aboutUs,
                  banner_media_ids: uploadedImageId,
                  type: isUpdate ? "update" : "add",
                  rotating_words: [
                    values?.rotatingWords1,
                    values?.rotatingWords2,
                    values?.rotatingWords3,
                  ],
                };

                if (isUpdate) {
                  finalData.id = banner.serverId;
                }

                const url = homeCreateOrUpdateApi;
                const response = await callSetterRow({
                  url,
                  bodyData: finalData,
                });

                if (response.status) {
                  toast.success(response.msg);
                  if (!isUpdate && response.data?.id) {
                    setBanners(
                      banners.map((b) =>
                        b.id === banner.id
                          ? { ...b, serverId: response.data.id }
                          : b
                      )
                    );
                  }
                  getHomeSectionData();
                } else {
                  toast.error(response.msg || "Error saving banner");
                }
              }}
            >
              {({ values, handleChange, setFieldValue, isSubmitting }) => (
                <Form className="w-full p-6">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                    <div className="flex flex-col md:col-span-8 col-span-12 gap-5">
                      <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
                        {/* Media Type Selection */}
                        <div className="w-full">
                          <label
                            htmlFor={`mediaType-${banner.id}`}
                            className="block mb-2 text-grey600 text-[14px] font-semibold"
                          >
                            Choose Banner
                          </label>
                          <select
                            id={`mediaType-${banner.id}`}
                            name="mediaType"
                            value={banner.mediaType}
                            onChange={(e) =>
                              updateBanner(
                                banner.id,
                                "mediaType",
                                e.target.value
                              )
                            }
                            className="w-full px-4 py-[10px] border border-grey300 rounded-[4px]"
                          >
                            <option value="">-- Select --</option>
                            <option value="Image">Add Image</option>
                            <option value="Video">Add Video</option>
                            <option value="Slider">Add Slider</option>
                          </select>
                        </div>

                        {/* Image Upload */}
                        {banner.mediaType === "Image" && (
                          <div className="w-full">
                            <label className="block mb-2 mt-4 text-grey600 text-[14px] font-semibold">
                              Upload Image
                            </label>
                            <FileUpload
                              onFileSelect={(file) =>
                                updateBanner(banner.id, "mediaUpload", file)
                              }
                              file={banner.mediaUpload}
                              multiple={false}
                              showPreview={true}
                            />
                          </div>
                        )}

                        {/* Video Upload */}
                        {banner.mediaType === "Video" && (
                          <div className="w-full">
                            <label className="block mb-2 mt-4 text-grey600 text-[14px] font-semibold">
                              Upload Video
                            </label>
                            <FileUpload
                              onFileSelect={(file) =>
                                updateBanner(banner.id, "heroVideo", file)
                              }
                              file={banner.heroVideo}
                              multiple={false}
                              showPreview={true}
                              name="product-video"
                              video={true}
                            />
                          </div>
                        )}

                        {/* Slider Upload */}
                        {banner.mediaType === "Slider" && (
                          <div className="w-full flex flex-col gap-4">
                            <label className="block mb-2 mt-4 text-grey600 text-[14px] font-semibold">
                              Slider Image(Upload Multiple Images)
                            </label>
                            <FileUpload
                              onFileSelect={(files) =>
                                updateBanner(banner.id, "sliderImages", files)
                              }
                              file={banner.sliderImages}
                              multiple={true}
                              showPreview={true}
                            />
                          </div>
                        )}
                      </div>

                      {/* Content Section */}
                      <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
                        <h6 className="text-blackPri font-semibold">Content</h6>

                        {/* Heading */}
                        <div className="w-full">
                          <label className="block mb-2 text-grey600 text-[14px] font-semibold">
                            Heading
                          </label>
                          <Field
                            type="text"
                            name="heading"
                            className="w-full px-4 py-[10px] border border-grey300 rounded-[4px]"
                            onChange={(e) => {
                              handleChange(e);
                              updateBanner(
                                banner.id,
                                "heading",
                                e.target.value
                              );
                            }}
                          />
                        </div>

                        {/* Rotating Words */}
                        <div className="w-full flex md:flex-row flex-col gap-4 mb-4">
                          {[
                            "rotatingWords1",
                            "rotatingWords2",
                            "rotatingWords3",
                          ].map((field, idx) => (
                            <div className="w-full" key={field}>
                              <label className="block mb-2 mt-4 text-grey600 text-[14px] font-semibold">
                                Rotating Words {idx + 1}
                              </label>
                              <Field
                                type="text"
                                name={field}
                                className="w-full px-4 py-[10px] border border-grey300 rounded-[4px]"
                                onChange={(e) => {
                                  handleChange(e);
                                  updateBanner(
                                    banner.id,
                                    field,
                                    e.target.value
                                  );
                                }}
                              />
                            </div>
                          ))}
                        </div>

                        {/* Description */}
                        <div className="w-full">
                          <label className="block mb-2 mt-4 text-grey600 text-[14px] font-semibold">
                            Description
                          </label>
                          <TextEditor
                            value={values.description}
                            setValue={(val) => {
                              setFieldValue("description", val);
                              updateBanner(banner.id, "description", val);
                            }}
                            name="description"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Right Column (Button section) */}
                    <div className="flex flex-col md:col-span-4 col-span-12 gap-5">
                      <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
                        <h6 className="text-blackPri font-semibold">Button</h6>

                        {/* Button Text */}
                        <div className="w-full">
                          <label className="block mb-2 text-grey600 text-[14px] font-semibold">
                            Button Text
                          </label>
                          <Field
                            type="text"
                            name="aboutUs"
                            placeholder="About us"
                            className="w-full px-4 py-[10px] border border-grey300 rounded-[4px]"
                            onChange={(e) => {
                              handleChange(e);
                              updateBanner(
                                banner.id,
                                "buttonText",
                                e.target.value
                              );
                            }}
                          />
                        </div>

                        {/* Button URL */}
                        <div className="w-full">
                          <label className="block mb-2 text-grey600 text-[14px] font-semibold">
                            Button URL
                          </label>
                          <Field
                            type="text"
                            name="buttonUrl"
                            placeholder="https://truebuymart-admin.in/"
                            className="w-full px-4 py-[10px] border border-grey300 rounded-[4px]"
                            onChange={(e) => {
                              handleChange(e);
                              updateBanner(
                                banner.id,
                                "buttonUrl",
                                e.target.value
                              );
                            }}
                          />
                        </div>

                        {/* Button Style */}
                        <div className="w-full">
                          <label className="block mb-2 text-grey600 text-[14px] font-semibold">
                            Button Style
                          </label>
                          <Field
                            as="select"
                            name="buttonStyle"
                            className="w-full px-4 py-[10px] border border-grey300 rounded-[4px]"
                            onChange={(e) => {
                              handleChange(e);
                              updateBanner(
                                banner.id,
                                "buttonStyle",
                                e.target.value
                              );
                            }}
                          >
                            <option value="">-- Select --</option>
                            <option value="Round">Round</option>
                            <option value="Square">Square</option>
                            <option value="Outline">Outline</option>
                          </Field>
                        </div>
                      </div>

                      {/* Save Button */}
                      <div className="w-full flex justify-end gap-2 mb-2 max-w-lg">
                        <button
                          className="save-button"
                          type="submit"
                          disabled={isSubmitting}
                        >
                          {banner.serverId ? "Update" : "Create"}
                        </button>
                      </div>
                    </div>
                  </div>
                </Form>
              )}
            </Formik>
          )}
        </div>
      ))}
    </div>
  );
};

export default HeroSection;
