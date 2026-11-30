 
import { Add } from "@mui/icons-material";
import MotionComp from "../../sharedComponents/MotionComp";
import { useNavigate } from "react-router-dom";
import BackButton from '../../sharedComponents/BackButton';
import { useSetter } from "../../hooks/setter";
import { featureListApi } from "../../constant/url";
import { useState, useEffect } from "react";
import ProductSpecificationTable from "../../components/ProductSpecificationTable";

const ProductSpecialityPage = () => {
  const navigate = useNavigate();
  const { callSetter } = useSetter();
  const [totalCount, setTotalCount] = useState(0);
  const [rows, setRows] = useState([]);
  let getFeatures = async (params = {}) => {
     const {
        page = 1,
        limit = 10,
      } = params;
    const response = await callSetter({
      url: featureListApi,
      bodyData: {page,limit},
    });
    if (response.status && response.msg != "No feature groups found.") {
      const formattedProducts = response.data?.mappedFeatureGroups?.map(product => {
        return {
          ...product,
          ProductName: product?.selectedProducts.length > 0 ? product?.selectedProducts[0]?.name : 'N/A',
          CategoryName: product?.categoryData.length > 0 ? product?.categoryData[0]?.name : 'N/A',
          status: "Active"
        }
      });
      setRows(formattedProducts);
    }
    else {
      setRows([])
    }
  }

  return (
    <div className="w-full py-6 px-6 flex flex-col">
      <div className="w-full flex md:flex-row flex-col justify-between md:items-center mb-6 mt-2 gap-2">
        <MotionComp
          direction={"left"}
        >

          <div className="flex flex-row justify-end align-middle items-center gap-2">
            <h1 className="text-textPri font-bold text-[18px]">  Product Speciality</h1>
          </div>
        </MotionComp>
        <div className="flex flex-row justify-end items-center gap-2">
          <button
            className="black-button"
            onClick={(e) => {
              e.stopPropagation();
              navigate("/add-product-speciality");
            }}
          >
            <p className="text-base">Add Product Speciality</p>
            <Add className="text-base" sx={{ fontSize: "20px" }} />
          </button>
        </div>
      </div>
      <ProductSpecificationTable
        totalCount={totalCount}
        setTotalCount={setTotalCount}
        rows={rows}
        getFeatures={getFeatures}
      />
    </div>
  );
};
export default ProductSpecialityPage;
