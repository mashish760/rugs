import React from "react";
import { useState } from "react";
import Modal from "@mui/material/Modal";
import Box from "@mui/material/Box";
import CloseIcon from "@mui/icons-material/Close";

export default function SendGiftCard() {
  // Notes state
  const [noteText, setNoteText] = useState("");
  const [tempNoteText, setTempNoteText] = useState("");
  const [isNotesModalOpen, setIsNotesModalOpen] = useState(false);
  const [GiftCardTitle, setGiftCardTitle] = useState("");
  const [slug, setSlug] = useState("");

  const handleSaveNote = () => {
    setNoteText(tempNoteText);
    setIsNotesModalOpen(false);
  };

  return (
    <div>
      <button
        className="black-button"
        onClick={() => {
          setTempNoteText(noteText);
          setIsNotesModalOpen(true);
        }}
      >
        Send Gift Card
      </button>
      {/* Notes Modal */}
      <Modal open={isNotesModalOpen} onClose={() => setIsNotesModalOpen(false)}>
        <Box className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white rounded-xl shadow-lg w-1/2">
          <div className="flex justify-between items-center bg-[#F3F3F3] rounded-t-lg p-4">
            <h2 className="text-[18px] font-bold">Gift Card</h2>
            <CloseIcon
              onClick={() => setIsNotesModalOpen(false)}
              className="cursor-pointer"
            />
          </div>
          <div className="w-full flex gap-2 p-4">
            <div className="md:w-1/2 w-full mb-4">
              <label
                htmlFor="title"
                className="block mb-2 text-grey600 text-[14px] font-semibold"
              >
                To
              </label>
              <input
                type="mail"
                id="GiftCardTitle"
                maxLength={100}
                value={GiftCardTitle}
                onChange={(e) => {
                  setGiftCardTitle(e.target.value);
                }}
                placeholder="example@gmail.com"
                className="w-full text-grey600 px-4 py-[10px] border-grey300 border-[1px] rounded-[4px] placeholder-gray-500 focus:outline-none focus:ring-0 focus:ring-lightBlue"
              />
            </div>
            <div className="md:w-1/2 w-full">
              <label
                htmlFor="slug"
                className="block mb-2 text-grey600 text-[14px] font-semibold"
              >
                From
              </label>
              <input
                type="text"
                id="slug"
                maxLength={100}
                value={slug}
                onChange={(e) => {
                  setSlug(e.target.value);
                }}
                placeholder="trueBuyMart-admin@gmail.com"
                className="w-full text-grey600 px-4 py-[10px] border-grey300 border-[1px] rounded-[4px] placeholder-gray-500 focus:outline-none focus:ring-0 focus:ring-lightBlue"
              />
            </div>
          </div>
          <hr />
          <div className=" w-full p-4">
            <span className=" mb-2 text-grey600 text-[16px] font-semibold">
              Subject :
            </span>{" "}
            TrueBuyMart apps Rs 100.0 gift card
          </div>
          <hr />
          <div className=" flex items-center justify-center">
            <div className="mb-4">
              <h6 className="text-center text-[30px] mt-4 mb-4 font-bold">
                Rs 100.00
              </h6>
              <img
                className="w-64"
                src={require("../assets/Images/giftcard.webp")}
                alt="gift card"
              />
              <h6 className="text-center text-[24px] mt-4 mb-1 font-normal">
                TrueBuyMart
              </h6>
              <h6 className="text-center text-[16px] mb-1 font-normal">
                use the gift code online
              </h6>
              <h6 className="text-center  text-[16px] font-normal">
                ....00000
              </h6>
            </div>
          </div>
          <div className="flex gap-2 justify-end py-4 px-4">
            <button onClick={handleSaveNote} className="gray-button">
              Cancel
            </button>
            <button onClick={handleSaveNote} className="black-button">
              Send Email
            </button>
          </div>
        </Box>
      </Modal>
    </div>
  );
}
