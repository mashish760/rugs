import { useState } from 'react';

const ProductCategory = ({catId}) => {
    const productList = [
        { id: 1, name: 're-charge - Power Bank 5K Magsafe - Grey', price: '₹503349.27' },
        { id: 2, name: 're-charge - Car Holder - MagSafe - Black', price: '₹478118.73' },
        { id: 3, name: 'Kastrup Weekender Bag - Tan', price: '₹18.91' },
        { id: 4, name: 'Kastrup Weekender Bag - Black', price: '₹18.91' },
        { id: 5, name: 'Amsterdam - 15" Tote - Night Black', price: '₹1007960.07' }
    ];

    // State management
    const [showPopup, setShowPopup] = useState(false);
    const [selectedProducts, setSelectedProducts] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');

    return (
        <div className="relative">
            {/* Product Input Box */}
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

            {/* Selected Products Display */}
            {selectedProducts.length > 0 && (
                <div className="mb-4 border border-gray-200 rounded-lg p-3">
                    <h6 className="text-sm font-medium mb-2">Selected Products</h6>
                    <div className="flex flex-wrap gap-2">
                        {selectedProducts.map(product => (
                            <span key={product.id} className="bg-gray-100 px-3 py-1 rounded-full text-xs flex items-center">
                                {product.name}
                                <button
                                    onClick={() => setSelectedProducts(selectedProducts.filter(p => p.id !== product.id))}
                                    className="ml-1 text-gray-500 hover:text-gray-700"
                                >
                                    ×
                                </button>
                            </span>
                        ))}
                    </div>
                </div>
            )}

            {/* Product Selection Popup */}
            {showPopup && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
                    <div className="bg-white rounded-lg shadow-xl w-full lg:w-1/2 max-h-[80vh] flex flex-col">
                        {/* Popup Header */}
                        <div className="p-4 border-b border-gray-200 flex justify-between items-center">
                            <h3 className="text-lg font-medium">Select Products</h3>
                            <button
                                onClick={() => setShowPopup(false)}
                                className="text-gray-500 hover:text-gray-700"
                            >
                                ×
                            </button>
                        </div>

                        {/* Search Bar */}
                        <div className="p-4 border-b border-gray-200">
                            <input
                                type="text"
                                placeholder="Search products..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none"
                            />
                        </div>

                        {/* Product List */}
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
                                            checked={selectedProducts.some(p => p.id === product.id)}
                                            onChange={() => {
                                                if (selectedProducts.some(p => p.id === product.id)) {
                                                    setSelectedProducts(selectedProducts.filter(p => p.id !== product.id));
                                                } else {
                                                    setSelectedProducts([...selectedProducts, product]);
                                                }
                                            }}
                                            className="w-4 h-4 border-gray-300 rounded text-primary focus:ring-primary"
                                        />
                                        <div className="ml-3">
                                            <div>{product.name}</div>
                                            <div className="text-sm text-gray-500">{product.price}</div>
                                        </div>
                                    </label>
                                ))}
                        </div>

                        {/* Popup Footer */}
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

export default ProductCategory;