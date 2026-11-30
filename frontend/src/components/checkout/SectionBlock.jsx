const { IoMdAdd } = require("react-icons/io");

const SectionBlock = ({ icon, title, children }) => (
  <div className="relative pl-6">
    {/* Icon bullet */}
    <div className="absolute left-[-0.5rem] top-1 bg-white z-10">
      <div className="w-5 h-5 rounded-full bg-white border-2 border-[var(--base-color)] flex items-center justify-center text-[var(--base-color)] text-xs">
        {icon}
      </div>
    </div>

    <div className="flex items-center justify-between mb-2">
      <h3 className="font-semibold text-gray-800">{title}</h3>
      <button className="text-sm bg-[var(--base-color)] cursor-pointer text-white px-3 py-1 rounded flex items-center gap-1">
        <IoMdAdd /> Add Address
      </button>
    </div>

    {children}
  </div>
);

export default SectionBlock;
