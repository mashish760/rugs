 
import { Add } from "@mui/icons-material";
import MotionComp from "../../sharedComponents/MotionComp";
import ActionsPopover from "../../sharedComponents/ActionsPopover";
import { useState, useEffect } from "react";
import BackButton from '../../sharedComponents/BackButton';
import AllVarantInventoryTable from "../../components/InventoryTable/AllVarantInventoryTable";
import { inventoryVariantAPI } from "../../constant/url";
import { useSetter } from "../../hooks/setter";
import { useNavigate, useParams } from "react-router-dom";
const InventoryComp = () => {
  const navigate = useNavigate();
  const { callSetter } = useSetter();
  const [totalCount, setTotalCount] = useState(0);
  const [inventoryData, setInventoryData] = useState([]);
  const { id } = useParams();
  const fetchInventoryProductVariantList = async (params = {}) => {
    try {
      const { page = 1, limit = 10, search = "", status = "All", flag = "all" } = params;
      const response = await callSetter({
        url: `${inventoryVariantAPI}/${id}`,
        bodyData: {
          page,
          limit,
          search,
          flag: flag === "all" ? "" : flag,
          status: status === "All" ? "" : status
        },
      });
      if (response?.status) {
        if (response.data.inventories.length > 0) {
          setInventoryData(response.data.inventories[0]?.variants.map(inventory => ({
            id: null,
            additions: inventory?.Additions || 0,
            closingBalance: inventory['Closing Balance'] || 0,
            openingBalance: inventory['Opening Balance'] || 0,
            reductions: inventory['Reductions'] || 0,
            Product: inventory?.variantName || 'N/A',
            SKU: inventory?.sku || 'N/A',
            image: inventory?.image || 'N/A',
            varientId: inventory?.variant_id || null,
            productId: response.data.inventories[0]?.product_id || 0
          })));
        }
        else {
          setInventoryData([]);
        }

      } else {
        setInventoryData([]);
      }
    } catch (err) {
      console.error("Error fetching product data:", err);
      setInventoryData([]);
    }
  };
  useEffect(() => {

    fetchInventoryProductVariantList();
  }, []);
  return (
    <div className="w-full py-6 px-6 flex flex-col">
      <div className="w-full flex md:flex-row flex-col justify-between md:items-center mb-6 mt-2 gap-2">
        <MotionComp
          direction={"left"}
          className="text-textPri font-bold text-[18px]"
        >
          <div className="flex flex-row justify-end align-middle items-center gap-2">
            <BackButton />
            <h1 className="text-textPri font-bold text-[18px]">Varients Inventory</h1>
          </div>
        </MotionComp>
        <div className="flex flex-row justify-end items-center gap-2">

          <button
            className="gray-button"
            onClick={(e) => {
              e.stopPropagation();
              navigate("/add-product");
            }}
          >
            <p className="text-black">Export</p>

          </button>
          <button
            className="black-button"
            onClick={(e) => {
              e.stopPropagation();
              navigate("/add-product");
            }}
          >
            <p className="text-base">Add Inventory</p>
            <Add className="text-base" sx={{ fontSize: "20px" }} />
          </button>
        </div>
      </div>
      <AllVarantInventoryTable totalCount={totalCount} setTotalCount={setTotalCount} inventoryData={inventoryData} fetchInventoryProductVariantList={fetchInventoryProductVariantList} />
    </div>
  );
};
export default InventoryComp;
