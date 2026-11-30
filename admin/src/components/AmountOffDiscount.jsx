import { useState, useEffect } from "react";
import FileUpload from "../sharedComponents/FileUpload";
import { useSetterRow } from "../hooks/setterRow";
import { createCouponCodeApi, updateCouponCodeApi } from "../constant/url";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { useLocation } from "react-router-dom";
import { Switch } from "@mui/material";

const AmountoffOrder = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { callSetterRow } = useSetterRow();

  // Parse the coupon data if it exists
  let formData = null;
  try {
    formData = location?.state?.coupon
      ? JSON.parse(location.state.coupon)
      : null;
  } catch (error) {
    console.error("Error parsing coupon data:", error);
  }

  const isEditMode = !!formData?.allFiledFormUpdate;
  const couponData = formData?.allFiledFormUpdate;

  const [fixedAmountValue, setFixedAmountValue] = useState("");
  const [percentageValue, setPercentageValue] = useState("");
  const [maxAmount, setMaxAmount] = useState("");
  const [minOrderAmount, setMinOrderAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("percentage");
  const [discountCode, setDiscountCode] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [heading, setHeading] = useState("");
  const [description, setDescription] = useState("");
  const [imageId, setImageId] = useState(null);
  const [status, setStatus] = useState(true);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // Date restrictions
  const [isStartDatePast, setIsStartDatePast] = useState(false);
  const [isEndDatePast, setIsEndDatePast] = useState(false);

  // Populate form fields if in edit mode - run only once
  useEffect(() => {
    if (isEditMode && couponData && couponData.id) {
      setDiscountCode(couponData.code || "");
      setHeading(couponData.heading || "");
      setDescription(couponData.description || "");

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      // Format dates for input fields (YYYY-MM-DD)
      if (couponData.start_date) {
        const startDateObj = new Date(couponData.start_date);
        startDateObj.setHours(0, 0, 0, 0);
        setStartDate(startDateObj.toISOString().split("T")[0]);

        // Check if start date is in the past
        setIsStartDatePast(startDateObj < today);
      }
      if (couponData.end_date) {
        const endDateObj = new Date(couponData.end_date);
        endDateObj.setHours(0, 0, 0, 0);
        setEndDate(endDateObj.toISOString().split("T")[0]);

        // Check if end date is in the past
        setIsEndDatePast(endDateObj < today);
      }

      setMinOrderAmount(couponData.min_order_amount || "");

      // Set payment method and amount based on type
      if (couponData.type === "Percentage") {
        setPaymentMethod("percentage");
        setPercentageValue(couponData.amount || "");
      } else {
        setPaymentMethod("fixed");
        setFixedAmountValue(couponData.amount || "");
      }

      setMaxAmount(couponData.max_amount || "");
      setStatus(couponData.status === 1);

      // Set image if available
      if (couponData.image_id && couponData.imageUrl) {
        setImageId({
          id: couponData.image_id,
          file: couponData.imageUrl,
        });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [couponData?.id]);

  const generateRandomCode = () => {
    const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let result = "";
    result += characters.charAt(Math.floor(Math.random() * 26));
    const length = Math.floor(Math.random() * 3) + 8;
    for (let i = 0; i < length; i++) {
      result += characters.charAt(
        Math.floor(Math.random() * characters.length)
      );
    }
    setDiscountCode(result);
  };

  const validateForm = () => {
    const newErrors = {};

    if (!discountCode.trim()) newErrors.code = "Discount code is required";
    if (!heading.trim()) newErrors.heading = "Heading is required";
    if (!description.trim()) newErrors.description = "Description is required";

    if (!startDate) {
      newErrors.startDate = "Start date is required";
    }

    if (!endDate) {
      newErrors.endDate = "End date is required";
    }

    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      if (start >= end) {
        newErrors.endDate = "End date must be after start date";
      }
    }

    if (!minOrderAmount || parseFloat(minOrderAmount) <= 0) {
      newErrors.minOrderAmount = "Minimum order amount must be positive";
    }

    const amount =
      paymentMethod === "percentage" ? percentageValue : fixedAmountValue;
    if (!amount || parseFloat(amount) <= 0) {
      newErrors.amount = "Discount amount must be positive";
    }

    if (paymentMethod === "percentage" && parseFloat(percentageValue) > 100) {
      newErrors.amount = "Percentage cannot exceed 100%";
    }

    if (maxAmount && parseFloat(maxAmount) <= 0) {
      newErrors.maxAmount = "Max amount must be positive if provided";
    }

    if (!imageId || !imageId.id) {
      newErrors.imageId = "Image is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const resetForm = () => {
    setDiscountCode("");
    setHeading("");
    setDescription("");
    setStartDate("");
    setEndDate("");
    setMinOrderAmount("");
    setFixedAmountValue("");
    setPercentageValue("");
    setMaxAmount("");
    setImageId(null);
    setStatus(true);
    setErrors({});
  };

  const submitForm = async () => {
    if (!validateForm()) {
      toast.error("Please fix the errors before submitting");
      return;
    }

    setSubmitting(true);

    const amount =
      paymentMethod === "percentage"
        ? parseFloat(percentageValue)
        : parseFloat(fixedAmountValue);

    const payload = {
      code: discountCode,
      type: paymentMethod === "percentage" ? "Percentage" : "Fixed",
      minOrderAmount: parseFloat(minOrderAmount),
      amount: amount,
      maxAmount: maxAmount ? parseFloat(maxAmount) : undefined,
      status: status,
      heading: heading,
      description: description,
      startDate: isStartDatePast ? undefined : startDate,
      endDate: isEndDatePast ? undefined : endDate,
      imageId: imageId?.id || null,
    };

    // Add ID for update mode
    if (isEditMode && couponData?.id) {
      payload.id = couponData.id;
      try {
        const response = await callSetterRow({
          url: updateCouponCodeApi,
          bodyData: payload,
        });

        if (response?.status) {
          toast.success(response?.msg || "Coupon updated successfully");
          setTimeout(() => {
            navigate("/discount");
          }, 2000);
        }
      } catch (error) {
        console.error("Error submitting form:", error);
        toast.error("Error submitting form");
      } finally {
        setSubmitting(false);
      }
    } else {
      try {
        const response = await callSetterRow({
          url: createCouponCodeApi,
          bodyData: payload,
        });

        if (response?.status) {
          toast.success(response?.msg || "Coupon created successfully");
          resetForm();
          setTimeout(() => {
            navigate("/discount");
          }, 2000);
        }
      } catch (error) {
        console.error("Error submitting form:", error);
        toast.error("Error submitting form");
      } finally {
        setSubmitting(false);
      }
    }
  };

  return (
    <div className="w-full flex flex-col p-4">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        <div className="flex flex-col md:col-span-8 col-span-12 gap-5">
          {/* Discount Code Section */}
          <div className="bg-white rounded-xl py-5 px-5 flex flex-col border">
            <h6 className="block mb-2 text-gray-800 text-[14px] font-semibold">
              Discount Code
            </h6>
            <div className="flex justify-between items-center">
              <label
                htmlFor="discountCode"
                className="block mb-2 mt-4 text-gray-600 text-[14px] font-semibold"
              >
                Code
              </label>
              {!isEditMode && (
                <h6
                  className="text-[#005BD3] text-[14px] hover:underline hover:cursor-pointer"
                  onClick={generateRandomCode}
                >
                  Generate Random Code
                </h6>
              )}
            </div>
            <input
              type="text"
              id="discountCode"
              maxLength={100}
              value={discountCode}
              onChange={(e) => setDiscountCode(e.target.value)}
              disabled={isEditMode}
              className={`w-full text-gray-600 rounded-xl px-4 py-[10px] border ${errors.code ? "border-red" : "border-gray-300"
                } placeholder-gray-500 focus:outline-none ${isEditMode ? "bg-gray-100 cursor-not-allowed" : ""
                }`}
            />
            {errors.code && (
              <p className="text-red text-xs mt-1">{errors.code}</p>
            )}
            <h6 className="text-[14px] mt-2 text-gray-400">
              Customers must enter this code at checkout.
            </h6>
          </div>

          {/* Heading and Description */}
          <div className="bg-white rounded-xl py-5 px-5 flex flex-col gap-4 border">
            <h6 className="block mb-2 text-gray-800 text-[14px] font-semibold">
              Coupon Details
            </h6>

            <div>
              <label
                htmlFor="heading"
                className="block mb-2 text-gray-600 text-[14px] font-semibold"
              >
                Heading *
              </label>
              <input
                type="text"
                id="heading"
                value={heading}
                onChange={(e) => setHeading(e.target.value)}
                className={`w-full text-gray-600 rounded-xl px-4 py-[10px] border ${errors.heading ? "border-red" : "border-gray-300"
                  } placeholder-gray-500 focus:outline-none`}
                placeholder="e.g., Summer Sale"
              />
              {errors.heading && (
                <p className="text-red text-xs mt-1">{errors.heading}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="description"
                className="block mb-2 text-gray-600 text-[14px] font-semibold"
              >
                Description *
              </label>
              <textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className={`w-full text-gray-600 rounded-xl px-4 py-[10px] border ${errors.description ? "border-red" : "border-gray-300"
                  } placeholder-gray-500 focus:outline-none`}
                placeholder="Describe your coupon offer..."
              />
              {errors.description && (
                <p className="text-red text-xs mt-1">{errors.description}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="imageId"
                className="block mb-2 text-gray-600 text-[14px] font-semibold"
              >
                Image *
              </label>
              <FileUpload
                onFileSelect={(files) => setImageId(files)}
                file={imageId}
                multiple={false}
                showPreview={true}
              />
              {errors.imageId && (
                <p className="text-red text-xs mt-1">{errors.imageId}</p>
              )}
            </div>

            <div className="flex items-center gap-2">
              {/* <input
                type="checkbox"
                id="status"
                checked={status}
                onChange={(e) => setStatus(e.target.checked)}
                className="w-4 h-4"
              /> */}
              <Switch id="status" checked={status}
                onChange={(e) => setStatus(e.target.checked)}
              />
              <label htmlFor="status" className="text-gray-600 text-[14px]">
                Active Status
              </label>
            </div>
          </div>

          {/* Discount Value Section */}
          <div className="bg-white rounded-xl py-5 px-5 flex flex-col gap-4 border">
            <h6 className="block mb-2 text-gray-800 text-[14px] font-semibold">
              Discount Value
            </h6>

            <div className="flex flex-col lg:flex-row gap-4 w-full">
              <div className="w-full lg:w-2/3">
                <select
                  id="payment-method"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  disabled={isEditMode}
                  className={`w-full bg-white border border-gray-300 rounded-md px-4 py-[12px] text-gray-700 ${isEditMode ? "bg-gray-100 cursor-not-allowed" : ""
                    }`}
                >
                  <option value="percentage">Percentage</option>
                  <option value="fixed">Fixed Amount</option>
                </select>
              </div>

              {paymentMethod === "percentage" ? (
                <div className="w-full lg:w-1/3">
                  <input
                    type="number"
                    id="percentage"
                    value={percentageValue}
                    placeholder="%"
                    onChange={(e) => setPercentageValue(e.target.value)}
                    disabled={isEditMode}
                    className={`w-full text-gray-600 px-4 py-[10px] border ${errors.amount ? "border-red" : "border-gray-300"
                      } rounded-[4px] placeholder-gray-500 focus:outline-none ${isEditMode ? "bg-gray-100 cursor-not-allowed" : ""
                      }`}
                  />
                  {errors.amount && (
                    <p className="text-red text-xs mt-1">{errors.amount}</p>
                  )}
                </div>
              ) : (
                <div className="w-full lg:w-1/3">
                  <input
                    type="number"
                    id="fixedAmount"
                    value={fixedAmountValue}
                    placeholder="₹ 0.00"
                    onChange={(e) => setFixedAmountValue(e.target.value)}
                    disabled={isEditMode}
                    className={`w-full text-gray-600 px-4 py-[10px] border ${errors.amount ? "border-red" : "border-gray-300"
                      } rounded-[4px] placeholder-gray-500 focus:outline-none ${isEditMode ? "bg-gray-100 cursor-not-allowed" : ""
                      }`}
                  />
                  {errors.amount && (
                    <p className="text-red text-xs mt-1">{errors.amount}</p>
                  )}
                </div>
              )}
            </div>

            <div className="flex flex-col lg:flex-row gap-4 w-full">
              <div className="w-full lg:w-1/2">
                <label className="block mb-2 text-gray-600 text-[14px] font-semibold">
                  Start Date *
                </label>
                <input
                  type="date"
                  id="startDate"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  disabled={isEditMode && isStartDatePast}
                  className={`w-full text-gray-600 rounded-xl px-4 py-[10px] border ${errors.startDate ? "border-red" : "border-gray-300"
                    } placeholder-gray-500 focus:outline-none ${isEditMode && isStartDatePast
                      ? "bg-gray-100 cursor-not-allowed"
                      : ""
                    }`}
                />
                {errors.startDate && (
                  <p className="text-red text-xs mt-1">{errors.startDate}</p>
                )}
                {isEditMode && isStartDatePast && (
                  <p className="text-gray-500 text-xs mt-1">
                    Start date cannot be changed (already passed)
                  </p>
                )}
              </div>
              <div className="w-full lg:w-1/2">
                <label className="block mb-2 text-gray-600 text-[14px] font-semibold">
                  End Date *
                </label>
                <input
                  type="date"
                  id="endDate"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  disabled={isEditMode && isEndDatePast}
                  className={`w-full text-gray-600 px-4 py-[10px] border ${errors.endDate ? "border-red" : "border-gray-300"
                    } rounded-[4px] placeholder-gray-500 focus:outline-none ${isEditMode && isEndDatePast
                      ? "bg-gray-100 cursor-not-allowed"
                      : ""
                    }`}
                />
                {errors.endDate && (
                  <p className="text-red text-xs mt-1">{errors.endDate}</p>
                )}
                {isEditMode && isEndDatePast && (
                  <p className="text-gray-500 text-xs mt-1">
                    End date cannot be changed (already passed)
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-col lg:flex-row gap-4 w-full">
              <div className="w-full lg:w-1/2">
                <label className="block mb-2 text-gray-600 text-[14px] font-semibold">
                  Max Discount Amount (Optional)
                </label>
                <input
                  type="number"
                  id="maxAmount"
                  value={maxAmount}
                  onChange={(e) => setMaxAmount(e.target.value)}
                  disabled={isEditMode}
                  className={`w-full text-gray-600 rounded-xl px-4 py-[10px] border ${errors.maxAmount ? "border-red" : "border-gray-300"
                    } placeholder-gray-500 focus:outline-none ${isEditMode ? "bg-gray-100 cursor-not-allowed" : ""
                    }`}
                  placeholder="₹ 0.00"
                />
                {errors.maxAmount && (
                  <p className="text-red text-xs mt-1">{errors.maxAmount}</p>
                )}
              </div>
              <div className="w-full lg:w-1/2">
                <label className="block mb-2 text-gray-600 text-[14px] font-semibold">
                  Minimum Order Amount *
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-3 text-gray-600">₹</span>
                  <input
                    type="number"
                    id="minOrderAmount"
                    placeholder="0.00"
                    value={minOrderAmount}
                    onChange={(e) => setMinOrderAmount(e.target.value)}
                    disabled={isEditMode}
                    min="0"
                    step="0.01"
                    className={`w-full text-gray-600 rounded-xl pl-8 pr-4 py-[10px] border ${errors.minOrderAmount ? "border-red" : "border-gray-300"
                      } placeholder-gray-500 focus:outline-none ${isEditMode ? "bg-gray-100 cursor-not-allowed" : ""
                      }`}
                  />
                </div>
                {errors.minOrderAmount && (
                  <p className="text-red text-xs mt-1">
                    {errors.minOrderAmount}
                  </p>
                )}
                <h6 className="text-[12px] text-gray-500 mt-1">
                  Customer must spend at least this amount.
                </h6>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar Section */}
        <div className="flex flex-col md:col-span-4 col-span-12 gap-5">
          <div className="bg-white rounded-xl py-5 px-5 flex flex-col gap-2 border">
            <div className="notes flex justify-between">
              <h6 className="block mb-2 text-gray-800 text-[14px] font-semibold">
                {discountCode || "COUPON_CODE"}
                <p className="font-normal text-gray-500">Code</p>
              </h6>
            </div>
            <h6 className="block mb-2 text-gray-600 text-[14px] font-semibold">
              Type
            </h6>
            <p className="text-[14px] mb-0 text-black">
              {paymentMethod === "percentage" ? "Percentage" : "Fixed Amount"}
            </p>
            <h6 className="block mb-2 text-gray-600 text-[14px] font-semibold">
              Details
            </h6>
            <p className="text-[14px] mb-1 text-black">
              {heading || "No heading set"}
              <p className="text-gray-500">
                {description || "No description set"}
              </p>
              <p>Min Order: ₹{minOrderAmount || "0.00"}</p>
              {maxAmount && <p>Max Discount: ₹{maxAmount}</p>}
              <p>Active: {status ? "Yes" : "No"}</p>
            </p>
          </div>

          <div className="w-full flex relative justify-end gap-2 mb-2 mt-2">
            <button
              className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
              onClick={() => navigate("/discount")}
            >
              Discard
            </button>
            <button
              className="px-4 py-2 bg-black text-white rounded-md hover:bg-gray-800"
              onClick={submitForm}
              disabled={submitting}
            >
              {submitting
                ? "Saving..."
                : isEditMode
                  ? "Update Discount"
                  : "Save Discount"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AmountoffOrder;
