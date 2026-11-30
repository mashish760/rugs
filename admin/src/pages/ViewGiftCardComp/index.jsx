import { useState } from "react";
import SearchEngineListing from "../../sharedComponents/SearchEngineListing";
import MotionComp from "../../sharedComponents/MotionComp";
import TextEditor from "../../sharedComponents/TextEditor";
import FileUpload from "../../sharedComponents/FileUpload";
import giftcard from "../../assets/Images/giftcard.webp";
import TagsSection from "../TagsSection";
import Modal from "@mui/material/Modal";
import Box from "@mui/material/Box";
import SendGiftCard from "../../sharedComponents/SendGiftCard"
import CloseIcon from "@mui/icons-material/Close";
import BackButton from '../../sharedComponents/BackButton';

import DeleteIcon from '@mui/icons-material/Delete';
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import CardGiftcardIcon from '@mui/icons-material/CardGiftcard';
import PlaylistAddCheckCircleIcon from '@mui/icons-material/PlaylistAddCheckCircle';
import GiftCardDetailsEdit from "../../sharedComponents/GiftCardDetailsEdit"
import CropSquareIcon from '@mui/icons-material/CropSquare';
import SquareIcon from '@mui/icons-material/Square';
import ContentPasteIcon from '@mui/icons-material/ContentPaste';
import { useEffect } from "react";
import ModeEditOutlineOutlinedIcon from '@mui/icons-material/ModeEditOutlineOutlined';

import CategorySection from "../CategorySection";

