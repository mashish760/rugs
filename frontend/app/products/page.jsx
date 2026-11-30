import Products from "../../src/components/product/Products";
import Breadcrumb from "../../src/components/breadcrumb";
import Footer from "../../src/components/footer";
import Header from "../../src/components/header";

export const metadata = {
  title: "Products - TrueBuy Mart",
  description: "Browse a wide range of quality electrical products from top brands at TrueBuy Mart. Great prices, fast delivery, and trusted service.",
};

const ProductsWrapper = () => {
  const breadcrumbItems = [{ label: "Products", href: "/products" }];

  return (
    <>
      <Breadcrumb items={breadcrumbItems} />
      <Products />
    </>
  );
};

export default ProductsWrapper;
