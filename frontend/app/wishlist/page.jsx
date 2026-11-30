import Breadcrumb from "../../src/components/breadcrumb";
import Wishlist from "../../src/components/wishlist";

export const metadata = {
  title: "Wishlist - TrueBuy Mart",
  description: "Save your favorite products in your wishlist and easily access them anytime for quick purchase at TrueBuy Mart.",
};


const WishlistWrapper = () => {
  const breadcrumbItems = [{ label: "Wishlist", href: "/wishlist" }];

  return (
    <>
      <Breadcrumb items={breadcrumbItems} />
      <Wishlist />
    </>
  );
};

export default WishlistWrapper;
