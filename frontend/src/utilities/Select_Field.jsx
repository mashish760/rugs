const SelectField = ({ name, value, placeholder, options, onChange }) => (
    <div>
        <select
            name={name}
            type={'select'}
            onChange={(e) => {
                if (onChange) {
                    onChange(e);
                }
            }}
            as="select"
            placeholder={placeholder}
            className="w-full border border-gray-300 hover:border-gray-400 focus:border-gray-500 focus:outline-none px-3 py-2 rounded"
        >
            {(placeholder && !value) && <option value={''}>{placeholder}</option>}
            {
                (options?.length > 0) &&
                options?.map((el, ind) => {
                    return (
                        <option key={ind} value={el.value}>{el?.label}</option>
                    )
                })
            }
        </select>
    </div>
);

export default SelectField;