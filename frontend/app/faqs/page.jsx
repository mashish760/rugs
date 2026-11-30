import Header from "../../src/components/header";
import FAQSection from "../../src/components/faqs";
import Breadcrumb from "../../src/components/breadcrumb";
import Footer from "../../src/components/footer";

export const metadata = {
  title: "FAQs - TrueBuy Mart",
  description:
    "Find answers to common questions about shopping, shipping, returns, and more at TrueBuy Mart.",
};

const FAQsWrapper = () => {
  const breadcrumbItems = [{ label: "FAQs", href: "/faqs" }];
  return (
    <>
      <Breadcrumb items={breadcrumbItems} />
      <FAQSection />
    </>
  );
};

export default FAQsWrapper;
