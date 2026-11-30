 
import MotionComp from "../../sharedComponents/MotionComp";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import ColorFormAttribute from "../../components/ColorFormAttribute";
import AllColorTable from "../../components/Colortable/AllColorTable";
import { useSetter } from "../../hooks/setter";
import { colorListApi } from "../../constant/url";
import BackButton from '../../sharedComponents/BackButton';

import { useSelector } from 'react-redux';
const ColorAttribute = () => {
  const state = useSelector(state => state);
  let getColorsData = state?.colors?.data;
  const navigate = useNavigate();
  const { callSetter } = useSetter();
  const [totalCount, setTotalCount] = useState(0);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  // useEffect(() => {
  //   fetchData();
  // }, []);

  const fetchData = async (params = {}) => {
    setLoading(true);
    try {
      const {
        page = 1,
        limit = 10,
      } = params;
      const response = await callSetter({
        url: colorListApi,
        bodyData: {
          page,
          limit,
        },
      });

      if (response.data && response.data.colors) {
        const formattedData = response.data.colors.map((color) => {
          return {
            id: color?.id,
            Name: color?.name,
            Value: color?.color_code,
            status: color?.status,
          };
        });
        setRows(formattedData);
        setTotalCount(response.data?.totalRecords || 0)
      } else {
        setRows([]); // Ensure we handle cases where no colors are returned
      }
    } catch (error) {
      console.error("Error fetching data:", error);
      setError("Error fetching color data. Please try again later.");
    } finally {
      setLoading(false); // Stop the loading spinner once data is fetched or error occurs
    }
  };

  return (
    <div className="bg-[#F1F1F1] py-6 px-6 flex flex-col">
      <div className="w-full flex md:flex-row flex-col justify-between md:items-center mb-6 mt-2 gap-2">
        <MotionComp direction={"left"}>
          <div className="flex flex-row justify-end align-middle items-center gap-2">
            <h1 className="text-textPri font-bold text-[18px]"> Color</h1>
          </div>
        </MotionComp>
      </div>

      <div className="flex flex-col md:flex-row gap-8 p-4">
        {/* Table Section */}
        <div className="w-full md:w-full lg:w-[60%] bg-white rounded-lg shadow p-4">
            <AllColorTable totalCount={totalCount} rows={rows} fetchDataFun={fetchData} />
        </div>

        {/* Form Section */}
        <div className="w-full md:w-full lg:w-[38%] h-[35%] bg-white rounded-lg shadow p-4">
          <ColorFormAttribute editRows={getColorsData} fetchDataFun={fetchData} />
        </div>
      </div>
    </div>
  );
};

export default ColorAttribute;
