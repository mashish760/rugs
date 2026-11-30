import { toast } from "react-toastify";
import moment from "moment";

export const ValidateEmailPassword = (email) => {
  const noHTMLPattern = /<[^>]*>/;
  if (!noHTMLPattern.test(email)) {
    return true;
  }
  return false;
};

export const ShowToaster = (type, msz) => {
  const types = ["info", "success", "warning", "error"];
  return toast[types[type]](msz);
};

export const formatChatTimestamp = (timestamp) => {
  const messageDate = moment(timestamp);
  const today = moment()?.startOf("day");
  if (messageDate.isSame(today, "day")) {
    return messageDate?.format("h:mm A");
  } else {
    return messageDate?.format("MMM D, YYYY, h:mm A");
  }
};

export const isInvalidtoken = (msg, saveToken) => {
  if (msg?.includes("Token")) {
    // ShowToaster(3, msg);
    saveToken();
  } else {
    ShowToaster(3, msg);
  }
};
