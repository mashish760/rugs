import { Button } from "@mui/material";
import heroImage from "../../public/assets/images/about_us.png";
import { CiCircleCheck } from "react-icons/ci";
import { FaMessage } from "react-icons/fa6";
import Image from "next/image";
import Brands_Available from "./Brands_Available";
import Flow_Chart from "./Flow_Chart";
// import { useRouter } from "next/router";

export const metadata = {
  title: "About - TrueBuy Mart",
  description: "Explore our story, values, and why customers trust us.",
};


const AboutWrapper = () => {
  // const router = useRouter();
  const features = [
    "Wide Product Range",
    "Bulk Order Support",
    "Authorized Distributor",
    "Fast & Reliable Delivery"
  ];

  return (
    <div className="min-h-screen w-full bg-[#FFF8F0]">
      {/* Header */}
      {/* <header className="border-b border-orange-200 bg-white">
        <div className="container mx-auto px-6 py-4">
          <div className="flex justify-center items-center gap-2">
            <div className="w-8 h-8 bg-orange-600 rounded"></div>
            <span className="text-sm font-semibold text-orange-600">ABOUT US</span>
          </div>
        </div>
      </header> */}

      {/* Main Content */}
      <main className="px-4 lg:px-16 py-8 w-full mx-auto">
      {/* <main className="w-full mx-auto px-6 py-12 lg:py-10"> */}
        <div className="w-full flex flex-wrap justify-between">
          {/* Left Section */}
          <div className="w-full md:w-[30%]">
            <div className="space-y-4">
              <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 leading-tight">
                Building a legacy of trust & innovation
              </h1>
              <p className="text-base text-gray-600 leading-relaxed max-w-md">
                India's electrical equipment industry is expected to double in size over the next seven years, reaching a market valuation of $130 Bn by 2030. Yet the electrical supplies market in India remains unorganised with varying levels of quality and pricing.
                At TrueBuy Mart, we bridge this gap by offering high-quality, trusted electrical supplies at competitive prices - all under one roof! By offering customised sourcing solutions, we are dedicated to simplifying procurement of electrical components for projects of all sizes and scale.
              </p>
            </div>

            {/* Features List */}
            <div className="space-y-4 mt-2">
              {features.map((feature, index) => (
                <div key={index} className="flex items-center gap-3">
                  <CiCircleCheck className="w-5 h-5 text-orange-600 flex-shrink-0" />
                  <span className="text-gray-900 font-medium">{feature}</span>
                </div>
              ))}
            </div>

            {/* Contact Button */}
            <a
            href="/contact-us"
              // size="lg"
              // onClick={()=>{
              //   router.push("/contact-us");
              // }}
              className="bg-gray-900 rounded-xl mt-5 block cursor-pointer p-3 text-white hover:bg-gray-800 px-8 w-[150px]"
            >
              Contact Us
            </a>
          </div>

          {/* Center/Right Section */}
          <div className="w-full md:w-[70%] flex flex-col md:flex-row gap-3">
            {/* Hero Image */}
            <div className="flex justify-center lg:justify-end mb-8 pt-4 md:pt-0">
              <div className="relative w-80 h-80 lg:w-96 lg:h-96">
                <div className="absolute inset-0 rounded-full overflow-hidden border-8 border-white shadow-2xl">
                  <Image
                    src={heroImage}
                    width={1000}
                    height={1000}
                    alt="Professional team member"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>

            {/* Market Opportunity Section */}
            <div className="space-y-6">
              <div className="space-y-3">
                <h2 className="text-2xl font-bold text-gray-900">
                  Market Opportunity
                </h2>
                <p className="text-gray-600 leading-relaxed">
                  The electrical supplies market is often broken, with varying levels of quality and pricing. Truebuy Mart aims to bridge this gap by offering reliable, branded products at competitive prices, ensuring customer satisfaction.
                </p>
              </div>

              <div className="space-y-3">
                <h2 className="text-2xl font-bold text-gray-900">
                  Bridging the market gap with Truebuy Mart Ltd.
                </h2>
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <CiCircleCheck className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
                    <p className="text-gray-600">
                      There is a great demand for quality, affordable electrical products.
                    </p>
                  </div>
                  <div className="flex items-start gap-3">
                    <CiCircleCheck className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
                    <p className="text-gray-600">
                      India's Electrical Equipment Industry is forecasted to double in size over the next seven years, reaching a market valuation of $130 billion by 2030 according to the IEEMA (Indian Electrical and Electronics Manufacturer Association).
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Flow_Chart />

      {/* Our Valued Clients Section with Full Screenshots */}
<section className="px-4 lg:px-16 py-16 bg-gradient-to-b from-white to-gray-50">
  <div className="max-w-7xl mx-auto">
    {/* Section Header */}
    <div className="text-center ">
      <h2 className="text-2xl md:text-3xl font-bold text-center w-full text-gray-900">
        Our Valued Clients
      </h2>
      <p className="text-gray-600 text-lg max-w-2xl mx-auto">
        TrueBuy Mart has built strong relationships with numerous esteemed clients.
        Our commitment to quality and service has earned us their trust.
      </p>
    </div>

    {/* Screenshot Images */}
    <div >
      <div className="">
        <Image
          src="/assets/images/brands/brands.png"
          alt="Our Valued Clients - Part 1"
          width={1200}
          height={400}
          className="w-full h-auto object-contain"
        />
      </div>
    
    </div>
  </div>
</section>


      <Brands_Available />
      {/* WhatsApp Button */}
      {/* <a
        href="https://wa.me/"
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 left-6 w-14 h-14 bg-green-500 rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform duration-200"
        aria-label="Contact on WhatsApp"
      >
        <FaMessage className="w-7 h-7 text-white" />
      </a> */}
    </div>
  );
};

