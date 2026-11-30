import MapSection from "../../src/components/contact-us/MapSection";
import Breadcrumb from "../../src/components/breadcrumb";
import ContactForm from "../../src/components/contact-us/ContactForm";
import Footer from "../../src/components/footer";
import Header from "../../src/components/header";
import Image from "next/image";
import { IoMdPin } from "react-icons/io";
import { MdCall, MdEmail } from "react-icons/md";

export const metadata = {
  title: "Contact Us - TrueBuy Mart",
  description: "Have questions or need support? Get in touch with the TrueBuy Mart team — we're here to help you with orders, products, and more.",
};


const ContactUsWrapper = () => {
  const breadcrumbItems = [{ label: "Contact Us", href: "/contact-us" }];

  return (
    <>
      <Breadcrumb items={breadcrumbItems} />

      <div className="min-h-screen bg-white px-4 py-10 lg:px-14">
        {/* Centered Top Heading */}
        <div className="flex justify-center">
          <h2 className="text-2xl font-semibold mb-4 text-center">
            Contact Us
          </h2>
        </div>
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
          <div className="flex flex-col gap-8">
            {/* Left Section: Get in Touch */}
            <div className="space-y-6">
              <Image
                src="/assets/images/illustration/contact-illustration.png"
                alt="Support"
                width={450}
                height={400}
              />
              <h2 className="text-xl font-semibold">Get in Touch</h2>
              <div className="grid lg:grid-cols-2 grid-cols-1 gap-4">
                {/* Phone */}
                <div className="flex  gap-4 bg-[#fff0f0] p-3 rounded-md shadow-sm">
                  <span className="bg-[var(--base-color)] text-white rounded p-2 h-[33px]">
                    <MdCall />
                  </span>
                  <div>
                    <p className="text-sm font-semibold">Phone</p>
                    <p className="text-sm text-gray-700">+91-9218014944,+91 9218014940</p>
                  </div>
                </div>
                {/* Email */}
                <div className="flex gap-4 bg-[#fff0f0] p-3 rounded-md shadow-sm">
                  <span className="bg-[var(--base-color)] text-white rounded p-2 h-[33px]">
                    <MdEmail />
                  </span>
                  <div>
                    <p className="text-sm font-semibold">Email</p>
                    <p className="text-sm text-gray-700">
                      truebyelectricals@gmail.com
                    </p>
                  </div>
                </div>
                {/* Address */}
                <div className="flex gap-4 bg-[#fff0f0] p-3 rounded-md shadow-sm mb-4">
                  <span className="bg-[var(--base-color)] text-white rounded p-2 h-[33px]">
                    <IoMdPin />
                  </span>
                  <div>
                    <p className="text-sm font-semibold">Showroom Address</p>
                    <p className="text-sm text-gray-700">
                      Plot No. R3/4, Anand Vihar, Main Najafgarh Road, Uttam Nagar<br />
                      Metro Pillar - 691, New Delhi - 110059
                    </p>
                  </div>
                </div>
                <div className="flex gap-4 bg-[#fff0f0] p-3 rounded-md shadow-sm mb-4">
                  <span className="bg-[var(--base-color)] text-white rounded p-2 h-[33px]">
                    <IoMdPin />
                  </span>
                  <div>
                    <p className="text-sm font-semibold">Showroom Address</p>
                    <p className="text-sm text-gray-700">
                      69/6A, Main Rama Road, Najafgarh Road, Moti Nagar, New Delhi - 110015
                    </p>
                  </div>
                </div>
                <div className="flex gap-4 bg-[#fff0f0] p-3 rounded-md shadow-sm mb-4">
                  <span className="bg-[var(--base-color)] text-white rounded p-2 h-[33px]">
                    <IoMdPin />
                  </span>
                  <div>
                    <p className="text-sm font-semibold">Office Address</p>
                    <p className="text-sm text-gray-700">
                      Plot No. 2, 1st Floor, West Arihant Nagar, West Punjabi Bagh,
                      Punjabi Bagh, New Delhi, Delhi - 110026
                    </p>
                  </div>
                </div>
                <div className="flex gap-4 bg-[#fff0f0] p-3 rounded-md shadow-sm mb-4">
                  <span className="bg-[var(--base-color)] text-white rounded p-2 h-[33px]">
                    <IoMdPin />
                  </span>
                  <div>
                    <p className="text-sm font-semibold">Warehouse Address</p>
                    <p className="text-sm text-gray-700">
                      70/A30, Najafgarh Road, New Delhi<br />
                      New Delhi, Delhi - 110015
                    </p>
                  </div>
                </div>
              </div>

            </div>
          </div>
          <ContactForm />
        </div>
        <MapSection />
      </div>
    </>
  );
};

export default ContactUsWrapper;
