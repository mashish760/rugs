import { MdExpandLess, MdExpandMore } from "react-icons/md";

const AccordionSection = ({ title, isOpen, onToggle, children }) => (
  <div className="pt-3">
    <button
      onClick={onToggle}
      className="w-full flex justify-between items-center text-left font-medium text-sm cursor-pointer"
    >
      <span>{title}</span>
      <span className="text-xl">
        {isOpen ? <MdExpandLess /> : <MdExpandMore />}
      </span>
    </button>

    <div
      className={`transition-all duration-300 ease-in-out overflow-hidden ${
        isOpen ? "max-h-[1000px] opacity-100" : "max-h-0 opacity-0"
      }`}
    >
      <div className="mt-3">{children}</div>
    </div>
  </div>
);

export default AccordionSection;
