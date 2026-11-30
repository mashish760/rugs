 
import axios from "axios";
import { useAuth } from "../provider/AuthProvider";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
export const useGetter = () => {
  const { token} = useAuth();
  const callGetter = async (value) => {
    try {
      const res = await axios.post(value.url,value.bodyData, {
        headers: {
          Accept: "application/json",
          "x-api-key": "e3c13629562f577aa37635ffc824dd421641a988dbb562bd27a1d1ca7a6ec962fb79cd4262e2460905c7789340c9c1303c07f51a4a9b7a995816a61926ba0c34",
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });
      
      const finalResponse = res?.data;
      return finalResponse;
    } catch (error) {
     
      if(error?.response?.data)
      {
        toast.error(error?.response?.data?.msg);
      }
      return false
    }
  };

  return {
    callGetter
  };
};
