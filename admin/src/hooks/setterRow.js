import axios from "axios";
import { useAuth } from "../provider/AuthProvider";
import { toast } from "react-toastify";
export const useSetterRow = () => {
  const { token } = useAuth();
  const callSetterRow = async (value) => {
    try {
      let res = await axios.post(value.url, value.bodyData, {
        headers: {
          "x-api-key": "e3c13629562f577aa37635ffc824dd421641a988dbb562bd27a1d1ca7a6ec962fb79cd4262e2460905c7789340c9c1303c07f51a4a9b7a995816a61926ba0c34",
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        }
      });
      return res?.data;
    } catch (error) {
      console.log("API Error:", error);
      if (error?.response?.data) {
        console.log(error?.response?.data?.msg);
        toast.error(error?.response?.data?.msg);
      }
      
      return false
    }
  };

  return { callSetterRow };
};
