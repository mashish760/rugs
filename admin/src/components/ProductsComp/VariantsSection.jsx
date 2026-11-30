import React, { useState, useEffect } from 'react';
import {
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Checkbox,
    ListItemText,
    OutlinedInput,
    Box,
    Chip,
    IconButton,
    Button
} from '@mui/material';
import RemoveCircleIcon from "@mui/icons-material/RemoveCircle";
import AddIcon from '@mui/icons-material/Add';
import Inventory from "../../sharedComponents/Inventory";
import { useSetter } from "../../hooks/setter";
import { attributeListApi } from "../../constant/url";
import { indexOf } from 'lodash';

const VariantsSection = ({ sku, price, quantity, onVariantChange,variantGroups=[],variantGroupsRow=[] }) => {
    const [makeVariant, setMakeVariant] = useState([]);
    
    const [selectGroups, setSelectGroups] = useState(variantGroups);
    // const [selectGroups, setSelectGroups] = useState([
    //     { id: 1, selectedValues: [], selectedValueIds: [], label: 'Select Attribute', attributeId: '', isMulti: true },
    // ]);
    const [attributes, setAttributes] = useState([]);
    const [error, setError] = useState(null);
    const { callSetter } = useSetter();
    const [category, setCategory] = useState()
    useEffect(() => {
        fetchAttribute();
    }, []);



    const fetchAttribute = async () => {
        try {
            const response = await callSetter({
                url: attributeListApi,
                bodyData: { flag: "color" },
            });

            if (response?.data?.attributes) {
                setAttributes(response.data.attributes.map(attribute => ({
                    id: attribute.id,
                    name: attribute.name,
                    values: attribute.attribute_values.map(val => val.name),
                    valueIds: attribute.attribute_values.map(val => val.id)
                })));
            } else {
                setAttributes([]);
            }
        } catch (error) {
            console.error("Error fetching attribute data:", error);
            setError("Error fetching attribute data. Please try again later.");
        }
    };

    useEffect(() => {
        const variantGroups = selectGroups.map(group => ({
            id: group.id,
            name: group.label,
            values: group.selectedValues,
            valueIds: group.selectedValueIds,
            attributeId: group.attributeId,
        }));

        const variants = generateCombinations(variantGroups);
        const hasValidVariants = variants.length > 0 && variants[0]?.values?.length;

        setMakeVariant(hasValidVariants > 0 ? variants : []);
        onVariantChange(
            selectGroups
                .filter(group => group.attributeId)
                .map(group => ({
                    attribute_id: group.attributeId,
                    attribute_values: group.selectedValueIds
                }))
        );
    }, [selectGroups, onVariantChange]);

    function generateCombinations(variantGroups) {
        if (!variantGroups || variantGroups.length === 0) return [];

        let combinations = [[]];
        let combinationInfo = [{}];
        let combinationIds = [[]];

        for (const group of variantGroups) {
            if (!group.values || group.values.length === 0) continue;

            const newCombinations = [];
            const newCombinationInfo = [];
            const newCombinationIds = [];

            for (let i = 0; i < combinations.length; i++) {
                const existingCombination = combinations[i];
                const existingInfo = combinationInfo[i];
                const existingIds = combinationIds[i];

                for (let j = 0; j < group.values.length; j++) {
                    const value = group.values[j];
                    const valueId = group.valueIds[j];

                    newCombinations.push([...existingCombination, value]);
                    newCombinationIds.push([...existingIds, valueId]);

                    newCombinationInfo.push({
                        ...existingInfo,
                        [`group_${group.id}_id`]: group.id,
                        [`group_${group.id}_name`]: group.name,
                        [`group_${group.id}_value`]: value,
                        [`group_${group.id}_value_id`]: valueId
                    });
                }
            }

            combinations = newCombinations;
            combinationInfo = newCombinationInfo;
            combinationIds = newCombinationIds;
        }

        if (combinations.length < 1) return [];

        return combinations.map((values, index) => ({
            values,
            valueIds: combinationIds[index],
            ...combinationInfo[index]
        }));
    }

    const handleSelectChange = (id, newValues) => {

        const group = selectGroups.find(g => g.id === id);
        if (!group || !group.attributeId) return;
        const vallIndex = getOptionsForGroup(group.id).values?.filter((li) => {
            return newValues?.includes(li)
        }).map((el, index) => {
            return index
        });

        let dataValue = getOptionsForGroup(group.id).valueIds?.filter((el, index) => {
            return vallIndex?.includes(index)
        });

        setCategory(dataValue);


        const attribute = attributes.find(attr => attr.id === group.attributeId);
        if (!attribute) return;

        // Get the corresponding IDs for the selected values
        const newValueIds = newValues.map(value => {
            const index = attribute.values.indexOf(value);
            return index !== -1 ? attribute.valueIds[index] : null;
        });

        setSelectGroups(prev => prev.map(group =>
            group.id === id ? {
                ...group,
                selectedValues: newValues,
                selectedValueIds: newValueIds
            } : group
        ));
    };

    const handleAttributeChange = (id, attributeId) => {
        const selectedAttribute = attributes.find(attr => attr.id === attributeId);

        setSelectGroups(prev => prev.map(group =>
            group.id === id ? {
                ...group,
                attributeId,
                selectedValues: [],
                selectedValueIds: [],
                label: selectedAttribute?.name || `Variants Group ${id}`
            } : group
        ));
    };

    const addSelectGroup = () => {
        const newId = selectGroups.length > 0 ? Math.max(...selectGroups.map(g => g.id)) + 1 : 1;
        setSelectGroups(prev => [
            ...prev,
            {
                id: newId,
                selectedValues: [],
                selectedValueIds: [],
                label: 'Select Attribute',
                attributeId: '',
                isMulti: true
            }
        ]);
    };

    const removeSelectGroup = (id) => {
        if (selectGroups.length <= 1) return;
        setSelectGroups(prev => prev.filter(group => group.id !== id));
    };

    const getOptionsForGroup = (groupId) => {
        const group = selectGroups.find(g => g.id === groupId);
        if (!group) return { values: [] };
        if (group.attributeId) {
            const attribute = attributes.find(attr => attr.id === group.attributeId);
            return attribute || { values: [] };
        }
        return { values: [] };
    };

    const getAvailableAttributes = (groupId) => {
        const selectedAttributeIds = selectGroups
            .filter(group => group.id !== groupId)
            .map(group => group.attributeId)
            .filter(Boolean); // Remove undefined/null values

        return attributes.filter(attribute =>
            !selectedAttributeIds.includes(attribute.id)
        );
    };

    return (
        <Box sx={{
            bgcolor: 'background.paper',
            borderRadius: 3,
            py: 3,
            px: 3,
            display: 'flex',
            flexDirection: 'column',
            gap: 2
        }}>
            <h6 style={{ color: 'text.primary', margin: 0 }}>Variants</h6>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {selectGroups.map((group) => (
                    <Box key={group.id} sx={{
                        display: 'flex',
                        gap: 2,
                        alignItems: 'flex-start',
                        width: '100%',
                        flexWrap: 'wrap',
                        position: 'relative'
                    }}>
                        <FormControl sx={{ width: { xs: '100%', sm: '30%' } }}>
                            <InputLabel>Attribute</InputLabel>
                            <Select
                                value={group.attributeId || ''}
                                onChange={(e) => handleAttributeChange(group.id, e.target.value)}
                                input={<OutlinedInput label="Attribute" />}
                                sx={{
                                    '& .MuiOutlinedInput-root': {
                                        borderRadius: '8px',
                                        minHeight: '56px'
                                    }
                                }}
                            >
                                {getAvailableAttributes(group.id).map((attribute) => (
                                    <MenuItem key={attribute.id} value={attribute.id}>
                                        {attribute.name}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        <FormControl sx={{ width: { xs: '100%', sm: group.isMulti ? '45%' : '30%' } }}>
                            <InputLabel>{group.label}</InputLabel>
                            <Select
                                multiple={group.isMulti}
                                value={group.selectedValues}
                                onChange={(e) => {
                                    handleSelectChange(group.id, e.target.value)
                                }

                                }
                                input={<OutlinedInput label={group.label} />}
                                renderValue={(selected) => (
                                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                        {Array.isArray(selected) ? (
                                            selected.map((value) => (
                                                <Chip key={value} label={value} size="small" />
                                            ))
                                        ) : (
                                            <Chip key={selected} label={selected} size="small" />
                                        )}
                                    </Box>
                                )}
                                sx={{
                                    '& .MuiOutlinedInput-root': {
                                        borderRadius: '8px',
                                        minHeight: '56px'
                                    }
                                }}
                                disabled={!group.attributeId}
                            >

                                {getOptionsForGroup(group.id)?.values?.map((option, index) => (
                                    <MenuItem key={`group${group.id}-${option}`} value={option}>
                                        {group.isMulti && (
                                            <Checkbox checked={group.selectedValues.includes(option)} />
                                        )}
                                        <ListItemText primary={option} />
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        {group.id !== 1 && (
                            <IconButton
                                onClick={() => removeSelectGroup(group.id)}
                                aria-label={`Remove variant group ${group.id}`}
                                sx={{
                                    mt: 1.5,
                                    color: 'error.main',
                                    '&:hover': {
                                        color: 'error.dark'
                                    }
                                }}
                            >
                                <RemoveCircleIcon fontSize="medium" />
                            </IconButton>
                        )}
                    </Box>
                ))}

                <Box sx={{ display: 'flex', justifyContent: 'flex-start' }}>
                    <Button
                        startIcon={<AddIcon />}
                        onClick={addSelectGroup}
                        color="primary"
                        variant="text"
                        sx={{ mt: 1 }}
                    >
                        Add Variant Group
                    </Button>
                </Box>
            </Box>

            {error && (
                <Box sx={{ color: 'error.main', mt: 1 }}>
                    {error}
                </Box>
            )}

            {makeVariant && makeVariant.length > 0 ? (
                <Inventory
                    makeVariant={makeVariant}
                    sku={sku}
                    price={price}
                    quantity={quantity}
                    variantGroupsRowData={variantGroupsRow}
                />
            ) : (
                <div></div>
            )}
        </Box>
    );
};

export default VariantsSection;