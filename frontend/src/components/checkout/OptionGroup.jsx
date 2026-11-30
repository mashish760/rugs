const OptionGroup = ({
  icon,
  title,
  options,
  selected,
  onChange,
  grid = false,
}) => (
  <div>
    <h3 className="flex items-center font-semibold text-gray-800 gap-1 mb-2">
      {icon} {title}
    </h3>
    <div className={`grid gap-3 ${grid ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1"}`}>
      {options.map((opt) => (
        <label
          key={opt.value}
          className={`relative rounded p-3 bg-white shadow border flex items-center gap-2 cursor-pointer ${selected === opt.value ? "border-[var(--base-color)]" : "border-transparent"
            }`}
        >
          <input
            type="radio"
            className="accent-[var(--base-color)]"
            name={title}
            checked={selected === opt.value}
            onChange={() => onChange(opt.value)}
          />
          <div>
            <span className="font-semibold">{opt.label}</span>
            {opt.note && <p className="text-xs text-gray-500">{opt.note}</p>}
          </div>
          <div className="absolute top-2 right-2">
            {opt.icon || ''}
          </div>
        </label>
      ))}
    </div>
  </div>
);
export default OptionGroup;
