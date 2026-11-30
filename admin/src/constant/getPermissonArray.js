let storePermission = {};
const ISSERVER = typeof window === "undefined";
if (!ISSERVER) storePermission = localStorage.getItem("account") && JSON.parse(localStorage.getItem("account"));
const storedRole = JSON.parse(localStorage.getItem("role"));
const paymentPermission = storedRole?.name == "vendor" ? "PaymentDetails" : "";
const ignoreList = ["Dashboard", paymentPermission];
export const getPermissionArray = (sidebarItems) => {
  return sidebarItems.reduce((filteredItems, item) => {
    const clonedItem = { ...item };
    if (ignoreList.includes(item.title)) {
      filteredItems.push(item);
    }
    if (clonedItem.role) {
      clonedItem.role = clonedItem.role.filter((perm) => {
        return storePermission?.permissions?.some((p) => p.name === perm);
      });
    }
    if (clonedItem?.submenu && clonedItem.submenu.length > 0) {
      clonedItem.submenu = getPermissionArray(clonedItem.submenu);
    }
    if (
      clonedItem?.role?.length > 0 ||
      (clonedItem?.submenu && clonedItem?.submenu?.length > 0)
    ) {
      filteredItems.push(clonedItem);
    }
    return filteredItems;
  }, []);
};