const ViewGiftCardComp = () => {
    const [title, setTitle] = useState("");
    const [denominations, setDenominations] = useState([{ id: Date.now(), value: "" }]);
    const [isEditMode, setIsEditMode] = useState(false);
    const [description, setDescription] = useState("");
    const [mediaUpload, setMediaUpload] = useState(null);
    const [pricingCateg, setPricingCateg] = useState("");

    // Notes state
    const [noteText, setNoteText] = useState("");
    const [tempNoteText, setTempNoteText] = useState("");
    const [isNotesModalOpen, setIsNotesModalOpen] = useState(false);

    const handleSaveNote = () => {
        setNoteText(tempNoteText);
        setIsNotesModalOpen(false);
    };

    useEffect(() => {
        console.log("Media Upload:", mediaUpload);
    }, [mediaUpload]);

    const handleAdd = () => {
        setDenominations([...denominations, { id: Date.now(), value: "" }]);
    };

    const handleChange = (index, value) => {
        const updated = [...denominations];
        updated[index].value = value;
        setDenominations(updated);
    };

    const handleDelete = (index) => {
        const updated = denominations.filter((_, i) => i !== index);
        setDenominations(updated);
    };

    return (
        <div className="w-full py-6 px-6 flex flex-col">
            <div className="w-full flex md:flex-row flex-col justify-between items-center mb-6 mt-2 gap-4">
                <MotionComp
                    direction={"left"}
                >

                    <div className="flex flex-row justify-end align-middle items-center gap-2">
                        <BackButton />
                        <h1 className="text-textPri font-bold text-[18px]"> 0001</h1>
                        <span className="px-2 ms-2 font-medium text-[14px] py-1 rounded-xl bg-[#AFFEBF]">Active</span>

                    </div>
                </MotionComp>
                <SendGiftCard />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                <div className="flex flex-col md:col-span-8 col-span-12 gap-5">
                    <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
                        <div className="flex justify-between gap-2">
                            <div>
                                <h6 className="mb-2 text-grey600 text-[20px] font-semibold">000000000000001</h6>
                            </div>
                            <div className="icon flex justify-end">
                                <p className="cursor-pointer"><EditOutlinedIcon /></p>
                            </div>
                        </div>
                        <div className="flex justify-between gap-10">
                            <div className="flex gap-10">
                                <div className="flex-col">
                                    <h6 className="mb-2 text-grey600 text-[16px] font-semibold">Expiration Date</h6>
                                    <h6 className="mb-2 text-grey600 text-[14px] font-medium">Doesn't Expire</h6>
                                </div>
                                <div className="flex-col">
                                    <h6 className="mb-2 text-grey600 text-[16px] font-semibold">Recipient</h6>
                                    <h6 className="mb-2 text-grey600 text-[14px] font-medium">None</h6>
                                </div>
                            </div>
                            <div className="mb-2">
                                <img className="w-28" src={giftcard} alt="gift card" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
                        <div className="flex justify-between gap-2">
                            <div>
                                <h6 className="mb-2 text-grey600 text-[16px] font-medium">Current Balance</h6>
                                <h6 className="mb-2 text-grey600 text-[26px] font-semibold">₹ 100.00INR</h6>
                            </div>
                            <div className="icon flex justify-end">
                                <div className="border-l-2 px-4">
                                    <h6 className="mb-2 text-grey600 text-[16px] font-medium">Initial Balance</h6>
                                    <h6 className="mb-2 text-grey600 text-[26px] font-semibold">₹ 100.00INR</h6>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex flex-col md:col-span-4 col-span-12 gap-5">
                    <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-2">
                        <h6 className="block mb-2 text-grey600 text-[14px] font-semibold">Created By
                            <div className="flex gap-2 align-middle mt-2 items-center">
                                <PlaylistAddCheckCircleIcon sx={{ fontSize: "24px" }} />
                                <p className="cursor-pointer">Shopify Test Data</p>
                            </div>
                        </h6>
                        <h6 className="block mb-2 text-grey600 text-[14px] font-semibold">Customer
                            <div className="mt-2 align-middle items-center">
                                <p className="cursor-pointer text-blue-500">John Doe</p>
                                <p>Example@gmail.com</p>
                            </div>
                        </h6>
                    </div>

                    {/* Notes Section */}
                    <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-2">
                        <div className="flex justify-between items-center">
                            <h6 className="block text-grey600 text-[14px] font-semibold">Notes</h6>
                            <button
                                onClick={() => {
                                    setTempNoteText(noteText);
                                    setIsNotesModalOpen(true);
                                }}
                                className="text-blue-500 hover:text-blue-700"
                            >
                                <EditOutlinedIcon fontSize="small" />
                            </button>
                        </div>

                        {/* Show note content only if it exists */}
                        {noteText && (
                            <div className="mt-2 p-3 bg-gray-50 rounded-lg">
                                <p className="text-gray-700">{noteText}</p>
                            </div>
                        )}

                        {/* Notes Modal */}
                        <Modal open={isNotesModalOpen} onClose={() => setIsNotesModalOpen(false)}>
                            <Box className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white rounded-xl shadow-lg w-1/2">
                                <div className="flex justify-between items-center bg-[#F3F3F3] rounded-t-lg p-4">
                                    <h2 className="text-[18px] font-bold">
                                        {noteText ? 'Edit Note' : 'Add Note'}
                                    </h2>
                                    <CloseIcon
                                        onClick={() => setIsNotesModalOpen(false)}
                                        className="cursor-pointer"
                                    />
                                </div>

                                <div className="p-4">
                                    <textarea
                                        className="w-full h-[120px] p-2 border rounded-xl border-gray-300"
                                        rows="5"
                                        placeholder="Enter your note here (max 5000 characters)"
                                        value={tempNoteText}
                                        onChange={(e) => setTempNoteText(e.target.value)}
                                        maxLength={5000}
                                    ></textarea>
                                    <div className="flex justify-between items-center mt-2">
                                        <span className="text-sm text-gray-500">
                                            {tempNoteText.length}/5000 characters
                                        </span>
                                        <button
                                            onClick={handleSaveNote}
                                            className="bg-textSec px-4 py-2 rounded-[3px] hover:bg-grey600 cursor-pointer text-base text-white"
                                        >
                                            Save Note
                                        </button>
                                    </div>
                                </div>
                            </Box>
                        </Modal>
                    </div>


                    <div className="w-full relative flex justify-end mb-2 max-w-lg">
                        <button className="black-button">
                            Save
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ViewGiftCardComp;