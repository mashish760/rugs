export const email_regex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

import loader_gif from "../../public/assets/images/loading_gif.gif";
import Image from "next/image";
import { useSelector } from "react-redux";
import forge from 'node-forge';

export const formatINR = (amount) => {
  if (amount > 0) {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
      minimumFractionDigits: 2
    }).format(amount);
  }
  else {
    return "₹ 0.00"
  }
}

export const validateObject = (obj) => {
  const errors = {};
  const obj_arr = Object.keys(obj)
  for (const key in obj_arr) {
    const key_val = obj_arr[key];
    const value = obj[key_val];
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    // console.warn({key_val});
    
    if ((key_val == 'phone') || (key_val == 'mobile_number') || (key_val == 'mobile')|| (key_val == 'phone_number')) {
      if (value?.length != 10) {
        errors[key_val] = `not in correct format!`;
      }
    }
    if (key_val == 'email') {
      if (!(emailRegex.test(value))) {
        errors[key_val] = `not in correct format!`;
      }
    }
    if ((!value) || (value == undefined) || (value == null)) {
      errors[key_val] = `Required!`;
    }
  }

  return {
    isValid: Object.keys(errors).length == 0,
    errors,
  };
};

import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const ConfirmToast = ({ closeToast, onConfirm, label }) => {
  return (
    <div className=''>
      <p>{label}</p>
      <div className="flex justify-end gap-2 mt-2">
        <button
          className="px-3 py-1 bg-gray-300 cursor-pointer "
          onClick={closeToast}
        >
          Cancel
        </button>
        <button
          className="px-3 py-1 bg-[#ec4429] cursor-pointer text-white "
          onClick={() => {
            onConfirm();
            closeToast();
          }}
        >
          Confirm
        </button>
      </div>
    </div>
  );
};

export const showConfirmToast = (label, onConfirm) => {
  toast(
    ({ closeToast }) => <ConfirmToast closeToast={closeToast} onConfirm={onConfirm} label={label} />,
    {
      position: "top-right",
      autoClose: false,
      closeOnClick: false,
      closeButton: false,
      draggable: false,
    }
  );
};

export const Loader_Comp = () => {
  const loading = useSelector(state => state?.loader_data?.loading);

  return loading ? (
    <div style={{ backgroundColor: "#fff" }} className='z-[2000] fixed top-0 right-0 h-[100vh] w-[100vw] flex justify-center items-center'>
      <Image src={loader_gif} alt="loader" className="h-[50px] w-[50px]" height={200} width={200} />
    </div>
  ) : <></>
};


export const order_status_color = (val) => {
  // if(val == 'pending'){
  //   return "orange"
  // }
  // else if ((val == 'processing')){
  //   return "blue"
  // }
  // else if((val == 'shipped') || (val == 'delivered')){
  //   return 'green'
  // }
  // else {
  //   return 'red'
  // }
  return "black"
}

export const format_amount = (val) => {
  return val ? Intl.NumberFormat("en-IN").format(val) : 0
}

export function decryptRazorpayKey(encryptedBase64, privateKeyPEM) {
  try {
    const privateKey = forge.pki.privateKeyFromPem(privateKeyPEM);

    const encryptedBytes = forge.util.decode64(encryptedBase64);
    const decrypted = privateKey.decrypt(encryptedBytes, 'RSA-OAEP', {
      md: forge.md.sha256.create(),
    });

    return decrypted;
  } catch (err) {
    console.error("RSA decryption failed:", err);
    return null;
  }
}

export const array_match = (arr1, arr2) => {

  if ((arr1?.length > 0) && (arr2?.length > 0)) {
    return arr1.every(item => arr2.includes(item))
  }
  else {
    return false
  }
};

export function capitalizeFirstLetter(word) {
  if (!word) return '';
  return (word.charAt(0).toUpperCase() + word.slice(1)).split("_").join(" ");;
}

export const randomTwoDigit = Math.floor(Math.random() * 90) + 10;