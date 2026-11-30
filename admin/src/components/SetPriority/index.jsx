import React, { useState, useEffect, useCallback } from 'react';
import { GripVertical, X, RotateCcw } from 'lucide-react';
import CategorySection from "../../pages/CategorySection";
import { productListApi, setProductPriorityAPI } from "../../constant/url";
import { useSetter } from "../../hooks/setter";
import { useSetterRow } from "../../hooks/setterRow";
import MotionComp from "../../sharedComponents/MotionComp";

const CategoryBasedPrioritySystem = () => {
    const { callSetter } = useSetter();
    const { callSetterRow } = useSetterRow();
    const [selectedCategory, setSelectedCategory] = useState();
    const [productList, setProductList] = useState([]);
    const [categories, setCategories] = useState([]);
    const [categoryPriorities, setCategoryPriorities] = useState({});

    const setProductPriority = async (data) => {
        try {
            let { product_id, priority } = data;
            const response = await callSetterRow({
                url: setProductPriorityAPI,
                bodyData: { product_id, priority },
            });
            if (response?.status) {
                console.log(response, "Priority updated successfully");
            }
        } catch (error) {
            console.log(error, "Error updating priority");
        }
    };

    const fetchProductList = useCallback(async (params = {}) => {
        try {
            const { page = 1, limit = 1000, search = "", status = "All", flag = "all", category_id = undefined } = params;

            const response = await callSetter({
                url: productListApi,
                bodyData: {
                    page,
                    limit,
                    search,
                    flag: flag === "all" ? "" : flag,
                    status: status === "All" ? "" : status,
                    category_id
                },
            });
            
            if (response?.data?.products) {
                const formattedProducts = response.data.products.map(product => ({
                    id: product?.id,
                    image: product?.thumbnail_url,
                    name: product?.title,
                    SKU: product?.sku,
                    price: product?.base_price,
                    priority: product?.priority || 0
                }));
                setProductList(formattedProducts);

                if (category_id) {
                    const prioritizedProducts = formattedProducts
                        .filter(p => p.priority > 0)
                        .sort((a, b) => a.priority - b.priority);
                    
                    setCategoryPriorities(prev => ({
                        ...prev,
                        [category_id]: prioritizedProducts
                    }));
                }
            } else {
                setProductList([]);
            }
        } catch (err) {
            console.error("Error fetching product data:", err);
        }
    }, []);

    useEffect(() => {
        if (selectedCategory) {
            fetchProductList({ category_id: selectedCategory });
        }
    }, [selectedCategory]);

    const handleVariantsChange = (data) => {
        const defaultCategoryId = data?.[0]?.id || 0;
        setCategories([defaultCategoryId]);
        setSelectedCategory(defaultCategoryId);
    };

    const [draggedItem, setDraggedItem] = useState(null);
    const [draggedOverIndex, setDraggedOverIndex] = useState(null);
    const [isDraggingFromList, setIsDraggingFromList] = useState(false);
    const [draggedOverZone, setDraggedOverZone] = useState(null);

    const handleDragStart = (e, product, fromList = false) => {
        setDraggedItem(product);
        setIsDraggingFromList(fromList);
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', product.id);

        setTimeout(() => {
            if (e.target) e.target.style.opacity = '0.4';
        }, 0);
    };

    const handleDragEnd = (e) => {
        if (e.target) e.target.style.opacity = '1';
        setDraggedItem(null);
        setDraggedOverIndex(null);
        setIsDraggingFromList(false);
        setDraggedOverZone(null);
    };

    const handleDragOver = (e, index = null, zone = null) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        setDraggedOverIndex(index);
        setDraggedOverZone(zone);
    };

    const handleDragLeave = () => {
        setDraggedOverIndex(null);
        setDraggedOverZone(null);
    };

    const handleDropOnPriority = (e, targetIndex = null) => {
        e.preventDefault();

        if (!draggedItem) return;

        const currentPriorities = categoryPriorities[selectedCategory] || [];

        if (isDraggingFromList) {
            // Adding from product list
            if (!currentPriorities.some(p => p.id === draggedItem.id)) {
                const newPriorities = [...currentPriorities];
                const insertPosition = targetIndex !== null ? targetIndex : newPriorities.length;

                newPriorities.splice(insertPosition, 0, {
                    ...draggedItem,
                    priority: insertPosition + 1
                });

                setCategoryPriorities(prev => ({
                    ...prev,
                    [selectedCategory]: newPriorities
                }));
            }
        } else {
            // Reordering within priority list
            const currentIndex = currentPriorities.findIndex(p => p.id === draggedItem.id);
            if (currentIndex === -1) return;

            const newPriorities = [...currentPriorities];
            newPriorities.splice(currentIndex, 1);

            let insertIndex = targetIndex !== null ? targetIndex : newPriorities.length;
            if (currentIndex < insertIndex) insertIndex--;

            newPriorities.splice(insertIndex, 0, {
                ...draggedItem,
                priority: insertIndex + 1
            });

            setCategoryPriorities(prev => ({
                ...prev,
                [selectedCategory]: newPriorities
            }));
        }

        setDraggedOverIndex(null);
        setDraggedOverZone(null);
    };

    const removeFromPriority = (productId) => {
        setCategoryPriorities(prev => ({
            ...prev,
            [selectedCategory]: (prev[selectedCategory] || []).filter(p => p.id !== productId)
        }));
        
        // Update priority to 0 when removed
        setProductPriority({ product_id: productId, priority: 0 });
    };

    const clearCategoryPriorities = () => {
        // Update all priorities to 0 before clearing
        (categoryPriorities[selectedCategory] || []).forEach(product => {
            setProductPriority({ product_id: product.id, priority: 0 });
        });
        
        setCategoryPriorities(prev => ({
            ...prev,
            [selectedCategory]: []
        }));
    };

    const getAvailableProducts = () => {
        const currentPriorities = categoryPriorities[selectedCategory] || [];
        return (productList || []).filter(product =>
            !currentPriorities.some(p => p.id === product.id)
        );
    };

    const getCategoryColor = (categoryId) => {
        const colors = {
            blue: 'bg-blue-500',
            purple: 'bg-purple-500',
            green: 'bg-green-500',
            red: 'bg-red-500',
            yellow: 'bg-yellow-500'
        };
        return colors['blue'] || 'bg-gray-500';
    };

    const getPriorityLabel = (index) => {
        const labels = ['🥇 Highest', '🥈 High', '🥉 Medium', '📍 Low', '📝 Lowest'];
        return labels[index] || `#${index + 1}`;
    };

    // Update priorities in backend when they change
    useEffect(() => {
        
        const currentPriorities = categoryPriorities[selectedCategory] || [];
       
        currentPriorities.forEach((product, index) => {
            const newPriority = index + 1;
             console.log(newPriority,"^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^")
            // if (product.priority !== newPriority) {
                setProductPriority({ product_id: product.id, priority: newPriority });
            // }
        });
    }, [categoryPriorities[selectedCategory]]);

    const currentPriorities = categoryPriorities[selectedCategory] || [];
    const availableProducts = getAvailableProducts();
    const selectedCategoryData = categories.find(c => c.id === selectedCategory);

    return (
        <div className="p-6 bg-gradient-to-br from-slate-50 to-blue-50 min-h-screen">
            <div className="max-w-7xl mx-auto">
                <div className="w-full flex md:flex-row flex-col justify-between md:items-center mb-6 mt-2 gap-2">
                    <MotionComp direction={"left"}>
                        <div className="flex flex-row justify-end align-middle items-center gap-2">
                            <h1 className="text-textPri font-bold text-[18px]">Set Priority</h1>
                        </div>
                    </MotionComp>
                </div>

                <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-xl border border-white/50 p-6 mb-8">
                    <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">📂 Select Category</h2>
                    <CategorySection onVariantsChange={handleVariantsChange} />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Available Products */}
                    <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-xl border border-white/50 p-6">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                                📦 Available Products
                                <span className="text-sm font-normal bg-blue-100 text-blue-800 px-3 py-1 rounded-full">
                                    {availableProducts?.length}
                                </span>
                            </h2>
                        </div>

                        <div className="space-y-3 max-h-[500px] overflow-y-auto custom-scrollbar">
                            {availableProducts?.map(product => (
                                <div
                                    key={product.id}
                                    draggable
                                    onDragStart={(e) => handleDragStart(e, product, true)}
                                    onDragEnd={handleDragEnd}
                                    className="bg-white rounded-xl p-4 shadow-md border border-gray-100 cursor-move hover:shadow-lg hover:scale-105 transition-all duration-200 group"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="flex items-center justify-center w-10 h-10 bg-gray-100 rounded-lg group-hover:bg-blue-100 transition-colors">
                                            <GripVertical size={16} className="text-gray-400 group-hover:text-blue-500" />
                                        </div>

                                        <span className="text-3xl"><img src={product?.image} alt="product" className="w-[40px] h-[40px] object-contain" /></span>

                                        <div className="flex-1">
                                            <h3 className="font-semibold text-gray-800 text-lg">{product?.name}</h3>
                                            <p className="text-gray-600">
                                                <span className="font-medium">{product?.price}</span>
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ))}

                            {availableProducts?.length === 0 && (
                                <div className="text-center py-12">
                                    <span className="text-6xl">🎉</span>
                                    <p className="text-gray-500 mt-4 text-xl">All Done!</p>
                                    <p className="text-gray-400">All products in this category have been prioritized</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Priority List */}
                    <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-xl border border-white/50 p-6">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                                ⭐ Priority List
                                <span className={`text-sm font-normal text-white px-3 py-1 rounded-full ${getCategoryColor(selectedCategory)}`}>
                                    {currentPriorities.length}
                                </span>
                            </h2>

                            {currentPriorities.length > 0 && (
                                <button
                                    onClick={clearCategoryPriorities}
                                    className="flex items-center gap-2 bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-xl transition-all duration-200 hover:scale-105"
                                >
                                    <RotateCcw size={16} />
                                    Clear
                                </button>
                            )}
                        </div>

                        <div
                            className={`min-h-[500px] rounded-xl border-2 border-dashed p-4 transition-all duration-300 ${draggedOverZone === 'priority' && isDraggingFromList
                                ? 'border-red-400 bg-red-50/50 scale-105'
                                : 'border-gray-300 bg-gray-50/30'
                                }`}
                            onDragOver={(e) => handleDragOver(e, null, 'priority')}
                            onDragLeave={handleDragLeave}
                            onDrop={(e) => handleDropOnPriority(e)}
                        >
                            {currentPriorities.length === 0 ? (
                                <div className="flex items-center justify-center h-full text-center">
                                    <div>
                                        <span className="text-8xl mb-4 block">📂</span>
                                        <p className="text-gray-500 text-xl mb-2">
                                            Drop products here to set priority
                                        </p>
                                        <p className="text-gray-400">Drag from the left to set priority</p>
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {currentPriorities.map((product, index) => (
                                        <div key={product.id}>
                                            <div
                                                className={`h-3 rounded-lg transition-all duration-200 ${draggedOverIndex === index
                                                    ? 'bg-gradient-to-r from-red-400 to-pink-400 scale-y-150 shadow-lg'
                                                    : 'bg-transparent'
                                                    }`}
                                                onDragOver={(e) => handleDragOver(e, index)}
                                                onDrop={(e) => handleDropOnPriority(e, index)}
                                            />

                                            <div
                                                draggable
                                                onDragStart={(e) => handleDragStart(e, product, false)}
                                                onDragEnd={handleDragEnd}
                                                className="bg-gradient-to-r from-white to-blue-50 rounded-xl p-4 shadow-md border border-blue-100 cursor-move hover:shadow-xl hover:scale-105 transition-all duration-200 group"
                                            >
                                                <div className="flex items-center gap-4">
                                                    <div className="flex flex-col items-center gap-2">
                                                        <div className={`${getCategoryColor(selectedCategory)} text-white w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm`}>
                                                            {index + 1}
                                                        </div>
                                                        <GripVertical size={16} className="text-gray-400 group-hover:text-blue-500" />
                                                    </div>

                                                    <span className="text-3xl"><img src={product?.image} alt="product" className="w-[40px] h-[40px] object-contain" /></span>

                                                    <div className="flex-1">
                                                        <div className="flex items-center gap-2 mb-1">
                                                            <span className="text-sm font-bold text-blue-600">
                                                                {getPriorityLabel(index)}
                                                            </span>
                                                        </div>
                                                        <h3 className="font-semibold text-gray-800 text-lg">{product?.name}</h3>
                                                        <p className="text-gray-600">
                                                            <span className="font-medium">{product.price}</span>
                                                        </p>
                                                    </div>

                                                    <button
                                                        onClick={() => removeFromPriority(product.id)}
                                                        className="bg-red-500 hover:bg-red-600 text-white p-2 rounded-lg transition-all duration-200 hover:scale-110"
                                                    >
                                                        <X size={16} />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                    <div
                                        className={`h-4 rounded-lg transition-all duration-200 ${draggedOverIndex === currentPriorities.length
                                            ? 'bg-gradient-to-r from-red-400 to-pink-400 scale-y-150 shadow-lg'
                                            : 'bg-transparent'
                                            }`}
                                        onDragOver={(e) => handleDragOver(e, currentPriorities.length)}
                                        onDrop={(e) => handleDropOnPriority(e, currentPriorities.length)}
                                    />
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <style jsx>{`
                .custom-scrollbar::-webkit-scrollbar {
                    width: 8px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: #f1f1f1;
                    border-radius: 4px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: #c1c1c1;
                    border-radius: 4px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: #a1a1a1;
                }
            `}</style>
        </div>
    );
};

export default CategoryBasedPrioritySystem;