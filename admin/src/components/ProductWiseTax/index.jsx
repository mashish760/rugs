 
import { useNavigate } from "react-router-dom";
import ProductWiseTable from "../../components/ProductWiseTable"
import { useState, useEffect } from "react";
import { useSetter } from "../../hooks/setter";
import { productTaxListApi } from "../../constant/url";
const ProductSpecialityPage = () => {
  const navigate = useNavigate();
  const [totalCount, setTotalCount] = useState(0);
  const [rows, setRows] = useState([]);
  const { callSetter } = useSetter();
  useEffect(() => {
    getHomeSectionData();
  }, []);

  const getHomeSectionData = async () => {
    const url = `${productTaxListApi}`;
    const response = await callSetter({ url });
    console.log("njjh", response)
    if (response.status) {
      const formattedPages = response?.data?.data?.map((data, index) => {
        return {
          id: data?.id || data?.hsn_code_id, // Provide fallback ID if data.id is missing
          ProductName: data?.title,
          CategoryName: "",
          hsnCode: data?.code || '00000000',
          productTaxId: data?.hsn_tax_id,
          hsnCodeId: data?.hsn_code_id,
          cgstRate: data?.cgst_rate,
          sgstRate: data?.sgst_rate,
          igstRate: data?.igst_rate,
          status: data?.status
        }
      });
      setRows(formattedPages);
    }
  }
  return (
    <div className="w-full flex flex-col">

      <ProductWiseTable
        totalCount={totalCount}
        setTotalCount={setTotalCount}
        rowsData={rows}
        getRowId={(row) => row.id || row.hsnCodeId}
        getHomeSectionData={getHomeSectionData}
      />
    </div>
  );
};
export default ProductSpecialityPage;
