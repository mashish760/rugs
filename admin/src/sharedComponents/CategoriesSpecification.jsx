import { useState } from "react";

const CategoriesSpecification = () => {
    const [showPopup, setShowPopup] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedCategories, setSelectedCategories] = useState([]);

    const allCategories = [
        "Bags and Sleeves",
        "Recharge",
        "Screen Protection",
        "IPad Cases",
        "Power Banks",
    ];

    return (
        <div className="w-full flex flex-col">
            {/* Trigger Button */}
            <div className="w-full">
                <button
                    onClick={() => setShowPopup(true)}
                    className="w-full text-left bg-white border border-gray-300 rounded-sm px-4 py-[12px] text-gray-700 mb-3 hover:bg-gray-50"
                >
                    {selectedCategories.length > 0
                        ? `${selectedCategories.length} categories selected`
                        : "Select categories"}
                </button>
            </div>

            {/* Display Selected Categories */}
            {selectedCategories.length > 0 && (
                <div className="border border-gray-200 rounded-sm p-2">
                    <div className="flex flex-wrap gap-2">
                        {selectedCategories.map((category) => (
                            <span
                                key={category}
                                className="bg-gray-100 px-3 py-1 rounded-full text-xs flex items-center"
                            >
                                {category}
                                <button
                                    onClick={() =>
                                        setSelectedCategories(
                                            selectedCategories.filter((c) => c !== category)
                                        )
                                    }
                                    className="ml-1 text-gray-500 hover:text-gray-700"
                                >
                                    ×
                                </button>
                            </span>
                        ))}
                    </div>
                </div>
            )}

            {/* Category Popup Modal */}
            {showPopup && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
                    <div className="bg-white rounded-lg shadow-xl w-full md:w-1/2 max-h-[80vh] flex flex-col">
                        {/* Modal Header */}
                        <div className="p-4 border-b border-gray-200 flex justify-between items-center">
                            <h6 className="text-lg font-medium">Select Categories</h6>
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
                                placeholder="Search categories..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary"
                            />
                        </div>

                        {/* Category List */}
                        <div className="flex-1 overflow-y-auto divide-y divide-gray-200">
                            {allCategories
                                .filter((category) =>
                                    category.toLowerCase().includes(searchQuery.toLowerCase())
                                )
                                .map((category) => (
                                    <label
                                        key={category}
                                        className="flex items-center p-4 hover:bg-gray-50 cursor-pointer"
                                    >
                                        <input
                                            type="checkbox"
                                            checked={selectedCategories.includes(category)}
                                            onChange={() => {
                                                if (selectedCategories.includes(category)) {
                                                    setSelectedCategories(
                                                        selectedCategories.filter((c) => c !== category)
                                                    );
                                                } else {
                                                    setSelectedCategories([
                                                        ...selectedCategories,
                                                        category,
                                                    ]);
                                                }
                                            }}
                                            className="w-4 h-4 border-gray-300 rounded text-primary focus:ring-primary"
                                        />
                                        <span className="ml-3">{category}</span>
                                    </label>
                                ))}
                        </div>

                        {/* Footer */}
                        <div className="p-4 border-t border-gray-200 flex justify-end">
                            <button
                                onClick={() => setShowPopup(false)}
                                className="black-button px-6 py-2"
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

export default CategoriesSpecification;
