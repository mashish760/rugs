import { useState, useEffect } from "react";
import MotionComp from "../../sharedComponents/MotionComp";

import Modal from "@mui/material/Modal";
import Box from "@mui/material/Box";
import SendGiftCard from "../../sharedComponents/SendGiftCard"
import CloseIcon from "@mui/icons-material/Close";

import EditOutlinedIcon from "@mui/icons-material/EditOutlined";


const CreateGiftCardComp = () => {
    const [title, setTitle] = useState("");
    const [denominations, setDenominations] = useState([{ id: Date.now(), value: "" }]);

    const [expirationDate, setExpirationDate] = useState("");
    const [initialvalue, setInitialvalue] = useState("");
    const [giftcode, setGiftcode] = useState("")
    const [setexpirationDate, setExpirationDateSet] = useState("");
    const [mediaUpload, setMediaUpload] = useState(null);
    const [showCustomerDropdown, setShowCustomerDropdown] = useState(false);
    const [filteredCustomers, setFilteredCustomers] = useState([]);
    const [CustomerName, setCustomerName] = useState("");

    // Initialize filtered customers with all dummy data
    useEffect(() => {
        setFilteredCustomers(dummyCustomers);
    }, []);

    // Filter customers based on search input
    const handleCustomerSearch = (e) => {
        const searchTerm = e.target.value.toLowerCase();
        setCustomerName(e.target.value);

        if (searchTerm === '') {
            setFilteredCustomers(dummyCustomers);
            setShowCustomerDropdown(false);
        } else {
            const filtered = dummyCustomers.filter(
                customer =>
                    customer.name.toLowerCase().includes(searchTerm) ||
                    customer.email.toLowerCase().includes(searchTerm)
            );
            setFilteredCustomers(filtered);
            setShowCustomerDropdown(true);
        }
    };

    // Select a customer from dropdown
    const selectCustomer = (customer) => {
        setCustomerName(customer.name);
        setShowCustomerDropdown(false);
        // You can also store the full customer object if needed
        // setSelectedCustomer(customer);
    };

    // ... (keep your existing functions)

    // Notes state
    const [noteText, setNoteText] = useState("");
    const [tempNoteText, setTempNoteText] = useState("dgfgggfgfgfdddd");
    const [isNotesModalOpen, setIsNotesModalOpen] = useState(false);

    const handleSaveNote = () => {
        setNoteText(tempNoteText);
        setIsNotesModalOpen(false);
    };

    useEffect(() => {
        console.log("Media Upload:", mediaUpload);
    }, [mediaUpload]);

    const handleAdd = () => {
        setDenominations([...denominations, { id: Date.now(), value: "" }]);
    };

    const handleChange = (index, value) => {
        const updated = [...denominations];
        updated[index].value = value;
        setDenominations(updated);
    };

    const handleDelete = (index) => {
        const updated = denominations.filter((_, i) => i !== index);
        setDenominations(updated);
    };

    return (
        <div className="w-full py-6 px-6 flex flex-col">
            <div className="w-full flex md:flex-row flex-col justify-between items-center mb-6 mt-2 gap-4">
                <MotionComp
                    direction={"left"}
                    className="text-textPri font-bold text-[20px]"
                >
                    Create Gift Card
                </MotionComp>
                <SendGiftCard />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                <div className="flex flex-col md:col-span-8 col-span-12 gap-5">
                    <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
                        <div className="w-full">
                            <h6 className="block mb-2 text-grey600 text-[14px] font-semibold">Gift card code</h6>

                            <input
                                type="text"
                                id="giftcode"
                                maxLength={100}
                                value={giftcode}
                                onChange={(e) => {
                                    setGiftcode(e.target.value);
                                }}
                                placeholder=""
                                className="w-full text-grey600  px-4 py-[10px] border-grey300 border-[1px]   rounded-[4px]  placeholder-gray-500 focus:outline-none focus:ring-0 focus:ring-lightBlue"
                            />

                        </div>
                        <div className="w-full">
                            <h6 className="block mb-2 text-grey600 text-[14px] font-semibold">Initial Value</h6>
                            <input
                                type="text"
                                id="initialvalue"
                                maxLength={100}
                                value={initialvalue}
                                onChange={(e) => {
                                    setInitialvalue(e.target.value);
                                }}
                                placeholder=""
                                className="w-full text-grey600  px-4 py-[10px] border-grey300 border-[1px]   rounded-[4px]  placeholder-gray-500 focus:outline-none focus:ring-0 focus:ring-lightBlue"
                            />
                        </div>

                    </div>

                    <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-4">
                        <h6 className="block mb-2 text-grey600 text-[14px] font-semibold">Expiration date</h6>
                        <p>Countries have different laws for gift card expiry dates. Check the laws for your country before changing this date.</p>
                        <div className="flex justify-between gap-2">
                            <div>
                                <div className="w-full flex items-center">
                                    <input
                                        type="radio"
                                        id="expirationDate"
                                        checked={expirationDate === "none"}
                                        onChange={() => setExpirationDate("none")}
                                        className="w-4 h-4 border-gray-300 rounded"
                                    />
                                    <label
                                        htmlFor="expirationDate"
                                        className="ml-2 text-grey600 text-[14px]"
                                    >
                                        No Expiration Date
                                    </label>

                                </div>
                                <div className="w-full mt-4 flex flex-col">
                                    <div className="flex items-center">
                                        <input
                                            type="radio"
                                            id="setexpirationDate"
                                            checked={expirationDate !== "none"}
                                            onChange={() => setExpirationDate("")} // Reset to empty to show date picker
                                            className="w-4 h-4 border-gray-300 rounded"
                                        />
                                        <label
                                            htmlFor="setexpirationDate"
                                            className="ml-2 text-grey600 text-[14px]"
                                        >
                                            Set Expiration Date
                                        </label>
                                    </div>

                                    {/* Date picker that appears when "Set Expiration Date" is selected */}
                                    {expirationDate !== "none" && (
                                        <div className="mt-2 ml-6">
                                            <input
                                                type="date"
                                                value={expirationDate || ""}
                                                onChange={(e) => setExpirationDate(e.target.value)}
                                                min={new Date().toISOString().split('T')[0]} // Set min date to today
                                                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                                            />
                                        </div>
                                    )}
                                </div>


                            </div>

                        </div>
                    </div>
                </div>

                <div className="flex flex-col md:col-span-4 col-span-12 gap-5">
                    <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-2">

                        {/* ... (keep the existing header and other sections) */}

                        <div className="w-full relative">
                            <label
                                htmlFor="CustomerName"
                                className="block mb-2 text-grey600 text-[14px] font-semibold"
                            >
                                Customer Name
                            </label>
                            <input
                                type="text"
                                id="CustomerName"
                                maxLength={100}
                                value={CustomerName}
                                onChange={handleCustomerSearch}
                                onFocus={() => CustomerName && setShowCustomerDropdown(true)}
                                onBlur={() => setTimeout(() => setShowCustomerDropdown(false), 200)}
                                placeholder="Search customers..."
                                className="w-full text-grey600 px-4 py-[10px] border-grey300 border-[1px] rounded-[4px] placeholder-gray-500 focus:outline-none focus:ring-0 focus:ring-lightBlue"
                            />

                            {/* Customer dropdown */}
                            {showCustomerDropdown && filteredCustomers.length > 0 && (
                                <div className="absolute z-10 mt-1 w-full bg-white border border-gray-200 rounded-md shadow-lg max-h-60 overflow-auto">
                                    {filteredCustomers.map(customer => (
                                        <div
                                            key={customer.id}
                                            className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                                            onClick={() => selectCustomer(customer)}
                                        >
                                            <div className="font-medium">{customer.name}</div>
                                            <div className="text-sm text-gray-500">{customer.email}</div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* No results message */}
                            {showCustomerDropdown && filteredCustomers.length === 0 && (
                                <div className="absolute z-10 mt-1 w-full bg-white border border-gray-200 rounded-md shadow-lg px-4 py-2 text-gray-500">
                                    No customers found
                                </div>
                            )}


                            {/* ... (keep the rest of your existing code) */}
                        </div>
                    </div>




                    {/* Notes Section */}
                    <div className="bg-primary rounded-xl py-5 px-5 flex flex-col gap-2">
                        <div className="flex justify-between items-center">
                            <h6 className="block text-grey600 text-[14px] font-semibold">Notes</h6>
                            <button
                                onClick={() => {
                                    setTempNoteText(noteText);
                                    setIsNotesModalOpen(true);
                                }}
                                className="text-blue-500 hover:text-blue-700"
                            >
                                <EditOutlinedIcon fontSize="small" />
                            </button>
                        </div>

                        {/* Show note content only if it exists */}
                        {noteText && (
                            <div className="mt-2 p-3 bg-gray-50 rounded-lg">
                                <p className="text-gray-700">{noteText}</p>
                            </div>
                        )}

                        {/* Notes Modal */}
                        <Modal open={isNotesModalOpen} onClose={() => setIsNotesModalOpen(false)}>
                            <Box className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white rounded-xl shadow-lg w-1/2">
                                <div className="flex justify-between items-center bg-[#F3F3F3] rounded-t-lg p-4">
                                    <h2 className="text-[18px] font-bold">
                                        {noteText ? 'Edit Note' : 'Add Note'}
                                    </h2>
                                    <CloseIcon
                                        onClick={() => setIsNotesModalOpen(false)}
                                        className="cursor-pointer"
                                    />
                                </div>

                                <div className="p-4">
                                    <input
                                        className="w-full h-[120px] p-2 border rounded-xl border-gray-300"
                                        rows="5"
                                        placeholder="Enter your note here (max 5000 characters)"
                                        value={tempNoteText}
                                        onChange={(e) => setTempNoteText(e.target.value)}
                                        maxLength={5000}
                                    />
                                    <div className="flex justify-between items-center mt-2">
                                        <span className="text-sm text-gray-500">
                                            {tempNoteText.length}/5000 characters
                                        </span>
                                        <button
                                            onClick={handleSaveNote}
                                            className="bg-textSec px-4 py-2 rounded-[3px] hover:bg-grey600 cursor-pointer text-base text-white"
                                        >
                                            Save Note
                                        </button>
                                    </div>
                                </div>
                            </Box>
                        </Modal>
                    </div>


                    <div className="w-full relative flex justify-end mb-2 max-w-lg">
                        <button className="black-button">
                            Save
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
// Dummy customers data (keep your existing array)
const dummyCustomers = [
    { id: 1, name: "John Doe", email: "john@example.com" },
    { id: 2, name: "Jane Smith", email: "jane@example.com" },
    { id: 3, name: "Robert Johnson", email: "robert@example.com" },
    { id: 4, name: "Emily Davis", email: "emily@example.com" },
    { id: 5, name: "Michael Brown", email: "michael@example.com" },
    { id: 6, name: "Sarah Wilson", email: "sarah@example.com" },
    { id: 7, name: "David Taylor", email: "david@example.com" },
    { id: 8, name: "Jessica Anderson", email: "jessica@example.com" },
    { id: 9, name: "Thomas Martinez", email: "thomas@example.com" },
    { id: 10, name: "Lisa Robinson", email: "lisa@example.com" },
];
export default CreateGiftCardComp;