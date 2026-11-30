 
import { Add } from "@mui/icons-material";
import MotionComp from "../../sharedComponents/MotionComp";
import ActionsPopover from "../../sharedComponents/ActionsPopover";
import { useState, useEffect } from "react";
import BackButton from '../../sharedComponents/BackButton';
import AllInventoryTable from "../../components/InventoryTable/AllInventoryTable";
import { inventoryProductListAPI} from "../../constant/url";
import { useSetter } from "../../hooks/setter";
import { useNavigate, useParams } from "react-router-dom";
const InventoryComp = () => {
  const navigate = useNavigate();
  const { callSetter } = useSetter();
  const [totalCount, setTotalCount] = useState(0);
  const [inventoryData, setInventoryData] = useState([]);
  const { id } = useParams();
  const fetchInventoryProductList = async (params = {}) => {
    try {
      const { page = 1, limit = 10, search = "", status = "All", flag = "all" } = params;
      const response = await callSetter({
        url: inventoryProductListAPI,
        bodyData: {
          page,
          limit,
          search,
          flag: flag === "all" ? "" : flag,
          status: status === "All" ? "" : status
        },
      });
      if (response?.status) {
        setInventoryData(response.data.inventories.map(inventory => ({
          id: inventory?.variantId,
          additions: inventory?.additions || 0,
          closingBalance: inventory['closingBalance'] || 0,
          openingBalance: inventory['openingBalance'] || 0,
          reductions: inventory['reductions'] || 0,
          image: inventory?.product?.thumbnail_image?.url || 'N/A',
          Product:inventory?.product?.title || 'N/A',
          variantId:inventory?.variantId,
          productId:inventory?.productId,
          productNo:'DBPRO'+inventory?.productId,
          hasVariants:inventory?.hasVariants,
          SKU: inventory?.product?.sku || 'N/A',
        })));
      } else {
        setInventoryData([]);
      }
    } catch (err) {
      console.error("Error fetching product data:", err);
      setInventoryData([]);
    }
  };
  useEffect(() => {
    if (!id) {
      fetchInventoryProductList();
    }
    

  }, []);
  return (
    <div className="w-full py-6 px-6 flex flex-col">
      <div className="w-full flex md:flex-row flex-col justify-between md:items-center mb-6 mt-2 gap-2">
        <MotionComp
          direction={"left"}
          className="text-textPri font-bold text-[18px]"
        >
          <div className="flex flex-row justify-end align-middle items-center gap-2">
            <h1 className="text-textPri font-bold text-[18px]">Inventory</h1>
          </div>
        </MotionComp>
      </div>
      <AllInventoryTable totalCount={totalCount} setTotalCount={setTotalCount} inventoryData={inventoryData} fetchInventoryProductList={fetchInventoryProductList}/>
    </div>
  );
};
export default InventoryComp;
