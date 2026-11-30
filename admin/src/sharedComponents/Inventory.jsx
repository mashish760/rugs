import React, { useEffect, useState } from 'react';
import FileUploadInventory from "../sharedComponents/FileUploadInventory";
import { useFormikContext, Field, FieldArray } from 'formik';
import {
    Box,
    TextField,
    MenuItem,
    Select,
    FormControl,
    InputLabel,
} from '@mui/material';

const Inventory = ({ makeVariant = [], sku, price, quantity, variantGroupsRowData = [] }) => {
    const { values, setFieldValue } = useFormikContext();
    const [variantImages, setVariantImages] = useState([]);

    const handleMainImageChange = (index, file) => {
        const updated = [...variantImages];
        updated[index] = { ...updated[index], mainImage: file };
        setVariantImages(updated);
        setFieldValue(`variants.${index}.main_image_id`, file?.id);
    };

    const handleAdditionalImagesChange = (index, files) => {
        const ids = files.map(item => item.id);
        const updated = [...variantImages];
        updated[index] = { ...updated[index], additionalImages: files };
        setVariantImages(updated);
        setFieldValue(`variants.${index}.varient_images`, ids);
    };
    useEffect(() => {
        if (values.variants?.length > 0) {
            if (variantGroupsRowData.length > 0) {
                const initialImages = values.variants.map((variant) => {
                    const matchedVariantData = variantGroupsRowData.find(v => v.name === variant.name);

                    return {
                        mainImage: matchedVariantData?.main_image?.file,
                        additionalImages: matchedVariantData?.images ? matchedVariantData.images.map(img => (img.file)) : []
                    };
                });

                setVariantImages(initialImages);
            }
            else {
                const initialImages = values.variants.map(() => ({
                    mainImage: null,
                    additionalImages: []
                }));
                setVariantImages(initialImages);
            }

        }
    }, [values.variants?.length]);
    useEffect(() => {
        if (makeVariant.length > 0) {
            const currentVariants = values.variants || [];

            const newVariants = makeVariant.map((group) => {
                let combinationKey = '';
                if (Array.isArray(group?.values)) {
                    combinationKey = group.values.join('_');
                } else if (typeof group?.values === 'string') {
                    combinationKey = group.values;
                }
                const matchedVariantData = variantGroupsRowData.find(v => v.name === combinationKey);

                const existingVariant = currentVariants.find(v => v.name === combinationKey);
                if (matchedVariantData) {
                    return {
                        ...existingVariant,
                        sku: matchedVariantData.sku || sku,
                        name: combinationKey,
                        price: matchedVariantData.price || price,
                        stack_quantity: matchedVariantData.stock_quantity || quantity || 1,
                        stock_status: matchedVariantData?.stock_status || 'yes',
                        main_image_id: matchedVariantData?.main_image?.id || null,
                        varient_images: matchedVariantData?.images?.map(image => image?.id) || [],
                        valueIds: group?.valueIds || [],
                        id: matchedVariantData?.id || ''

                    };
                }

                return existingVariant || {
                    sku: sku,
                    name: combinationKey,
                    price: price,
                    stack_quantity: quantity || 1,
                    stock_status: 'yes',
                    main_image_id: null,
                    varient_images: [],
                    valueIds: group?.valueIds || []
                };
            });

            if (JSON.stringify(newVariants) !== JSON.stringify(currentVariants)) {
                setFieldValue('variants', newVariants);
            }
        }
    }, [makeVariant, variantGroupsRowData]);
    return (
        <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
            <FieldArray name="variants">
                {() => (
                    <>
                        {values.variants?.map((variant, index) => (
                            <Box key={`variant-${index}`} className="w-full flex md:flex-row flex-col gap-2 mb-4">
                                {/* Variant Name (read-only) */}
                                
                                <Field
                                    as={TextField}
                                    label="Variant"
                                    value={variant.name}
                                    fullWidth
                                    readOnly={true}
                                    InputProps={{ readOnly: true }}
                                />

                                {/* SKU */}
                                <Field
                                    as={TextField}
                                    name={`variants.${index}.sku`}
                                    label="SKU"
                                    fullWidth
                                />

                                {/* Price */}
                                <Field
                                    as={TextField}
                                    name={`variants.${index}.price`}
                                    label="Price"
                                    type="number"
                                    fullWidth
                                    inputProps={{ min: 0 }}
                                />

                                {/* Quantity */}
                                {/* <Field
                                    as={TextField}
                                    name={`variants.${index}.stack_quantity`}
                                    label="Quantity"
                                    type="text"
                                    readOnly={variantGroupsRowData.length>0?true:false}
                                    fullWidth
                                    inputProps={{ min: 0 }}
                                /> */}

                                <Field
                                    as={TextField}
                                    name={`variants.${index}.stack_quantity`}
                                    label="Quantity"
                                    type="number"
                                    fullWidth
                                    inputProps={{
                                        min: 0,
                                        readOnly: Boolean(variant?.id) // Read-only if id exists
                                    }}
                                    InputProps={{
                                        style: variant?.id
                                            ? {
                                                backgroundColor: '#f5f5f5',
                                                color: '#333',
                                                cursor: 'default',
                                                pointerEvents: 'none',
                                                border: 'none'
                                            }
                                            : {},
                                        disableUnderline: Boolean(variant?.id)
                                    }}
                                    variant="outlined"
                                    sx={{
                                        '& .MuiInputBase-input.Mui-disabled': {
                                            WebkitTextFillColor: '#000',
                                        }
                                    }}
                                />

                                {/* Status */}
                                <FormControl fullWidth>
                                    <InputLabel>Status</InputLabel>
                                    <Field
                                        as={Select}
                                        name={`variants.${index}.stock_status`}
                                        label="Status"
                                    >
                                        <MenuItem value="yes">Available</MenuItem>
                                        <MenuItem value="no">Unavailable</MenuItem>
                                    </Field>
                                </FormControl>

                                {/* Main Image Upload */}
                                <FileUploadInventory
                                    onFileSelect={(file) => handleMainImageChange(index, file)}
                                    file={variantImages[index]?.mainImage}
                                    multiple={false}
                                    showPreview={true}
                                    label="Main Image"
                                />

                                {/* Additional Images Upload */}
                                <FileUploadInventory
                                    onFileSelect={(files) => handleAdditionalImagesChange(index, files)}
                                    file={variantImages[index]?.additionalImages}
                                    multiple={true}
                                    showPreview={true}
                                    label="Additional Images"
                                />
                            </Box>
                        ))}
                    </>
                )}
            </FieldArray>
        </div>
    );
};

export default Inventory;