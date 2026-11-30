 
import MotionComp from "../../sharedComponents/MotionComp";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import BackButton from '../../sharedComponents/BackButton';

import ColorForm from "../../components/ColorForm";
import AttributesTable from "../../components/AttributesTable";
import { useSetter } from "../../hooks/setter";
import { attributeListApi } from "../../constant/url";
import { useSelector } from 'react-redux';
const Attributes = () => {
  const state = useSelector(state => state);
  let getAttributesData = state?.attributes?.data;
  const { callSetter } = useSetter();
  const [rows, setRows] = useState({})
  const [totalCount, setTotalCount] = useState(0);

  const fetchData = async (params = {}) => {
    try {
      const {
        page = 1,
        limit = 10,
      } = params;
      const response = await callSetter({
        url: attributeListApi,
        bodyData: {page,limit:limit},
      });
      const formattedData = response.data.attributes.map((attribute) => {
        return {
          id: attribute?.id,
          Name: attribute?.name,
          Value: attribute?.attribute_values,
          Priority: "1",
        }
      });
      setRows(formattedData);
      setTotalCount(response.data?.totalRecords);

    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };


  return (
    <div className="bg-[#F1F1F1] py-6 px-6 flex flex-col">
      <div className="w-full flex md:flex-row flex-col justify-between md:items-center mb-6 mt-2 gap-2">
        <MotionComp
          direction={"left"}
        >

          <div className="flex flex-row justify-end align-middle items-center gap-2">
            <h1 className="text-textPri font-bold text-[18px]">All Attributes</h1>
          </div>
        </MotionComp>

      </div>

      <div className="flex flex-col md:flex-row gap-8 p-4">
        {/* Table Section */}
        <div className="w-full md:w-full lg:w-[60%] bg-white rounded-lg shadow p-4">
          <AttributesTable totalCount={totalCount} rows={rows} fetchData={fetchData} />
        </div>

        {/* Form Section */}
        <div className="w-full md:w-full lg:w-[38%] h-[74%] bg-white rounded-lg shadow p-4">
          <ColorForm editRows={getAttributesData} fetchData={fetchData} />
        </div>
      </div>

    </div>
  );
};
export default Attributes;
