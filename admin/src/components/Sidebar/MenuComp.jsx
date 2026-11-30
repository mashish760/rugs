 
import LogoWhite from "../../assets/Images/logoWhite.png";
import SmallLogo from "../../assets/Images/dbicon.png";
import { MenuTypes } from "../../constant";
import { useEffect, useState } from "react";
import SubmenuComp from "./Submenu";
import CustomTooltip from "../../sharedComponents/CustomTooltip";
import { useLocation, useNavigate } from "react-router-dom";

const SideMenu = (props) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { drawerShrink, headerHeight } = props;
  const [selectedMenu, setSelectedMenu] = useState({
    menuId: 1,
    submenuId: 0,
    isSubMenuOpen: false,
  });

  useEffect(() => {
    onRouteChange();
  }, [location?.pathname]);

  const onRouteChange = () => {
    const currentPath = location?.pathname;

    let foundMenu = null;
    let foundSubMenu = null;
    for (const menu of MenuTypes) {
      if (menu?.link === currentPath) {
        foundMenu = menu;
        // If the menu has a submenu, open it without selecting any specific submenu
        if (menu?.submenu?.length) {
          setSelectedMenu({
            menuId: menu?.id,
            submenuId: 0, // No specific submenu is selected
            isSubMenuOpen: true, // Open the submenu
          });
          return;
        }
        break;
      }
      if (menu?.submenu) {
        for (const sub of menu?.submenu) {
          if (sub?.link === currentPath) {
            foundMenu = menu;
            foundSubMenu = sub;
            break;
          }
        }
      }
      if (foundMenu) break;
    }

    if (foundMenu) {
      setSelectedMenu({
        menuId: foundMenu?.id,
        submenuId: foundSubMenu ? foundSubMenu?.id : 0,
        isSubMenuOpen: !!foundSubMenu || !!foundMenu?.submenu?.length, // Open submenu if a submenu exists
      });
    } else {
      setSelectedMenu({
        menuId: 0,
        submenuId: 0,
        isSubMenuOpen: false,
      });
    }
  };

  const handleMenu = (val) => {
    if (val?.link) {
      navigate(val?.link);
    }

    if (selectedMenu?.menuId === val?.id) {
      setSelectedMenu({
        menuId: val?.id,
        isSubMenuOpen: !selectedMenu?.isSubMenuOpen,
      });
    } else {
      setSelectedMenu({
        menuId: val?.id,
        isSubMenuOpen: true,
      });
    }
  };

  const handleSubmenuChange = (val) => {
    const { menuId, submenuId, link } = val;
    navigate(link);
    setSelectedMenu((prev) => ({
      ...prev,
      menuId,
      submenuId,
      isSubMenuOpen: true,
    }));
  };

  return (
    <div className="w-full py-2 ">
      {/* <div
        style={{
          height: headerHeight,
          display: "flex",
          alignItems: "center",
          margin: !drawerShrink ? "0px 30px 0px" : "0px 12px 0px",
        }}
      >
        <img
          src={!drawerShrink ? LogoWhite : SmallLogo}
          alt="LogoWhite"
          className="object-contain h-[40px] w-full"
        />
      </div> */}
      <div
        className={`flex flex-col gap-2 pb-5 px-4  mt-3 ${
          !drawerShrink ? "" : " items-center"
        }`}
      >
        {MenuTypes?.map((val) => {
          return (
            <div className="flex flex-col gap-2 ">
              <div
                key={val?.id}
                className={`flex flex-row  items-center gap-2 cursor-pointer   text-[14px]  
                ${
                  !drawerShrink
                    ? "pl-4 rounded-md"
                    : "justify-center rounded-full h-[40px] w-[40px] p-3 "
                }    ${
                  selectedMenu?.menuId === val?.id
                    ? `bg-base text-textPri ${
                        !drawerShrink ? "shadow-sm py-1" : "shadow-2xl"
                      }`
                    : "text-grey600 py-1"
                }`}
                onClick={() => handleMenu(val)}
              >
                <CustomTooltip
                  title={
                    drawerShrink ? (
                      <SubmenuComp
                        selectedMenu={selectedMenu}
                        handleSubmenuChange={handleSubmenuChange}
                        val={val}
                        drawerShrink={drawerShrink}
                      />
                    ) : (
                      ""
                    )
                  }
                  placement="right"
                  arrow
                >
                  {val?.icon({
                    isSelected:
                      selectedMenu?.menuId === val?.id &&
                      selectedMenu?.isSubMenuOpen
                        ? true
                        : false,
                  })}
                </CustomTooltip>

                {!drawerShrink && <p>{val?.menu}</p>}
              </div>
              {val?.submenu?.length > 0 &&
                !drawerShrink &&
                selectedMenu?.isSubMenuOpen &&
                selectedMenu?.menuId === val?.id && (
                  <SubmenuComp
                    selectedMenu={selectedMenu}
                    handleSubmenuChange={handleSubmenuChange}
                    val={val}
                    drawerShrink={drawerShrink}
                  />
                )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default SideMenu;
