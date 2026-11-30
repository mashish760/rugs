 
import { Add, Close } from "@mui/icons-material";
import MotionComp from "../../sharedComponents/MotionComp";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import Modal from "react-modal";
import ImportOrder from "../../sharedComponents/ImportOrder"
import ReviewTable from "../../components/ReviewTable"
import BackButton from '../../sharedComponents/BackButton';
import { customerReviewsListAPI } from '../../constant/url';
import { useSetter } from '../../hooks/setter';

// Set modal root for accessibility
Modal.setAppElement("#root");

const ReviewSection = () => {
  const navigate = useNavigate();
  const { callSetter } = useSetter()
  const [totalCount, setTotalCount] = useState(0);
  const [reviewList, setReviewList] = useState(0);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  useEffect(() => {
    getReviewData();
  }, []);
  const getReviewData = async (params = {}) => {
    const url = customerReviewsListAPI;
    const {
        page = 1,
        limit = 10,
        search=undefined
      } = params;
    const response = await callSetter({ url,bodyData: {page,limit:limit,search}, });
    if (response.status) {
      const variantGroups = response?.data?.reviews?.map(review => ({
        id: review?.id,
        Review: review?.review,
        CustomerRating: review?.rating,
        valueIds: review?.selectedValueIds,
        attributeId: review?.attributeId,
        Customerimage: review?.product[0]?.file,
        ProductName: review?.product[0]?.title,
        CustomerName: review?.customer_name || null,
        CustomerNameExist: review?.customer?.name || null,
        customer: review?.customer,
        products: review?.products,
        media: review?.media,
      }));
      setTotalCount(response?.data?.count)
      setReviewList(variantGroups);
    } else {

    }
  }
  return (
    <div className="w-full py-6 px-6 flex flex-col">
      {/* Header Section */}
      <div className="w-full flex md:flex-row flex-col justify-between md:items-center mb-6 mt-2 gap-2">
        <MotionComp direction={"left"} className="text-textPri font-bold text-[18px]">
          <div className="flex flex-row justify-end align-middle items-center gap-2">
            <h1 className="text-textPri font-bold text-[18px]"> Reviews</h1>
          </div>
        </MotionComp>

        {/* Buttons */}
        <div className="flex flex-row justify-end items-center gap-2">

          {/* Create Order Button */}
          <button
            className="black-button"
            onClick={() => navigate("/add-reviews")}
          >
            <p className="text-base">Add Reviews</p>
            <Add className="text-base" sx={{ fontSize: "20px" }} />
          </button>
        </div>
      </div>

      {/* <OrderListHeader /> */}
      <ReviewTable totalCount={totalCount} reviewList={reviewList} getReviewData={getReviewData} />

      {/* Import Modal */}
      <Modal
        isOpen={isImportModalOpen}
        onRequestClose={() => setIsImportModalOpen(false)}
        contentLabel="Import Modal"
        className="bg-white  w-[90vw]  max-w-2xl rounded-lg p-6 shadow-lg  mx-auto mt-20 relative"
        overlayClassName="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-[1000]"

      >
        {/* Close Button (Top Right) */}
        <button
          onClick={() => setIsImportModalOpen(false)}
          className="absolute top-3 right-3 text-gray-500 hover:text-black"
        >
          <Close fontSize="large" />
        </button>

        <h2 className="text-xl font-bold mb-4">Import Orders</h2>
        <ImportOrder />

        {/* Modal Buttons */}
        <div className="flex justify-end mt-4 gap-2">
          <button
            className="bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-500"
            onClick={() => setIsImportModalOpen(false)}
          >
            Cancel
          </button>
          <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
            Upload
          </button>
        </div>
      </Modal>
    </div>
  );
};

export default ReviewSection;
