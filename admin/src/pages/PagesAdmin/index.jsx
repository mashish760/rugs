 
import { Add } from "@mui/icons-material";
import MotionComp from "../../sharedComponents/MotionComp";
import { useNavigate } from "react-router-dom";
import ActionsPopover from "../../sharedComponents/ActionsPopover";
import { useState, useEffect } from "react";
import BackButton from '../../sharedComponents/BackButton';
import { useSetter } from "../../hooks/setter";
import { pageListApi } from "../../constant/url";
import PagesTable from "../../components/PagesTable"

const PagesAdmin = () => {
  const navigate = useNavigate();
  const [totalCount, setTotalCount] = useState(0);
  const [pagesList, setPagesList] = useState(0);

  const { callSetter } = useSetter();
  useEffect(() => {
    getPageSectionData();
  }, []);
  const getPageSectionData = async (params = {}) => {
    const url = `${pageListApi}`;
    const { page = 1, limit = 10, search = "", status = "All" } = params;
    const response = await callSetter({
      url,
      bodyData: {
        page,
        limit,
        search,
        status: status === "All" ? "" : status
      },
    });
    // const response = await callSetter({ url });
    setTotalCount(response?.data?.count || 0);
    if (response?.data?.pages) {
      const formattedPages = response.data.pages.map(page => {
        return {
          id: page?.id,
          Title: page?.title,
          Visibility: page?.is_visible ? 'visible' : 'hidden',
          is_visible: page?.is_visible,
          Slug: page?.slug,
          status: page?.status,
          Updated: page?.updated_at,
          content: page?.content,
          searchEngineMetaDescription: page?.search_engine_meta_description,
          searchEnginePageTitle: page?.search_engine_page_title,
          searchEngineUrlHandle: page?.search_engine_url_handle,
          template: page?.template,
        }
      });
      setPagesList(formattedPages);
    } else {
      setPagesList([]);
    }
  }
  return (
    <div className="w-full py-6 px-6 flex flex-col">
      <div className="w-full flex md:flex-row flex-col justify-between md:items-center mb-6 mt-2 gap-2">
        <MotionComp
          direction={"left"}
          className="text-textPri font-bold text-[18px]"
        >
          <div className="flex flex-row justify-end align-middle items-center gap-2">
            <h1 className="text-textPri font-bold text-[18px]"> Pages</h1>
          </div>
        </MotionComp>
        <div className="flex flex-row justify-end items-center gap-2">
          {/* <ActionsPopover /> */}
          <button
            className="black-button"
            onClick={(e) => {
              e.stopPropagation();
              navigate("/add-page");
            }}
          >
            <p className="text-base">Add Page</p>
            <Add className="text-base" sx={{ fontSize: "20px" }} />
          </button>
        </div>
      </div>
      <PagesTable totalCount={totalCount} setTotalCount={setTotalCount} pagesList={pagesList} getPageSectionData={getPageSectionData} />
    </div>
  );
};
export default PagesAdmin;
