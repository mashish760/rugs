"use client";
import axios from "axios";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { setuser_detail, settotal_cart, settotal_favs, deviceID } from "../redux_prog/slices/userSlice";

export const BASE_URL = process.env.BASE_URL;
export const X_API_KEY = process.env.X_API_KEY;

export function useAxios({ url, method = 'GET', body = null, headers = null, return_obj }) {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const dispatch = useDispatch();
    const router = useRouter();
    const redux_token = useSelector((state) => state?.user_details?.user_detail?.token);
    const redux_currency = useSelector((state) => state?.user_details?.user_detail?.user?.userCurrency?.code);
    let refetch;
    const fetchData = async (p_url, p_token) => {
       
        if (!((p_url || url)?.includes('undefined'))) {
           
            const auth_obj = redux_token ? { "Authorization": redux_token } : p_token ? { 'Authorization': p_token } : {};
            setLoading(true);
            try {
                console.log(`${BASE_URL}/${url}`)
                const response = await axios({
                    method: "get",
                    url: (p_url || url)?.includes("http") ? (url || p_url) : p_url ? `${BASE_URL}/${p_url}` : `${BASE_URL}/${url}`,
                    // data: body,
                    headers: {
                        'x-api-key': X_API_KEY,
                        "Content-Type": "*/*",
                        ...auth_obj
                    }
                });
                if (!return_obj) {
                    setData(response.data);
                    setError(null);
                }
                else {
                    return response.data
                }
            } catch (err) {
                 if ((!no_401_error) && (err?.status == 401)) {
                    toast.error(err.response?.data?.msg || 'Please login !', {
                        theme: "colored"
                    });
                    dispatch(setuser_detail({
                        user: {
                            id: deviceID,
                            userCurrency: redux_state?.user?.userCurrency
                        }
                    }));
                    dispatch(settotal_cart(0));
                    dispatch(settotal_favs(0));
                    router.replace("/sign-in");
                }
                else if (err.response?.data?.msg == 'Invalid Token!') {
                    toast.error('Session Expired!', {
                        theme: "colored"
                    });
                    dispatch(setuser_detail({
                        user: {
                            id: deviceID,
                            userCurrency: redux_state?.user?.userCurrency
                        }
                    }));
                    dispatch(settotal_cart(0));
                    dispatch(settotal_favs(0));
                    router.replace("/sign-in");
                }
                else if (err?.response?.data?.msg && !no_error) {
                    toast.error(err?.response?.data?.msg, {
                        theme: "colored",
                        toastId: 'error1',
                    });
                }
                setError(err);
                setData(null);
                return err;
            } finally {
                setLoading(false);
            }
        }
    };


    useEffect(() => {
        if (url) {
            fetchData();
        }
    }, [url, method, body, headers]);

    return { data, loading, error, refetch: fetchData };
};

export function usePostAxios() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const dispatch = useDispatch();
    const router = useRouter();
    const redux_state = useSelector(state => state?.user_details?.user_detail);
    const redux_token = useSelector(state => state?.user_details?.user_detail?.token);
    const redux_currency = useSelector((state) => state?.user_details?.user_detail?.user?.userCurrency?.code);

    const postData = async ({ url, body = {}, headers = {}, token, no_currency, no_401_error,no_error }) => {
        const auth_obj = redux_token ? { "Authorization": redux_token } : token ? { "Authorization": token } : {};
        if (url) {
            setLoading(true);
            try {
                console.log(`${BASE_URL}/${url}`, body)
                const response = await axios.post(`${BASE_URL}/${url}`, body,
                    {
                        headers: {
                            'x-api-key': X_API_KEY,
                            'Content-Type': 'application/json',
                            ...auth_obj,
                            ...headers,
                        },
                    });
                    console.log(response)
                if (response.data.status) {
                    setData(response.data);
                    setError(null);
                    return response;
                }
                else {
                    toast.error(response.data.msg, {
                        theme: "colored"
                    })
                }

                return response

            } catch (err) {
                if ((!no_401_error) && (err?.status == 401)) {
                    toast.error(err.response?.data?.msg || 'Please login !', {
                        theme: "colored"
                    });
                    dispatch(setuser_detail({
                        user: {
                            id: deviceID,
                            userCurrency: redux_state?.user?.userCurrency
                        }
                    }));
                    dispatch(settotal_cart(0));
                    dispatch(settotal_favs(0));
                    router.replace("/sign-in");
                }
                else if (err.response?.data?.msg == 'Invalid Token!') {
                    toast.error('Session Expired!', {
                        theme: "colored"
                    });
                    dispatch(setuser_detail({
                        user: {
                            id: deviceID,
                            userCurrency: redux_state?.user?.userCurrency
                        }
                    }));
                    dispatch(settotal_cart(0));
                    dispatch(settotal_favs(0));
                    router.replace("/sign-in");
                }
                else if (err?.response?.data?.msg && !no_error) {
                    toast.error(err?.response?.data?.msg, {
                        theme: "colored",
                        toastId: 'error1',
                    });
                }
                setError(err);
                setData(null);
                return err;
            } finally {
                setLoading(false);
            }
        }
    };

    return { postData, data, loading, error };
};

export const get_pincode_details_api = (pincode) => {
    return axios.get("https://api.postalpincode.in/pincode/" + pincode);
};