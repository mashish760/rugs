const InputField = ({ name, value, placeholder, type = "text", onChange }) => (
  <div>
    <input
      name={name}
      type={type}
      value={value}
      placeholder={placeholder}
      onChange={(e) => {
        if (onChange) {
          onChange(e);
        }
      }}
      className="w-full border border-gray-300 hover:border-gray-400 focus:border-gray-500 focus:outline-none px-3 py-2 rounded"
    />
  </div>
);

export default InputField;