export default AboutWrapper;


// const AboutWrapper = () => {
//   const breadcrumbItems = [{ label: "About", href: "/about" }];

//   return (
//     <>
//       <Breadcrumb items={breadcrumbItems} />


//       <section className="px-4 md:px-16 py-16 bg-white">
//         <div className="grid grid-cols-1 md:grid-cols-2 items-center gap-12 max-w-6xl mx-auto">

//           <div className="relative flex justify-center md:justify-start">
//             <div className="relative">

//               <div className="bg-gray-100 rounded-lg p-8 shadow-lg">
//                 <img
//                   src="/assets/images/products/2.png"
//                   alt="Electronics Product"
//                   className="w-48 h-32 object-contain"
//                 />
//               </div>

//               <div className="absolute -bottom-4 -right-4 bg-amber-100 rounded-lg p-6 shadow-xl">
//                 <img
//                   src="/assets/images/products/1.png"
//                   alt="Desk Lamp"
//                   className="w-32 h-40 object-contain"
//                 />
//               </div>
//             </div>
//           </div>


//           <div className="space-y-4">
//             <h5 className="text-sm text-red-500 uppercase tracking-wide font-medium">
//               About Us
//             </h5>
//             <h2 className="text-3xl md:text-4xl font-bold text-gray-800 leading-tight">
//               Qorem ipsum dolor sit amet
//             </h2>
//             <p className="text-gray-600 text-base leading-relaxed">
//               Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nunc
//               vulputate libero et velit interdum, ac aliquet odio mattis. Class
//               aptent taciti sociosqu ad litora torquent per conubia nostra.
//               Curabitur tempus urna at turpis condimentum lobortis. Ut commodo
//               efficitur neque. Ut diam quam, semper iaculis condimentum ac,
//               vestibulum eu nisl.
//             </p>
//           </div>
//         </div>
//       </section>


//       <section className="bg-gray-50 px-4 md:px-16 py-16">
//         <div className="max-w-6xl mx-auto">
//           <div className="text-center mb-12">
//             <h5 className="text-red-500 text-sm mb-2 uppercase tracking-wide font-medium">
//               What We Do
//             </h5>
//             <h2 className="text-3xl md:text-4xl font-semibold text-gray-800">
//               We are{" "}
//               <span className="font-bold underline decoration-red-500 underline-offset-4">
//                 Trusted
//               </span>{" "}
//               by Clients
//             </h2>
//           </div>

//           <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

//             <div className="bg-white rounded-xl p-8 shadow-md hover:shadow-lg transition text-center">
//               <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
//                 <RiBriefcaseLine className="text-red-500 text-2xl" />
//               </div>
//               <h3 className="text-xl font-bold mb-3 text-gray-800">
//                 Business Years
//               </h3>
//               <p className="text-gray-600 text-sm leading-relaxed">
//                 Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nunc
//                 vulputate libero et velit interdum, ac aliquet odio mattis.
//               </p>
//             </div>


//             <div className="bg-white rounded-xl p-8 shadow-md hover:shadow-lg transition text-center">
//               <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
//                 <RiShoppingCartLine className="text-red-500 text-2xl" />
//               </div>
//               <h3 className="text-xl font-bold mb-3 text-gray-800">
//                 Product Sales
//               </h3>
//               <p className="text-gray-600 text-sm leading-relaxed">
//                 Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nunc
//                 vulputate libero et velit interdum, ac aliquet odio mattis.
//               </p>
//             </div>


//             <div className="bg-white rounded-xl p-8 shadow-md hover:shadow-lg transition text-center">
//               <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
//                 <RiEmotionHappyLine className="text-red-500 text-2xl" />
//               </div>
//               <h3 className="text-xl font-bold mb-3 text-gray-800">
//                 Happy Customers
//               </h3>
//               <p className="text-gray-600 text-sm leading-relaxed">
//                 Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nunc
//                 vulputate libero et velit interdum, ac aliquet odio mattis.
//               </p>
//             </div>
//           </div>
//         </div>
//       </section>
//     </>
//   );
// };

// export default AboutWrapper;
