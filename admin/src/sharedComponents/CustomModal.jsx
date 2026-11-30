import React from "react";
import { Modal, Box, Button } from "@mui/material";
import LoadingButton from "./LoadingButton";
import MotionComp from "./MotionComp";

const CustomModal = ({
  open,
  onClose,
  title = "",
  description = "",
  onConfirm,
  cfmLoading = false,
  cfmBtnTxt = "",
  isDelete = false,
}) => {
  return (
    <Modal open={open} onClose={onClose} aria-labelledby="modal-title">
      <Box className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-base dark:bg-gray-900 p-6 rounded-sm shadow-lg w-96">
        {/* Heading */}

        <MotionComp
          direction={"left"}
          className="text-textPri font-bold text-[18px]"
        >
          {title}
        </MotionComp>

        <p className="text-gray-600 dark:text-gray-300 mt-2">{description}</p>

        {/* Buttons (Aligned to Right) */}
        <Box className="flex justify-end mt-6 space-x-2">
          <Button
            onClick={onClose}
            variant="outlined"
            className="border-gray-400 text-gray-700 dark:border-gray-500 dark:text-gray-300"
          >
            Cancel
          </Button>
          <Button
            onClick={onConfirm}
            variant={"contained"}
            color={isDelete ? "error" : "primary"}
            className="bg-red-600 hover:bg-red-700 text-white"
          >
            {cfmLoading ? <LoadingButton /> : cfmBtnTxt ? cfmBtnTxt : "OK"}
          </Button>
        </Box>
      </Box>
    </Modal>
  );
};

export default CustomModal;
