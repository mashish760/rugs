import React, { useState } from "react";
import { Add } from "@mui/icons-material";

export default function SizeForm() {
  const [colorFields, setColorFields] = useState([""]);

  const addColorField = () => {
    setColorFields([...colorFields, ""]);
  };

  const handleColorChange = (index, value) => {
    const updatedFields = [...colorFields];
    updatedFields[index] = value;
    setColorFields(updatedFields);
  };

  return (
    <div>
      <form className="w-full  p-4 max-w-lg">
        <p className="text-textPri font-bold text-[18px]">Add new Size</p>

        <div className="mt-4 -mx-3 mb-6">
          <div className="w-full px-3 mb-6 md:mb-0">
            <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2" htmlFor="grid-name">
              Name
            </label>
            <input
              className="appearance-none block w-full text-gray-700 border border-[#CFCFD0] rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white"
              id="grid-name"
              type="text"
              required
            />
          </div>
          <div className="w-full mb-4 mt-4 px-3">
            <div className="add-color flex justify-between items-center">
              <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2" htmlFor="grid-color-code">
                Add Size
              </label>
              <Add className="text-white cursor-pointer bg-gray-400 rounded p-1" sx={{ fontSize: "20px" }} onClick={addColorField} />
            </div>
            <div className="max-h-24 overflow-y-auto ">
              {colorFields.map((color, index) => (
                <input
                  key={index}
                  className="appearance-none block w-full border-[#CFCFD0] text-gray-700 border rounded py-3 px-4 mt-2 leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
                  type="text"
                  required

                  value={color}
                  onChange={(e) => handleColorChange(index, e.target.value)}
                />
              ))}
            </div>
          </div>
        </div>

        <button className="black-button">Save</button>
      </form>
    </div>
  );
}
