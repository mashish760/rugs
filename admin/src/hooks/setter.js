import axios from "axios";
import { useAuth } from "../provider/AuthProvider";
import { toast } from "react-toastify";
export const useSetter = () => {
  const { token } = useAuth();
  const callSetter = async (value) => {
    try {
      
      let res = await axios.get(value.url, {
        headers: {
          "x-api-key":"e3c13629562f577aa37635ffc824dd421641a988dbb562bd27a1d1ca7a6ec962fb79cd4262e2460905c7789340c9c1303c07f51a4a9b7a995816a61926ba0c34",
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        params: value?.bodyData||false, 
      });

      return res?.data;
    } catch (error) {
      console.error("API Error:", error);
      if(error?.response?.data)
            {
              toast.error(error?.response?.data?.msg);
            }
            return false
    }
  };

  return { callSetter };
};
