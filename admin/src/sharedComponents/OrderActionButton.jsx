 
import React, { useState } from "react";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import { useNavigate } from "react-router-dom";
import { useSetterRow } from "../hooks/setterRow";
import { inventoryUpdateAPI } from "../constant/url";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import {
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Popover, Modal, Box
} from '@mui/material';
import { toast } from "react-toastify";

const OrderActionButton = ({ fetchInventoryProductVariantList,params,type=null }) => {
  const { callSetterRow } = useSetterRow();
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState(null);
  const [openModal, setOpenModal] = useState(false);
  const handleClick = (event) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleModalOpen = () => {
    setOpenModal(true);
    handleClose();
  };

  const handleModalClose = () => setOpenModal(false);

  const open = Boolean(anchorEl);
  const id = open ? "avatar-menu-popover" : undefined;

  return (
    <div>
      {/* Dropdown Button */}
      <button
        className="other-buttons flex flex-row items-center gap-2 pl-3 pr-2 py-[6px]"
        onClick={handleClick}
      >
        <MoreVertIcon className="text-blackPri" sx={{ fontSize: "20px" }} />
      </button>

      {/* Popover */}
      <Popover
        id={id}
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        transformOrigin={{ vertical: "top", horizontal: "center" }}
        sx={{
          "& .MuiPaper-root": {
            backgroundColor: "#fff !important",
            borderRadius: "12px",
          },
        }}
      >
        {!params?.row?.hasVariants? (
          <button
            className="flex flex-row items-start text-[#0f1419] text-[14px] justify-center gap-2 py-[5px]"
            onClick={handleModalOpen}
          >
            <EditOutlinedIcon sx={{ fontSize: "20px" }} /> Update Quantity
          </button>
        ) : (
          <button
            className="flex flex-row items-start text-[#0f1419] justify-center gap-2 py-[5px]"
            onClick={() => {
              handleClose();
              navigate(`/inventory/${params?.row?.productId}`);
            }}
          >
            <VisibilityOutlinedIcon sx={{ fontSize: "20px" }} /> View Varients
          </button>
        )}
      </Popover>

      {/* Modal with Formik */}
      <Modal open={openModal} onClose={handleModalClose}>
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: 400,
            bgcolor: 'background.paper',
            borderRadius: 2,
            boxShadow: 24,
            p: 4,
          }}
        >
          <Formik
            initialValues={{
              quantity: '',
              remarks: '',
              type: 'Addition'
            }}
            validationSchema={Yup.object({
              quantity: Yup.number().required('Quantity is required').min(1, 'Must be at least 1'),
              remark: Yup.string(),
              type: Yup.string().required('Type is required')
            })}
            onSubmit={async (values, { setSubmitting, resetForm }) => {
              const submissionData = {
                ...values,
                variantId: params?.row?.varientId,
                productId: params?.row?.productId,
                productId: params?.row?.productId,
                remarks:params?.row?.remarks?params?.row?.remarks:undefined
              };
              const url = inventoryUpdateAPI;
              const response = await callSetterRow({
                url,
                bodyData: submissionData,
              });
              if (response.status) {
                
                toast.success(response.msg);
                fetchInventoryProductVariantList();
                setSubmitting(false);
                resetForm();
                handleModalClose();
              }
              console.log('Submission data:', submissionData);

            }}
          >
            {({ values, handleChange, errors, touched, isSubmitting }) => (
              <Form className="flex flex-col gap-4">
                <FormControl fullWidth error={touched.type && Boolean(errors.type)}>
                  <InputLabel id="type-label">Type</InputLabel>
                  <Select
                    labelId="type-label"
                    id="type"
                    name="type"
                    value={values.type}
                    onChange={handleChange}
                    label="Type"
                  >
                    <MenuItem value="Addition" selected>Addition</MenuItem>
                    <MenuItem value="Reduction">Reduction</MenuItem>
                  </Select>
                  {touched.type && errors.type && (
                    <div className="text-red-500 text-sm mt-1">{errors.type}</div>
                  )}
                </FormControl>
                <TextField
                  name="quantity"
                  label="Quantity"
                  type="number"
                  value={values.quantity}
                  onChange={handleChange}
                  error={touched.quantity && Boolean(errors.quantity)}
                  helperText={touched.quantity && errors.quantity}
                  fullWidth
                />

                <TextField
                  name="remarks"
                  label="Remark"
                  value={values.remarks}
                  onChange={handleChange}
                  error={touched.remark && Boolean(errors.remarks)}
                  helperText={touched.remarks && errors.remarks}
                  fullWidth
                />
                <button
                  type="submit"
                  className="flex flex-row items-start text-[#0f1419] text-[14px] justify-center gap-2 py-[5px] black-button"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Submitting...' : 'Submit'}
                </button>
              </Form>
            )}
          </Formik>
        </Box>
      </Modal>
    </div>
  );
};

export default OrderActionButton;