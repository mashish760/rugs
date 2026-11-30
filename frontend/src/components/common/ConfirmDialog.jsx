import { FaQuestionCircle } from "react-icons/fa";
import { IoMdClose } from "react-icons/io";

const ConfirmDialog = ({
  isOpen,
  message,
  onConfirm,
  onCancel,
  onClose,
  confirmText = "Yes",
  cancelText = "No",
  confirmColor,
  cancelColor,
}) => {
  if (!isOpen) return null;

  const safeConfirmColor = confirmColor || "var(--base-color)";
  const safeCancelColor = cancelColor || "var(--base-color)";

  const confirmBtnClass = `px-5 py-2 cursor-pointer bg-[${safeConfirmColor}] text-white rounded hover:brightness-90`;
  const cancelBtnClass = `px-5 py-2 cursor-pointer border border-[${safeCancelColor}] text-[${safeCancelColor}] rounded hover:bg-gray-200 hover:bg-opacity-10`;

  return (
    <div className="fixed inset-0 bg-gray-50/60 z-50 flex items-center justify-center">
      <div className="bg-gray-50 rounded-xl shadow-lg w-full max-w-sm relative p-6 text-center">
        <button
          onClick={onClose}
          className="absolute top-2 right-2 text-[var(--base-color)] hover:text-[var(--base-color-hover)]  cursor-pointer rounded-full p-1 transition duration-200 hover:bg-gray-100"
        >
          <IoMdClose size={20} />
        </button>

        <div className="flex items-center justify-center w-12 h-12 mx-auto rounded-full bg-red-100 text-[var(--base-color)] mb-4">
          <FaQuestionCircle size={20} />
        </div>

        <h2 className="text-xl font-bold mb-1">Confirmation</h2>
        <p className="text-sm text-gray-600 mb-6">{message}</p>

        <div className="flex justify-center gap-4">
          <button onClick={onCancel} className={cancelBtnClass}>
            {cancelText || "No"}
          </button>
          <button onClick={onConfirm} className={confirmBtnClass}>
            {confirmText || "Yes"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;
