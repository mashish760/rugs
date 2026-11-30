import React, { useState, useEffect } from 'react';
import { Field } from 'formik';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { useSetter } from "../hooks/setter";
import { hotListApi } from "../constant/url";
import ProductSpeciality from "../sharedComponents/ProductSpeciality";

const AppliesToSection = ({ 
  values, 
  setFieldValue, 
  appliesToList, 
  setAppliesToList,
  sectionIndex = 0,
  multipal = true 
}) => {
  const { callSetter } = useSetter();
  const [categoryOptions, setCategoryOptions] = useState([]);
  
  useEffect(() => {
  const fetchCategories = async () => {
    try {
      const response = await callSetter({
        url: hotListApi,
        bodyData: { flag: "both" }
      });

      if (response?.status) {
        setCategoryOptions(response.data.map(cat => ({
          value: cat.id,
          label: cat.name
        })) || []);
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  fetchCategories();
}, []);

// Ensure at least one row is shown by default
useEffect(() => {
  if (appliesToList.length === 0) {
    setAppliesToList([{
      appliesTo: '',
      selectedCategories: [],
      selectedProducts: []
    }]);
  }
}, []);


  const handleAddRow = () => {
    setAppliesToList(prev => [...prev, { 
      appliesTo: '', 
      selectedCategories: [], 
      selectedProducts: [] 
    }]);
  };

  const handleRemoveRow = (index) => {
    if (appliesToList.length > 1) {
      setAppliesToList(prev => prev.filter((_, i) => i !== index));
    }
  };

  const handleAppliesToChange = (e, index) => {
    const newList = [...appliesToList];
    newList[index] = {
      ...newList[index],
      appliesTo: e.target.value,
      selectedCategories: [e.target.value],
      selectedProducts: []
    };
    setAppliesToList(newList);
  };

  const handleProductChange = (products, index) => {
    const newList = [...appliesToList];
    newList[index] = {
      ...newList[index],
      selectedProducts: products
    };
    setAppliesToList(newList);
  };
 

  return (
    <div className="space-y-4">
      {appliesToList.map((row, index) => (
        <div key={`${sectionIndex}-${index}`} className="bg-white p-4 rounded-lg shadow">
          <div className="flex justify-between items-center mb-3">
            <h4 className="font-medium">Applies To Item {index + 1}</h4>
            <div className="flex space-x-2">
              {appliesToList.length > 1 && (
                <button
                  type="button"
                  onClick={() => handleRemoveRow(index)}
                  className="text-red-500 hover:text-red-700"
                  title="Remove this item"
                >
                  <DeleteOutlineIcon />
                </button>
              )}
              {index === appliesToList.length - 1 && (
                <button
                  type="button"
                  onClick={handleAddRow}
                  className="text-blue-500 hover:text-blue-700"
                  title="Add another item"
                >
                  <AddCircleOutlineIcon />
                </button>
              )}
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">Hot List</label>
            <Field
              as="select"
              name={`appliesTo-${sectionIndex}-${index}`}
              className="w-full p-2 border border-gray-300 rounded-md"
              onChange={(e) => handleAppliesToChange(e, index)}
              value={row.appliesTo}
            >
              <option value="">-- Select Hot List --</option>
              {categoryOptions
                .filter(opt => !appliesToList.some((item, i) => i !== index && item.appliesTo === opt.value))
                .map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
            </Field>
          </div>

          {row.appliesTo && (
            <div className="mt-4">
              <ProductSpeciality
                catId={row.appliesTo}
                selectedProducts={row.selectedProducts}
                onProductChange={(products) => handleProductChange(products, index)}
                type="homepage"
              />
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default AppliesToSection;