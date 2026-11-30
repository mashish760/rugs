"use client";
import { useEffect, useState } from "react";
import { FaCheck, FaCheckCircle, FaEdit, FaTrash } from "react-icons/fa";
import { useDispatch, useSelector } from "react-redux";
import { setloading } from "../../redux_prog/slices/loaderSlice";
import DialogBox from "../../utilities/DialogBox";
import InputBox from "../../utilities/InputBox";
import CountryDropdown from "./CountryDropdown";
import { get_pincode_details_api, useAxios, usePostAxios } from "../../apis";
import { capitalizeFirstLetter, showConfirmToast, validateObject } from "../../utilities";
import { toast } from "react-toastify";
import loader_gif from "../../../public/assets/images/loading_gif.gif";
import Not_Found from "../../utilities/Not_Found";

const addresses = Array(5).fill({
  name: "John Doe",
  address: "Morem ipsum dolor sit amet, consectetur.....",
  pin: "123456",
  phone: "+91-1234567890",
  type: "Home",
});

const SavedAddresses = () => {

  // const { selectedProfileTab } = props;
  const dispatch = useDispatch();
  const [loading, setloading_r] = useState(false);
  const redux_State = useSelector((state) => state?.user_details?.user_detail);
  const redux_State_id = redux_State?.user?.id;
  const redux_State_token = useSelector((state) => state?.user_details?.user_detail?.token);
  const [user_addresses, setuser_addresses] = useState([]);
  const r_loading = useSelector(state => state?.loader_data?.loading);
  const [selected_address, setselected_address] = useState({});
  const [errors, seterrors] = useState({});

  const post_api = usePostAxios()
  const get_api = useAxios({ return_obj: true });

  const get_address = () => {
    dispatch(setloading(true));
    // const res = address_api?.data;
    get_api.refetch("api/v1/user-address?user_id=" + redux_State_id).then((res) => {
      dispatch(setloading(false));
      setuser_addresses(res?.data?.user_address);
      setselected_address(res?.data?.user_address?.filter((el) => {
        return el.default == 1;
      })[0]);
    }).catch((Err) => {
      dispatch(setloading(false));
      console.warn(Err);
    });
  };

  useEffect(get_address, []);

  const [address_flag, setaddress_flag] = useState(false);
  const [countries, setcountries] = useState([{ name: "Other" }]);
  const [cities, setcities] = useState([{ name: "Other" }]);
  const [states, setstates] = useState([{ name: "Other" }]);
  const [other_country_flag, setother_country_flag] = useState(false);
  const [other_state_flag, setother_state_flag] = useState(false);
  const [other_city_flag, setother_city_flag] = useState(false);
  const [add_address_flag, setadd_address_flag] = useState(false);
  const [address_form_loading, setaddress_form_loading] = useState(false);
  const [modal_box, setmodal_box] = useState(false);
  const [pin_code_data, setpin_code_data] = useState([]);
  const [shipping_address, setshipping_address] = useState({
    country: "",
    first_name: "",
    last_name: "",
    address: "",
    aportment: "",
    pincode: "",
    city: "",
    phone_number: redux_State?.user?.mobile_number,
          state: "",
          email: redux_State?.user?.email
    // postalCode:""
  });

  const { email, country, first_name, last_name, company, address, aportment, pincode, city, phone_number, state } = shipping_address;

  const upd_shipping_address = (val_obj) => {
    setshipping_address({
      ...shipping_address,
      ...val_obj
    });
    seterrors({});
  };

  const state_api = useAxios({ url: "admin/state-list/" + ((countries?.length > 0) ? countries?.filter((el) => { return el.name == ((pin_code_data?.length > 0) && (pin_code_data[0]?.PostOffice?.length > 0) ? pin_code_data[0]?.PostOffice[0]?.Country : '') })[0]?.id : '') });
  const city_api = useAxios({ url: "admin/city-list/" + ((states?.length > 0) ? states?.filter((el) => { return el.name == ((pin_code_data?.length > 0) && (pin_code_data[0]?.PostOffice?.length > 0) ? pin_code_data[0]?.PostOffice[0]?.State : '') })[0]?.id : "") });
  const country_api = useAxios({ url: "admin/country-list" });

  useEffect(() => {
    if (state_api?.data?.data?.state?.length > 0) {
      const state_res = state_api?.data;
      setstates([
        ...state_res.data.state,
        {
          name: 'Other'
        }
      ]);
    }
  }, [state_api?.data]);

  useEffect(() => {
    if (city_api?.data?.data?.state?.length > 0) {
      setcities([
        ...city_api?.data.data.state,
        {
          name: 'Other'
        }
      ]);
    }
  }, [city_api?.data]);

  useEffect(() => {
    get_pincode_details_api(pincode).then((res) => {
      // pincode_api?.refetch();
      if (res.data?.length > 0) {
        setpin_code_data(res.data);
        upd_shipping_address({
          ...shipping_address,
          city: res.data[0]?.PostOffice[0]?.District,
          country: res.data[0]?.PostOffice[0]?.Country,
          state: res.data[0]?.PostOffice[0]?.State,
        });
      }
    }).catch((err) => {
      console.warn(err);
    });
  }, [pincode]);

  useEffect(() => {
    if (pin_code_data?.length > 0) {
      state_api?.refetch();
      city_api?.refetch();
    }
  }, [pin_code_data]);

  useEffect(() => {
    if (country_api?.data?.data?.country?.length > 0) {
      setcountries([...country_api.data.data.country,
      {
        name: 'Other'
      }]);
    }
  }, [country_api?.data]);


  const get_states = (id) => {
  }

  const get_cities = (id) => {
    // get_city_api(id).then((res) => {
    //   setcities([
    //     ...res.data.data.state,
    //     {
    //       name: 'Other'
    //     }
    //   ]);
    // }).catch((err) => {
    //   console.warn(err);
    // })
  };

  const upd_address = () => {

    const valid_obj = validateObject({ country, first_name, address, pincode, city, phone_number, state, email });
    console.warn(valid_obj);

    if (valid_obj?.isValid) {
      setaddress_form_loading(true);
      post_api.postData({
        url: "api/v1/user-address/update/" + shipping_address?.id,
        body: {
          country, first_name, last_name, company, address, aportment, pincode, city, phone_number, state, email
        }
      }).then((res) => {
        if (res.data?.status) {
          setaddress_form_loading(false);
          toast.success('Address updated successfully!');
          setmodal_box(false);
          // console.warn(res);
          get_address();
        }
      }).catch((err) => {
        setaddress_form_loading(false);
        console.warn(err);
        toast.error(err.response.data.msg);
      })
    }
    else {
      const obj = {};
      for (let index = 0; index < Object.keys(valid_obj?.errors).length; index++) {
        const element = Object.keys(valid_obj?.errors)[index];
        obj[element] = capitalizeFirstLetter(element == "aportment" ? "apartment" : element) + " is " + (valid_obj?.errors[element] || 'required');
      }
      seterrors(obj);
    }
  };

  const create_address = () => {
    const valid_obj = validateObject({ ...shipping_address, last_name: "--", aportment: "--" });
    if (valid_obj?.isValid) {
      if (valid_obj?.isValid) {
        setaddress_form_loading(true);
        post_api.postData({ url: "api/v1/user-address/create", body: shipping_address }).then((res) => {
          if (res.data?.status) {
            setaddress_form_loading(false);
            // console.warn(res);
            toast.success('Address added successfully!');
            setselected_address(res.data.data);
            setadd_address_flag(false);
            setaddress_flag(false);
            get_address();
            setmodal_box(false);
          }
        }).catch((err) => {
          setaddress_form_loading(false);
          console.warn(err);
          toast.error(err.response.data.msg);
        })
      }
      else {
        const obj = {};
        for (let index = 0; index < Object.keys(valid_obj?.errors).length; index++) {
          const element = Object.keys(valid_obj?.errors)[index];
          obj[element] = capitalizeFirstLetter(element == "aportment" ? "apartment" : element) + " is " + (valid_obj?.errors[element] || 'required');
        }
        seterrors(obj);
      }
    }
    else {
      const obj = {};
      for (let index = 0; index < Object.keys(valid_obj?.errors).length; index++) {
        const element = Object.keys(valid_obj?.errors)[index];
        obj[element] = capitalizeFirstLetter(element == "aportment" ? "apartment" : element) + " is " + (valid_obj?.errors[element] || 'required');
      }
      seterrors(obj);
    }
  };

  const del_address = (id) => {
    get_api.refetch("api/v1/user-address/delete/" + id).then((res) => {
      toast.success('Address deleted successfully!');
      console.warn(res);
      get_address();
    }).catch((err) => {
      toast.error(err.response.data.msg);
    })
  };

  const set_default_address = (id) => {
    get_api.refetch("api/v1/user-address/set-default/" + id).then((res) => {
      console.warn(res);
      get_address();
    }).catch((err) => {
      toast.error(err.response.data.msg);
    })
  };

  return (
    <>
      <section className="rounded-lg" >
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold border-l-4 border-[var(--base-color)] pl-2">
            Saved Address
          </h2>
          <button onClick={() => setmodal_box(true)} className="bg-[var(--base-color)] cursor-pointer text-white px-4 py-2 rounded text-sm font-medium hover:bg-[var(--base-color-hover)] transition">
            + Add Address
          </button>
        </div>

        {/* Grid of address cards */}
        {
          (user_addresses?.length > 0) ?
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
              {
                user_addresses.map((item, idx) => (
                  <div
                    key={idx}
                    className="bg-white rounded shadow shadow-xl min-w-[270px] p-4 relative space-y-1"
                  >
                    <div className="w-full flex justify-between">
                      <p className="font-semibold">{item.first_name + " " + item.last_name}</p>
                      <button
                        onClick={() => {
                          // showConfirmToast('Do you want delete this address?', () => {
                          set_default_address(item.id);
                          // })
                        }}
                        className="flex items-center cursor-pointer gap-1 text-sm border border-gray-300 rounded px-3 py-1 bg-[#F8F8F8]">
                        {item.default == 1 ?
                          <FaCheckCircle className="text-gray-600 text-xs" /> :
                          <FaCheck className="text-gray-600 text-xs" />} Default
                      </button>
                    </div>
                    <p className="text-sm text-gray-700 mt-1">
                      Address : {
                        item?.aportment + " " + item.address + " " +
                        item?.city + " " + item?.state}
                    </p>
                    <p className="text-sm text-gray-700">Pin Code : {item.pincode}</p>
                    <p className="text-sm text-gray-700">Phone : {item.phone_number}</p>

                    {/* Buttons */}
                    <div className="flex gap-2 pt-2 flex-wrap">
                      <button onClick={() => {
                        setmodal_box(true);
                        setshipping_address(item);
                      }} className="flex items-center cursor-pointer gap-1 text-sm border border-gray-300 rounded px-2 py-1 bg-[#F8F8F8]">
                        <FaEdit className="text-gray-600 text-xs" /> Edit
                      </button>
                      <button
                        onClick={() => {
                          showConfirmToast('Do you want delete this address?', () => {
                            del_address(item.id);
                          })
                        }}
                        className="flex items-center cursor-pointer gap-1 text-sm border border-gray-300 rounded px-3 py-1 bg-[#F8F8F8]">
                        <FaTrash className="text-gray-600 text-xs" /> Remove
                      </button>

                    </div>
                  </div>
                ))

              }
            </div>
            :
            <Not_Found heading={'No address found'} />
        }

      </section>
      <DialogBox label={shipping_address?.id ? "Update Address" : 'Add Address'} open={modal_box} handleClose={() => {
        setmodal_box(false);
        setshipping_address({
          country: "",
          first_name: "",
          last_name: "",
          address: "",
          aportment: "",
          pincode: "",
          city: "",
          phone_number: redux_State?.user?.mobile_number,
          state: "",
          email: redux_State?.user?.email
        });
      }}>
        <div className="w-full p-4 pt-0">
          <div className="flex flex-col gap-4">
            <div className="w-full">
              <InputBox
                value={pincode}
                onChange={(e) => {
                  upd_shipping_address({
                    pincode: e.target.value
                  });
                }}
                type="number"
                id="postalCode"
                name="postalCode"
                placeholder="Postal Code"
                error={errors?.pincode}
                className="flex-grow mt-1 block w-full px-4 h-[50px] border rounded-sm focus:outline-none focus:ring-0.5 focus:ring-[#D9D9D9] font-avenir text-[16px] text-tertiary"
              />
            </div>
            {
              other_country_flag ?
                <InputBox
                  value={country}
                  onChange={(e) => {
                    upd_shipping_address({
                      country: e.target.value
                    });
                  }}
                  suffix={<span
                    style={{
                      cursor: "pointer"
                    }}
                    onClick={() => {
                      setother_country_flag(false)
                    }}>
                    &times;
                  </span>}
                  type="text"
                  id="country"
                  name="country"
                  placeholder="Country/Region"
                  className="flex-grow mt-1 block w-full px-4 h-[50px] border rounded-sm focus:outline-none focus:ring-0.5 focus:ring-[#D9D9D9] font-avenir text-[16px] text-tertiary"
                  error={errors?.country}
                />
                :
                <CountryDropdown label={'Country/Region'} options={countries} value={country}
                  onChange={(e) => {
                    if (e.target.value == 'Other') {
                      setother_country_flag(true)
                    }
                    else {
                      upd_shipping_address({
                        country: e.target.value,
                        state: e.target.value != country ? '' : state,
                        city: e.target.value != country ? '' : city
                      });
                      get_states(countries?.filter((el) => { return el.name == e.target.value })[0]?.id);
                    }
                  }} />
            }

            <div className="w-full flex flex-row justify-between items-center gap-2">
              <div className="w-1/2">
                <InputBox
                  value={first_name}
                  onChange={(e) => {
                    upd_shipping_address({
                      first_name: e.target.value
                    })
                  }}
                  type="text"
                  id="first_Name"
                  name="first_Name"
                  placeholder="First Name"
                  className="flex-grow mt-1 block w-full px-4 h-[50px] border rounded-sm focus:outline-none focus:ring-0.5 focus:ring-[#D9D9D9] font-avenir text-[16px] text-tertiary"
                  error={errors?.first_name}
                />
              </div>
              <div className="w-1/2">
                <InputBox
                  value={last_name}
                  onChange={(e) => {
                    upd_shipping_address({
                      last_name: e.target.value
                    })
                  }}
                  type="text"
                  id="last_Name"
                  name="last_Name"
                  placeholder="Last Name"
                  className="flex-grow mt-1 block w-full px-4 h-[50px] border rounded-sm focus:outline-none focus:ring-0.5 focus:ring-[#D9D9D9] font-avenir text-[16px] text-tertiary"
                  error={errors?.last_name}
                />
              </div>
            </div>
            <InputBox
              value={aportment}
              onChange={(e) => {
                upd_shipping_address({
                  aportment: e.target.value
                })
              }}
              type="text"
              id="aportment"
              name="aportment"
              placeholder="Apartment, suite, etc (optional)"
              className="flex-grow mt-1 block w-full px-4 h-[50px] border rounded-sm focus:outline-none focus:ring-0.5 focus:ring-[#D9D9D9] font-avenir text-[16px] text-tertiary"
              error={errors?.aportment}
            />
            <InputBox
              value={address}
              onChange={(e) => {
                upd_shipping_address({
                  address: e.target.value
                })
              }}
              type="text"
              id="address"
              name="address"
              placeholder="Address"
              className="flex-grow mt-1 block w-full px-4 h-[50px] border rounded-sm focus:outline-none focus:ring-0.5 focus:ring-[#D9D9D9] font-avenir text-[16px] text-tertiary"
              error={errors?.address}
            />
            <InputBox
              value={email}
              onChange={(e) => {
                upd_shipping_address({
                  email: e.target.value
                })
              }}
              type="text"
              id="email"
              name="Email"
              placeholder="Email"
              className="flex-grow mt-1 block w-full px-4 h-[50px] border rounded-sm focus:outline-none focus:ring-0.5 focus:ring-[#D9D9D9] font-avenir text-[16px] text-tertiary"
              error={errors?.email}
            />

            <div className="w-full flex flex-row justify-between items-center gap-2">

              <div className="w-full">
                <InputBox
                  value={phone_number}
                  onChange={(e) => {
                    upd_shipping_address({
                      phone_number: e.target.value
                    })
                  }}
                  type="number"
                  id="phone_number"
                  name="phone_number"
                  placeholder="Phone"
                  className="flex-grow mt-1 block w-full px-4 h-[50px] border rounded-sm focus:outline-none focus:ring-0.5 focus:ring-[#D9D9D9] font-avenir text-[16px] text-tertiary"
                  error={errors?.phone_number}
                />
              </div>
            </div>
            <div className="w-full flex flex-row justify-between items-center gap-2">
              <div className="w-1/2">
                {
                  other_state_flag ?
                    <InputBox
                      value={state}
                      onChange={(e) => {
                        upd_shipping_address({
                          state: e.target.value
                        });
                      }}
                      suffix={<span
                        style={{
                          cursor: "pointer"
                        }}
                        onClick={() => {
                          setother_state_flag(false)
                        }}>
                        &times;
                      </span>}
                      type="text"
                      id="state"
                      name="state"
                      placeholder="State"
                      className="flex-grow mt-1 block w-full px-4 h-[50px] border rounded-sm focus:outline-none focus:ring-0.5 focus:ring-[#D9D9D9] font-avenir text-[16px] text-tertiary"
                      error={errors?.state}
                    />
                    :
                    <CountryDropdown label={'State'} options={states} value={state} onChange={(e) => {
                      if (e.target.value == "Other") {
                        setother_state_flag(true);
                      }
                      else {
                        upd_shipping_address({
                          city: e.target.value == state ? city : "",
                          state: e.target.value,
                        });
                        get_cities(states?.filter((el) => { return el.name == e.target.value })[0]?.id);
                      }
                    }} />
                }
              </div>
              <div className="w-1/2">
                {
                  other_city_flag ?
                    <InputBox
                      value={city}
                      onChange={(e) => {
                        upd_shipping_address({
                          city: e.target.value
                        });
                      }}
                      suffix={<span
                        style={{
                          cursor: "pointer"
                        }}
                        onClick={() => {
                          setother_city_flag(false)
                        }}>
                        &times;
                      </span>}
                      type="text"
                      id="city"
                      name="city"
                      placeholder="City"
                      className="flex-grow mt-1 block w-full px-4 h-[50px] border rounded-sm focus:outline-none focus:ring-0.5 focus:ring-[#D9D9D9] font-avenir text-[16px] text-tertiary"
                      error={errors?.city}
                    />
                    :
                    <CountryDropdown label={'City'} options={cities} value={city} onChange={(e) => {
                      if (e.target.value == "Other") {
                        setother_city_flag(true);
                      }
                      else {
                        upd_shipping_address({
                          city: e.target.value
                        });
                      }
                    }} />
                }

              </div>
            </div>
            <div className="w-full flex items-center justify-end gap-2">
              <button
                onClick={() => {
                  setuser_addresses(user_addresses?.map((li, index) => {
                    return {
                      ...li,
                      edit_flag: false
                    }
                  }));
                  setadd_address_flag(false);
                  setmodal_box(false);
                }}
                style={{
                  padding: "10px",
                  backgroundColor: "#fff",
                  color: "var(--base-color)",
                  border: "1px solid var(--base-color)",
                  cursor: "pointer"
                }}>
                Close
              </button>
              <button
                style={{
                  padding: "10px",
                  backgroundColor: "var(--base-color)",
                  color: "#fff",
                  cursor: "pointer"
                }}
                onClick={() => {
                  if (shipping_address?.id) {
                    upd_address();
                  }
                  else {
                    create_address()
                  }
                }}
              >
                {
                  loading ?
                    <Image
                      src={loader_gif}
                      style={{
                        height: "23px",
                        width: "23px"
                      }}
                      alt='loader'
                    />
                    :
                    shipping_address?.id ? "Update" : "Add"}
              </button>
            </div>
          </div>
        </div>
      </DialogBox>
    </>
  );
};

export default SavedAddresses;
