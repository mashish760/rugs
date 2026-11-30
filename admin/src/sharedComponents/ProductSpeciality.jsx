import { useState, useEffect } from 'react';
import { useSetter } from "../hooks/setter";
import { productsFromCategoryApi, productListApi } from "../constant/url";

const ProductSpeciality = ({ catId, selectedProducts, onProductChange, type = null }) => {
    const { callSetter } = useSetter();
    const [productList, setProductList] = useState([]);
    const [localSelectedProducts, setLocalSelectedProducts] = useState([]);
    const [showPopup, setShowPopup] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    useEffect(() => {
        if (selectedProducts && selectedProducts.length > 0) {
            setLocalSelectedProducts(selectedProducts);
        }
    }, [selectedProducts]);
    const productListFun = async () => {
        try {

            // if (catId != 0) {
            let catIdData = catId;
            let productData
            if (type == "homepage") {
                productData = await callSetter({
                    url: `${productListApi}`,
                    bodyData: {
                        page: 1,
                        limit: 100000,
                    },
                });
                if (productData?.status) {
                    const categoryList = productData?.data?.products?.map((product) => ({
                        id: product?.id,
                        name: product?.title,
                        price: product?.base_price,
                        image: product?.thumbnail_url,
                    }));
                    setProductList(categoryList || []);
                }
            }
            else {
                productData = await callSetter({
                    url: `${productsFromCategoryApi}/${catIdData}`,
                });
                console.log(productData, "&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&")
                if (productData?.status) {
                    const categoryList = Array.isArray(productData?.data)
                        ? productData?.data?.map((product) => ({
                            id: product?.id,
                            name: product?.title,
                            price: product?.price,
                            image: product?.thumbnail_image,
                        })): [];
                    setProductList(categoryList || []);
                }
            }
            // }
            // else {
            //     setProductList([]);
            // }

        } catch (error) {
            console.error("Error fetching categories:", error);
            setProductList([]);
        }
    };

    useEffect(() => {
        productListFun();
    }, [catId]);

    // Sync local state with parent
    useEffect(() => {
        onProductChange(localSelectedProducts);
    }, [localSelectedProducts]);

    return (
        <div className="relative">
            <div className="mb-4">
                <label htmlFor="productInput" className="block mb-2 text-grey600 text-[14px] font-semibold">
                    Select Products
                </label>
                <input
                    id="productInput"
                    type="text"
                    readOnly
                    onClick={() => setShowPopup(true)}
                    placeholder="Click to select products"
                    className="w-full text-grey600 px-4 py-[10px] border-grey300 border-[1px] rounded-[4px] placeholder-gray-500 focus:outline-none cursor-pointer"
                />
            </div>

            {localSelectedProducts.length > 0 && (
                <div className="mb-4 border border-gray-200 rounded-lg p-3">
                    <h6 className="text-sm font-medium mb-2">Selected Products</h6>
                    <div className="flex flex-wrap gap-2">
                        {localSelectedProducts.map(product => (
                            <span key={product.id} className="bg-gray-100 px-3 py-1 rounded-full text-xs flex items-center">
                                {product.name}
                                <button
                                    onClick={() => setLocalSelectedProducts(localSelectedProducts.filter(p => p.id !== product.id))}
                                    className="ml-1 text-gray-500 hover:text-gray-700"
                                >
                                    ×
                                </button>
                            </span>
                        ))}
                    </div>
                </div>
            )}

            {showPopup && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
                    <div className="bg-white rounded-lg shadow-xl w-full lg:w-1/2 max-h-[80vh] flex flex-col">
                        <div className="p-4 border-b border-gray-200 flex justify-between items-center">
                            <h3 className="text-lg font-medium">Select Products</h3>
                            <button
                                onClick={() => setShowPopup(false)}
                                className="text-gray-500 hover:text-gray-700"
                            >
                                ×
                            </button>
                        </div>

                        <div className="p-4 border-b border-gray-200">
                            <input
                                type="text"
                                placeholder="Search products..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none"
                            />
                        </div>

                        <div className="flex-1 overflow-y-auto">
                            {productList
                                .filter(product =>
                                    product.name.toLowerCase().includes(searchQuery.toLowerCase())
                                )
                                .map(product => (
                                    <label
                                        key={product.id}
                                        className="flex items-center p-4 hover:bg-gray-50 cursor-pointer"
                                    >
                                        <input
                                            type="checkbox"
                                            checked={localSelectedProducts.some(p => p.id === product.id)}
                                            onChange={() => {
                                                if (localSelectedProducts.some(p => p.id === product.id)) {
                                                    setLocalSelectedProducts(localSelectedProducts.filter(p => p.id !== product.id));
                                                } else {
                                                    setLocalSelectedProducts([...localSelectedProducts, product]);
                                                }
                                            }}
                                            className="w-4 h-4 border-gray-300 rounded text-primary focus:ring-primary"
                                        />
                                        <div className="ml-3">
                                            <div>{product.name}</div>
                                            <div className="text-sm text-gray-500">{product.price}</div>
                                            <img className='w-5 mt-1' src={product.image} alt={product.name} />
                                        </div>
                                    </label>
                                ))}
                        </div>

                        <div className="p-4 border-t border-gray-200 flex justify-end">
                            <button
                                onClick={() => setShowPopup(false)}
                                className="black-button"
                            >
                                Done
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProductSpeciality;
