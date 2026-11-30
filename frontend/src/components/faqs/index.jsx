"use client";
import { useState } from "react";
import { MdKeyboardArrowDown } from "react-icons/md";
import { motion, AnimatePresence } from "framer-motion";

const faqs = Array(10).fill({
  question: "Yorem ipsum dolor sit amet, consectetur adipiscing elit?",
  answer:
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Aenean commodo ligula eget dolor.",
});

const FAQSection = () => {
  const [activeIndex, setActiveIndex] = useState(null);

  const toggle = (index) => {
    setActiveIndex(index === activeIndex ? null : index);
  };

  return (
    <section className="bg-white px-6 py-12">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-12">
        {/* Left */}
        <div className="lg:w-1/3 space-y-4">
          <h2 className="text-3xl font-bold">
            Frequently Asked
            <br />
            Questions
          </h2>
          <p className="text-gray-600">
            We are answering most frequent questions. No worries if you not find
            exact one. You can find out more by searching.
          </p>
        </div>

        {/* Right */}
        <div className="lg:w-2/3 space-y-3">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="bg-gray-100 rounded-lg overflow-hidden cursor-pointer transition hover:bg-gray-200"
              onClick={() => toggle(idx)}
            >
              <div className="flex items-center justify-between px-5 py-4">
                <h4 className="font-medium text-gray-800">{faq.question}</h4>
                <MdKeyboardArrowDown
                  className={`w-5 h-5 transition-transform duration-300 ${
                    activeIndex === idx ? "rotate-180" : ""
                  }`}
                />
              </div>

              <AnimatePresence initial={false}>
                {activeIndex === idx && (
                  <motion.div
                    key="content"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0, ease: "easeInOut", type: "tween" }}
                    className="px-5 pb-4 text-sm text-gray-700 overflow-hidden"
                  >
                    {faq.answer}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FAQSection;
