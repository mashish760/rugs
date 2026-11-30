import React, { useEffect } from 'react';
import ModeEditOutlineOutlinedIcon from '@mui/icons-material/ModeEditOutlineOutlined';
import TextEditor from "../sharedComponents/TextEditor";

export default function SearchEngineListing({
    metaTitle,
    metaDescription,
    urlHandle,
    onMetaTitleChange,
    onMetaDescriptionChange,
    onMetaUrlHandle,
}) {
    const [isEditMode, setIsEditMode] = React.useState(false);
    useEffect(() => {
        if (metaTitle!=='' || metaDescription!=='' || urlHandle!=='')
        {
            setIsEditMode(true);
        }
            
    }, [metaTitle, metaDescription, urlHandle]);
    return (
        <div className="w-full">
            <div className="flex justify-between mb-2 text-grey600 text-[14px] font-semibold">
                Search engine listing
                <p onClick={() => setIsEditMode(!isEditMode)}>
                    <ModeEditOutlineOutlinedIcon sx={{ cursor: "pointer" }} />
                </p>
            </div>

            {isEditMode ? (
                <>
                    <p className="mt-2 mb-4">
                        Add a title and description to see how this page might appear in a search engine listing
                    </p>

                    <label htmlFor="Pagetitle" className="mb-2 block text-grey600 text-[14px] font-semibold">
                        Page title
                    </label>
                    <input
                        type="text"
                        id="Pagetitle"
                        maxLength={100}
                        value={metaTitle}
                        onChange={(e) => onMetaTitleChange(e.target.value)}
                        className="w-full text-grey600 px-4 py-[10px] border-grey300 border-[1px] rounded-[4px]"
                    />

                    <div className="w-full mb-4 mt-4">
                        <label htmlFor="metaDescription" className="block mb-2 text-grey600 text-[14px] font-semibold">
                            Meta description
                        </label>
                        <TextEditor
                            value={metaDescription}
                            setValue={onMetaDescriptionChange}
                        />
                        <span className="text-[14px] text-[#616161]">0 of 160 characters used</span>
                    </div>

                    <div className="w-full mb-4 mt-4">
                        <label htmlFor="urlHandle" className="block mb-2 text-grey600 text-[14px] font-semibold">
                            URL handle
                        </label>
                        <input
                            type="text"
                            id="urlHandle"
                            maxLength={100}
                            value={urlHandle}
                            onChange={(e) => onMetaUrlHandle(e.target.value)}
                            placeholder="pages/"
                            className="w-full text-grey600 px-4 py-[10px] border-grey300 border-[1px] rounded-[4px]"
                        />
                        <span className="text-[14px] text-[#616161]">https://truebuymart-admin.in/pages/{urlHandle}</span>
                    </div>
                </>
            ) : (
                <p className="mb-4 mt-4">
                    Add a title and description to see how this page might appear in a search engine listing
                </p>
            )}
        </div>
    );
}
