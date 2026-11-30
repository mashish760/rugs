import InputField from '../../utilities/Input_field'
import DialogBox from '../../utilities/DialogBox'
import React, { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux';
import SelectField from '../../utilities/Select_Field';
import { FaEdit } from 'react-icons/fa';
import { useAxios, usePostAxios } from '../../apis';
import { toast } from 'react-toastify';
import { deviceID, setuser_detail } from '../../redux_prog/slices/userSlice';
import InputBox from '../../utilities/InputBox';
const RenderInput = ({ name, placeholder, type = "text", errors, user_data, upd_user_data }) => {

    const [otp_sent, setotp_sent] = useState(false);
    const [otp_verified, setotp_verified] = useState(user_data[name]?true:false);
    const post_Axios = usePostAxios();
    const [otp, setotp] = useState('')

    const send_otp = (type, func) => {
        post_Axios.postData({
            url: "api/v1/send-otp",
            body: {
                emailOrPhone: user_data[name],
                type: (name == "email") ? "email" : "phone",
                platformId: deviceID
            }
        }).then((res) => {
            if (res.data?.status) {
                toast.success('OTP Sent Successfully!');
                setotp_sent(true);
            }
        }).catch((err) => {
            console.warn(err);
        });
    };

    const verify_otp = () => {
        post_Axios.postData({
            url: "api/v1/update-phone-or-email",
            body: {
                otp: otp,
                email: (name == "email")?user_data[name]:undefined,
                phone:(name == "email")?undefined:user_data[name],
                updationType: (name == "email") ? "email" : "phone"
            }
        }).then((res) => {
            if (res.data?.status) {
                toast.success('OTP verified Successfully!');
                setotp_verified(true);
            }
        }).catch((err) => {
            console.warn(err);
        });
    };

    return (
        <>
            <div className='relative'>
                <InputBox
                    placeholder={placeholder}
                    type={type}
                    value={user_data[name]}
                    onChange={(e) => {
                        upd_user_data({ [name]: e.target.value });
                        if ((name == 'email') || (name == 'mobile_number')) {
                            setotp_sent(false);
                            setotp_verified(false);
                            setotp('')
                        }
                    }}
                    style={{
                        borderBottom: errors[name] ? "1px solid red" : "1px solid #ccc"
                    }}
                />
                {
                    ((name == 'email') || (name == "mobile_number")) ?
                        <div
                            onClick={() => { if (!otp_verified) { send_otp(); } }}
                            className={(otp_verified ? "bg-[green] text-white " : "bg-white ") + "absolute top-[15px] right-2 border border-1 border-[#ccc] cursor-pointer rounded px-2 py-1 mt-[-3px] font-bold text-xs uppercase"}>
                            {otp_verified ? 'Verified' : 'Send OTP'}
                        </div>
                        :
                        ''
                }
                {
                    (((name == 'otp_email') || (name == "otp_phone")) && (otp_sent)) ?
                        <div
                            onClick={() => { verify_otp(); }}
                            className={"absolute top-[15px] right-2 border border-1 border-[#ccc] bg-white cursor-pointer rounded px-2 py-1 mt-[-3px] font-bold text-xs uppercase"}>
                            {'Verify OTP'}
                        </div>
                        :
                        ''
                }
                {errors[name] && <p className="text-red-500 text-sm mt-1">{errors[name]}</p>}
            </div>
            {
                (otp_sent && !otp_verified) ?
                    <div className='relative mt-1'>
                        <InputBox
                            placeholder={'Enter OTP'}
                            value={otp}
                            onChange={(e) => {
                                setotp(e.target.value);
                            }}
                            style={{
                                // borderBottom: errors[name] ? "1px solid red" : "1px solid #ccc"
                            }}
                        />

                        <div
                            onClick={() => { verify_otp(); }}
                            className={"absolute top-[15px] right-2 border border-1 border-[#ccc] bg-white cursor-pointer rounded px-2 py-1 mt-[-3px] font-bold text-xs uppercase"}>
                            {'Verify OTP'}
                        </div>
                        {/* 
                {errors[name] && <p className="text-red-500 text-sm mt-1">{errors[name]}</p>} */}
                    </div>
                    :
                    ''
            }
        </>
    )
};

const Update_User = ({ }) => {
    const redux_state = useSelector(state => state?.user_details?.user_detail);
    const u_data = redux_state?.user;
    const b2b_user = redux_state?.user?.role == "b2b";
    const [open, setopen] = useState(false);
    const state_data = useAxios({ url: "admin/state-list/102" });
    const post_Axios = usePostAxios();

    const state_options = state_data?.data?.data?.state?.map((el) => {
        return {
            label: el?.name,
            value: el?.name
        }
    });


    const [user_data, setuser_data] = useState(b2b_user ? {
        "email": u_data.email || '',
        "mobile_number": u_data?.mobile_number || '',
        "company_name": u_data?.company_name || '',
        "pin_code": u_data?.pin_code || '',
        "state": u_data?.state || '',
        "business_details": u_data?.business_details
    } : {
        "first_name": u_data?.first_name || '',
        "last_name": u_data?.last_name || '',
        "email": u_data?.email || '',
        "mobile_number": u_data?.mobile_number || '',
    });

    const [errors, setErrors] = useState({});

    const upd_user_data = (val_obj) => {
        setuser_data({
            ...user_data,
            ...val_obj
        });
    };

    const dispatch = useDispatch();

    const validate = () => {
        const newErrors = {};
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const mobileRegex = /^[0-9]{10}$/;
        const pinRegex = /^[0-9]{6}$/;

        if (b2b_user) {
            if (!user_data.company_name.trim()) newErrors.company_name = "Company Name is required";
            if (!user_data.business_details.trim()) newErrors.business_details = "Business Details are required";
        } else {
            if (!user_data.first_name.trim()) newErrors.first_name = "First Name is required";
            if (!user_data.last_name.trim()) newErrors.last_name = "Last Name is required";
        }

        if (!user_data.email.trim()) newErrors.email = "Email is required";
        else if (!emailRegex.test(user_data.email)) newErrors.email = "Invalid email format";

        if (!user_data.mobile_number.trim()) newErrors.mobile_number = "Mobile Number is required";
        else if (!mobileRegex.test(user_data.mobile_number)) newErrors.mobile_number = "Must be 10 digits";

        if (b2b_user) {
            if (!user_data.pin_code.trim()) newErrors.pin_code = "Pin Code is required";
            else if (!pinRegex.test(user_data.pin_code)) newErrors.pin_code = "Invalid Pin Code";

            if (!user_data.state.trim()) newErrors.state = "State is required";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = () => {
        if (validate()) {
            console.log("Submitting Data:", user_data);
            // perform API call here
            const data = b2b_user ? {
                "email": user_data.email,
                "phone": user_data?.mobile_number,
                "company_name": user_data?.company_name,
                "pin_code": user_data?.pin_code,
                "state": user_data?.state,
                "business_details": user_data?.business_details
            } : {
                "first_name": user_data?.first_name,
                "last_name": user_data?.last_name,
                "email": user_data?.email,
                "phone": user_data?.mobile_number,
            };
            post_Axios.postData({ url: "api/v1/update-profile", body: data }).then((res) => {
                if (res.data.status) {
                    toast.success('User updated successfully!');
                    dispatch(setuser_detail({
                        ...redux_state,
                        user: {
                            ...redux_state?.user,
                            ...data
                        }
                    }));
                    setopen(false);
                }
            }).catch((err) => {
                console.warn(err);
            });
        }
    };



    return (
        <>
            <FaEdit onClick={() => {
                console.warn({user_data});
                
                setopen(true)
            }} className="cursor-pointer" />
            <DialogBox
                open={open}
                handleClose={() => setopen(false)}
                label={'UPDATE USER'}
            >
                <div className='w-[50vw] min-w-[300px] px-2 pb-2 flex flex-col gap-3'>
                    {b2b_user ? (
                        <>
                            {<RenderInput name="company_name" placeholder={"Company Name"} type='text' errors={errors} user_data={user_data} upd_user_data={upd_user_data} />}
                            {<RenderInput name="business_details" placeholder={"Business Details"} type='text' errors={errors} user_data={user_data} upd_user_data={upd_user_data} />}
                            {<RenderInput name="email" placeholder={"Email"} type='text' errors={errors} user_data={user_data} upd_user_data={upd_user_data} />}
                            {<RenderInput name="mobile_number" placeholder={"Mobile Number"} type='text' errors={errors} user_data={user_data} upd_user_data={upd_user_data} />}
                            {<RenderInput name="pin_code" placeholder={"Pin Code"} type='text' errors={errors} user_data={user_data} upd_user_data={upd_user_data} />}
                            <div>
                                <SelectField
                                    placeholder={'State'}
                                    options={state_options}
                                    value={user_data.state}
                                    onChange={(e) => upd_user_data({ state: e.target.value })}
                                    style={{
                                        borderBottom: errors.state ? "1px solid red" : "1px solid #ccc"
                                    }}
                                />
                                {errors.state && <p className="text-red-500 text-sm mt-1">{errors.state}</p>}
                            </div>
                        </>
                    ) : (
                        <>
                            {<RenderInput name="first_name" placeholder={"First Name"} type='text' errors={errors} user_data={user_data} upd_user_data={upd_user_data} />}
                            {<RenderInput name="last_name" placeholder={"Last Name"} type='text' errors={errors} user_data={user_data} upd_user_data={upd_user_data} />}
                            {<RenderInput name="email" placeholder="Email" type='text' errors={errors} user_data={user_data} upd_user_data={upd_user_data} />}
                            {<RenderInput name="mobile_number" placeholder="Mobile Number" type='text' errors={errors} user_data={user_data} upd_user_data={upd_user_data} />}
                        </>
                    )}

                    <button
                        onClick={handleSubmit}
                        className="cursor-pointer bg-[var(--base-color)] text-white rounded p-2 mt-2"
                    >
                        SUBMIT
                    </button>
                </div>
            </DialogBox>
        </>
    );
};

export default Update_User;
