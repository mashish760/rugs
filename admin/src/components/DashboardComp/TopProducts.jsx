import Handbags from '../../assets/Images/Handbags.webp'

const TopProducts = (props) => {
  const { heading } = props;

  // Array of product data with different images, names, and prices
  const products = [
    { image: "https://truebuymart-admin.in/cdn/shop/files/BG16DAGR6136_IFG_1.webp?v=1737029944&width=540", price: "₹1,34,000", name: "Laptop Bag" },
    { image: "https://truebuymart-admin.in/cdn/shop/files/WKKLGT006360_LSP_1.webp?v=1737361467&width=540", price: "₹2,45,000", name: "Designer Tote" },
    { image: "https://truebuymart-admin.in/cdn/shop/files/WKKLGTBL6359_LS_1.webp?v=1737361465&width=540", price: "₹1,89,000", name: "Evening Purse" },
    { image: "https://truebuymart-admin.in/cdn/shop/files/BG15GTBL0643_LSP_2.webp?v=1737359330&width=540", price: "₹3,20,000", name: "Premium Clutch" },
    { image: "https://truebuymart-admin.in/cdn/shop/files/WKOXPLBU6362_LSP_1_638427df-3c0c-4fef-bd87-3ffb33a2b3a3.webp?v=1737361471&width=540", price: "₹1,50,000", name: "Evening Purse" },
    { image: "https://truebuymart-admin.in/cdn/shop/files/BG16NABL6135_IFG_1.webp?v=1737029937&width=540", price: "₹2,75,000", name: "Luxury Satchel" },

    { image: "https://truebuymart-admin.in/cdn/shop/files/WKOXPLBL6361_LSP_1.webp?v=1737361469&width=540", price: "₹95,000", name: "Casual Backpack" },
    { image: "https://truebuymart-admin.in/cdn/shop/files/BG14BL001674_LS_1.webp?v=1737029801&width=540", price: "₹1,10,000", name: "Weekender Bag" },
    { image: "https://truebuymart-admin.in/cdn/shop/files/SESHPBBL5657_LSP_1.webp?v=1737364267&width=540", price: "₹85,000", name: "Mini Shoulder Bag" },
    { image: "https://truebuymart-admin.in/cdn/shop/files/BG14BL001674_LS_1.webp?v=1737029801&width=540", price: "₹1,65,000", name: "Designer Hobo" },
    { image: "https://truebuymart-admin.in/cdn/shop/files/WKOXPLBL6361_LSP_1.webp?v=1737361469&width=540", price: "₹2,30,000", name: "Exotic Skin Bag" },
    { image: "https://truebuymart-admin.in/cdn/shop/files/WKVEPLBL6363_PSP_1.webp?v=1737361473&width=540", price: "₹1,95,000", name: "Structured Top Handle" }
  ];

  return (
    <div
      className={`bg-primary  rounded-[4px]  px-5 py-5 w-full  mb-5 flex flex-col gap-4 `}
      style={{
        boxShadow: `0 0 8px rgba(128, 128, 128, 0.3) /* Outer shadow */`,
      }}
    >
      <h6 className={`font-lato font-bold  text-[14px] text-blackPri `}>
        {heading}
      </h6>
      <div className="overflow-x-auto scrollbar-none flex flex-row gap-4">
        {products.map((product, index) => {
          return (
            <div className="flex flex-col w-full" key={index}>
              <img
                src={product.image}
                alt={product.name}
                className="h-[170px] min-w-[120px] object-cover"
              />
              <h6 className={`font-lato font-semibold  text-[14px] text-blackPri mt-4`}>
                {product.price}
              </h6>
              <p className={`font-lato   text-[14px] text-grey600 `}>
                {product.name}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default TopProducts;