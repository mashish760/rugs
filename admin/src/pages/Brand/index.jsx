 
import MotionComp from "../../sharedComponents/MotionComp";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import BrandForm from "../../components/Brand/BrandForm";
import BrandTable from "../../components/Brand/BrandTable";
import { useSetter } from "../../hooks/setter";
import { brandListApi } from "../../constant/url";

import { useSelector } from 'react-redux';
const Brand = () => {
  const state = useSelector(state => state);
  let getBrandsData = state?.colors?.data;
  const navigate = useNavigate();
  const { callSetter } = useSetter();
  const [totalCount, setTotalCount] = useState(0);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
 
  const fetchData = async (params = {}) => {
    setLoading(true);
    try {
      const {
        page = 1,
        limit = 1000,
      } = params;
      const response = await callSetter({
        url: brandListApi,
        bodyData: {
          page,
          limit,
        },
      });

      if (response.data && response.data.brands) {
        const formattedData = response.data.brands.map((brand) => {
          return {
            id: brand?.id,
            Name: brand?.name,
            Value: brand?.brandImage||"b3b",
            status: brand?.status,
          };
        });
        setRows(formattedData);
        setTotalCount(response.data?.totalRecords || 0)
      } else {
        setRows([]); // Ensure we handle cases where no brands are returned
      }
    } catch (error) {
      console.error("Error fetching data:", error);
      setError("Error fetching brand data. Please try again later.");
    } finally {
      setLoading(false); // Stop the loading spinner once data is fetched or error occurs
    }
  };

  return (
    <div className="bg-[#F1F1F1] py-6 px-6 flex flex-col">
      <div className="w-full flex md:flex-row flex-col justify-between md:items-center mb-6 mt-2 gap-2">
        <MotionComp direction={"left"}>
          <div className="flex flex-row justify-end align-middle items-center gap-2">
            <h1 className="text-textPri font-bold text-[18px]"> brand</h1>
          </div>
        </MotionComp>
      </div>

      <div className="flex flex-col md:flex-row gap-8 p-4">
        {/* Table Section */}
        <div className="w-full md:w-full lg:w-[60%] bg-white rounded-lg shadow p-4">
            <BrandTable totalCount={totalCount} rows={rows} fetchData={fetchData} />
        </div>

        {/* Form Section */}
        <div className="w-full md:w-full lg:w-[38%] bg-white rounded-lg shadow p-4">
          <BrandForm editRows={getBrandsData} fetchData={fetchData} />
        </div>
      </div>
    </div>
  );
};

export default Brand;
