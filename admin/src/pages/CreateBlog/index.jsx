import { useState, useEffect } from "react";

import MotionComp from "../../sharedComponents/MotionComp";
import TextEditor from "../../sharedComponents/TextEditor";
import SearchEngineListing from "../../sharedComponents/SearchEngineListing"
import TagsSection from "../../pages/TagsSection"
import ModeEditOutlineOutlinedIcon from '@mui/icons-material/ModeEditOutlineOutlined';
import CategorySection from "../../pages/CategorySection";
import FileUpload from "../../sharedComponents/FileUpload";
import BackButton from '../../sharedComponents/BackButton';






const CreateBlog = () => {
    const [Review, setReview] = useState("");
    const [mediaUpload, setMediaUpload] = useState(null);
    const [thumbnailUpload, setThumbnailUpload] = useState(null);
    const [metaImage, setMetaImage] = useState(null);
    const [Blog, setBlog] = useState("")
  
    const [title, setTitle] = useState("");
    const [visibility, setVisibility] = useState("visible"); // or "hidden" as default

    const [slug, setSlug] = useState("")
    const [Excerpt, setExcerpt] = useState("");
    const [MetaDescription, setMetaDescription] = useState("");
    const [Pagetitle, setPagetitle] = useState("");

    const [isEditMode, setIsEditMode] = useState(false);

    const [formData, setFormData] = useState("");

    // Handle select dropdown changes
    const handleSelectChange = (field, value) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    // Log changes (for debugging)
    useEffect(() => {
        console.log("Form Data:", formData);
    }, [formData]);

  
    return (
        <div className="w-full py-6 px-6 flex flex-col">
            <div className="w-full flex md:flex-row flex-col justify-between md:items-center mb-6 mt-2 gap-2">
                <MotionComp
                    direction={"left"}
                >
                    <div className="flex flex-row justify-end align-middle items-center gap-2">
                        <BackButton />
                        <h1 className="text-textPri font-bold text-[18px]">                     Create Blog Page
</h1>
                    </div>
                    </MotionComp>
            </div>
            <div className="  grid grid-cols-1 md:grid-cols-12 gap-5">
                <div className="flex flex-col md:col-span-8 col-span-12 gap-5">
                    <div className="bg-primary  rounded-xl py-5 px-5 flex flex-col gap-4">

                        <div className="w-full">
                            <div className="w-full mb-4">
                                <label
                                    htmlFor="title"
                                    className="block mb-2 text-grey600 text-[14px] font-semibold"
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
                                    placeholder=""
                                    className="w-full text-grey600 px-4 py-[10px] border-grey300 border-[1px] rounded-[4px] placeholder-gray-500 focus:outline-none focus:ring-0 focus:ring-lightBlue"
                                />
                            </div>
                           
                        </div>

                        <div className="w-full">
                            <label
                                htmlFor="Review"
                                className="block mb-2 text-grey600 text-[14px] font-semibold"
                            >
                                Content
                            </label>
                            <TextEditor
                                setValue={(val) => setReview(val)}
                                value={Review}
                            />
                        </div>



                    </div>
                    <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
                        <div className="w-full">
                            <div className="flex justify-between mb-2 text-grey600 text-[14px] font-semibold">
                                Excerpt
                                <p onClick={() => setIsEditMode(!isEditMode)}>
                                    <ModeEditOutlineOutlinedIcon sx={{ cursor: "pointer" }} />
                                </p>
                               
                            </div>

                            {isEditMode ? (
                                <>
                                    <p className="mt-2 mb-4">Add a summary of the post to appear on your home page or blog.

                                        Rich text editor
</p>

                                   

                                   

                                    <div className="w-full">
                                       
                                        <TextEditor
                                            setValue={(val) => setExcerpt(val)}
                                            value={Excerpt}
                                            height={200}
                                        />
                                    </div>
                                </>
                            ) : (
                                <p className=" mb-4 mt-4">Add a title and description to see how this page might appear in a search engine listing</p>
                            )}
                        </div>
                    </div>
                    <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
                        <SearchEngineListing />
                    </div>


                </div>

                <div className="flex flex-col md:col-span-4 col-span-12 gap-5">





                    <div className="bg-primary  rounded-xl py-5 px-5 flex flex-col gap-4">




                        <h6 className="block mb-2 text-grey600 text-[14px] font-semibold">Visibility</h6>

                        <div className="flex flex-row items-center">
                            <input
                                type="radio"
                                id="visible"
                                name="visibility"  // Same name for both radios
                                value="visible"
                                checked={visibility === "visible"}
                                onChange={(e) => setVisibility(e.target.value)}
                                className="w-4 h-4 border-gray-300 rounded"
                            />
                            <label
                                htmlFor="visible"
                                className="ml-2 text-grey600 text-[14px]"
                            >
                                Visible
                            </label>
                        </div>

                        <div className="flex flex-row items-center">
                            <input
                                type="radio"
                                id="hidden"
                                name="visibility"  // Same name for both radios
                                value="hidden"
                                checked={visibility === "hidden"}
                                onChange={(e) => setVisibility(e.target.value)}
                                className="w-4 h-4 border-gray-300 rounded"
                            />
                            <label
                                htmlFor="hidden"
                                className="ml-2 text-grey600 text-[14px]"
                            >
                                Hidden
                            </label>
                        </div>
                        {/* Select Dropdown */}





                    </div>
                    <div className="bg-primary  rounded-xl py-5 px-5 flex flex-col gap-4">
                    <div className="w-full">
                        <label
                            htmlFor="media"
                            className="block mb-2  text-grey600 text-[14px]"
                        >
                             Image
                        </label>
                        <FileUpload onFileSelect={(files) => setMetaImage(files)} file={metaImage} multiple={true} showPreview={true} />
                        {/* <FileUpload setFile={setMediaUpload} file={mediaUpload} /> */}
                    </div>
                    </div>
                    <div className="bg-primary  rounded-xl py-5 px-5 flex flex-col gap-4">



                        {/* Product Organization Section */}
                        <div className="bg-primary rounded-xl  flex flex-col gap-4">
                            <h6 className="block mb-2 text-grey600 text-[14px] font-semibold">Product Organization</h6>

                            <div className="w-full">
                                <label htmlFor="category" className="block mb-2 text-grey600 text-[14px]">
                                    Category
                                </label>
                                <CategorySection
                                    selectedCategory={formData.category}
                                    onCategoryChange={(val) => handleSelectChange('category', val)}
                                />
                            </div>
                            <div className="w-full">
                                <label htmlFor="category" className="block mb-2 text-grey600 text-[14px]">
                                    Blog
                                </label>
                                <input
                                    type="text"
                                    id="category"
                                    value={Blog}
                                    onChange={(e) => setBlog(e.target.value)}
                                    className="w-full border border-gray-300 rounded p-3" // optional styling
                                />
                            </div>

                            <div className="w-full">
                                <label htmlFor="tags" className="block mb-2 text-grey600 text-[14px]">
                                    Tags
                                </label>
                                <TagsSection
                                    selectedTags={formData.tags}
                                    onTagsChange={(val) => handleSelectChange('tags', val)}
                                />
                            </div>
                        </div>
                      
                        {/* Select Dropdown */}





                    </div>
                  


                    <div className="w-full relative flex justify-end  mb-2 max-w-lg">
                        <button className="black-button">
                            Save
                        </button>
                    </div>

                </div>
            </div>
        </div>
    );
};
export default CreateBlog;
