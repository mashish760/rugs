import warehouseWorker from "../../public/assets/images/about_us.png";
import { FaDollarSign, FaLightbulb, FaStore, FaWarehouse } from "react-icons/fa6";
import { IoIosTrendingUp } from "react-icons/io";
import { CiCircleCheck } from "react-icons/ci";
import Image from "next/image";


const Flow_Chart = () => {

    const features = [
        {
            id: "01",
            icon: FaWarehouse,
            title: "Wide Product Range",
            position: "left-top"
        },
        {
            id: "02",
            icon: FaStore,
            title: "Bulk Order Support",
            position: "left-middle"
        },
        {
            id: "03",
            icon: FaDollarSign,
            title: "Authorized Distributor",
            position: "left-bottom"
        },
        {
            id: "04",
            icon: FaLightbulb,
            title: "Fast Order Processing & Fulfillment",
            position: "right-top"
        },
        {
            id: "05",
            icon: IoIosTrendingUp,
            title: "Easy Returns & Replacement",
            position: "right-middle"
        },
        {
            id: "06",
            icon: IoIosTrendingUp,
            title: " GST Invoicing",
            position: "right-bottom"
        }
    ];

    return (
        <div className="min-h-screen bg-white py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="text-center mb-16">
                    <h2 className="text-orange-500 font-semibold mb-2 flex items-center justify-center gap-2">
                        <span className="text-orange-500">⚡</span>
                        Why Leading Brands Trust TrueBuy Mart
                    </h2>
                </div>

                {/* Main Content */}
                <div className="relative">
                    {/* Desktop Layout */}
                    <div className="hidden lg:grid lg:grid-cols-[1fr_auto_1fr] gap-8 items-center">
                        {/* Left Column */}
                        <div className="space-y-6">
                            {features.slice(0, 3).map((feature) => (
                                <div
                                    key={feature.id}
                                    className="bg-gray-100 rounded-3xl p-6 flex items-start gap-4 relative"
                                >
                                    <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center flex-shrink-0">
                                        <feature.icon className="w-6 h-6 text-gray-700" />
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="text-gray-900 font-semibold text-base leading-tight mt-3">
                                            {feature?.title}
                                        </h3>
                                    </div>
                                    <div style={{
                                        top: "-10px",
                                        right: "-10px"
                                    }} className="absolute w-12 h-12 bg-[#1a2332] rounded-full flex items-center justify-center text-white font-bold text-sm">
                                        {feature.id}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Center Image */}
                        <div className="flex items-center justify-center">
                            <div className="relative w-80 h-80">
                                <div className="absolute inset-0 rounded-full overflow-hidden border-8 border-white shadow-2xl">
                                    <Image
                                        width={1000}
                                        height={1000}
                                        src={warehouseWorker}
                                        alt="Warehouse worker"
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Right Column */}
                        <div className="space-y-6">
                            {features.slice(3, 6).map((feature) => (
                                <div
                                    key={feature.id}
                                    className="bg-gray-100 rounded-3xl p-6 flex items-start gap-4 relative"
                                >
                                    <div style={{
                                        top: "-10px",
                                        right: "-10px"
                                    }} className="absolute w-12 h-12 bg-[#1a2332] rounded-full flex items-center justify-center text-white font-bold text-sm z-10">
                                        {feature.id}
                                    </div>
                                    <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center flex-shrink-0">
                                        <feature.icon className="w-6 h-6 text-gray-700" />
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="text-gray-900 font-semibold mt-3">
                                            {feature.title}
                                        </h3>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Mobile/Tablet Layout */}
                    <div className="lg:hidden">
                        {/* Center Image */}
                        <div className="flex items-center justify-center mb-12">
                            <div className="relative w-64 h-64 sm:w-80 sm:h-80">
                                <div className="absolute inset-0 rounded-full overflow-hidden border-8 border-white shadow-2xl">
                                    <Image
                                        width={1000}
                                        height={1000}
                                        src={warehouseWorker}
                                        alt="Warehouse worker"
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Features Grid */}
                        <div className="grid gap-6 sm:grid-cols-2">
                            {features.map((feature) => (
                                <div
                                    key={feature.id}
                                    className="bg-gray-100 rounded-3xl p-6 flex flex-col gap-4 relative"
                                >
                                    <div style={{
                                        top: "-20px",
                                        right: "-10px"
                                    }} className="absolute w-12 h-12 bg-[#1a2332] rounded-full flex items-center justify-center text-white font-bold text-sm">
                                        {feature.id}
                                    </div>
                                    <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center flex-shrink-0">
                                        <feature.icon className="w-6 h-6 text-gray-700" />
                                    </div>
                                    <h3 className="text-gray-900 font-semibold text-base leading-tight">
                                        {feature.title}
                                    </h3>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="w-full flex justify-center mt-5">
                        <div
                            className="w-full lg:w-[35%] bg-gray-100 rounded-3xl p-6 flex items-start gap-4 relative "
                        >
                            <div style={{
                                top: "-10px",
                                right: "-10px"
                            }} className="absolute w-12 h-12 bg-[#1a2332] rounded-full flex items-center justify-center text-white font-bold text-sm z-10">
                                07
                            </div>
                            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center flex-shrink-0">
                                <IoIosTrendingUp className="w-6 h-6 text-gray-700" />
                            </div>
                            <div className="flex-1">
                                <h3 className="text-gray-900 font-semibold mt-3">
                                    Transparent Inventory
                                </h3>
                            </div>
                        </div>
                    </div>

                </div>

                {/* WhatsApp Floating Button */}
                <a
                    href="https://wa.me/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="fixed bottom-8 left-8 w-14 h-14 bg-[#25D366] rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-shadow duration-300 hover:scale-110 transform transition-transform z-50"
                    aria-label="Contact us on WhatsApp"
                >
                    <CiCircleCheck className="w-7 h-7 text-white" fill="white" />
                </a>
            </div>
        </div>
    );
};

export default Flow_Chart;
