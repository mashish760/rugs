"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MdAdd, MdRemove } from "react-icons/md";
export default function Cart() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-white px-4 py-6">
      <div className="max-w-6xl mx-auto flex flex-col lg:flex-row gap-8">
        {/* Cart Item Section */}
        <div className="flex-1 space-y-4">
          {/* Cart Item */}
          <div className="bg-[#F9F9F9] rounded-lg shadow-sm p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            {/* Product Image + Info */}
            <Link href="/product/2" className="cursor-pointer">
              <div className="flex items-center gap-4 flex-1 min-w-0">
                <Image
                  src="/assets/images/products/2.png"
                  alt="Product"
                  width={70}
                  height={70}
                  className="object-cover rounded-md"
                />
                <div className="space-y-1">
                  <h2 className="text-[15px] font-semibold leading-tight truncate">
                    Polycab Distribution...
                  </h2>
                  <p className="text-[12px] text-gray-500">
                    Sold By: <span className="text-black">TrueBuy Mart</span>
                  </p>
                  <p className="text-[12px] text-gray-500">Unit: 50</p>
                </div>
              </div>
            </Link>
            {/* Price / Quantity / Total / Actions */}
            <div className="grid grid-cols-2 sm:flex items-center gap-4 sm:gap-6 w-full sm:w-auto text-sm">
              {/* Price */}
              <div className="text-center">
                <p className="font-semibold">Price</p>
                <p className="font-semibold">Rs. 2,500</p>
                <p className="text-[11px] line-through text-gray-400">
                  Rs. 2,600
                </p>
              </div>

              {/* Quantity Selector */}
              <div className="text-center">
                <p className="font-semibold">Quantity</p>
                <div className="flex items-center justify-center border border-gray-300 rounded px-2 mt-1">
                  <button className="text-red-500 text-lg font-medium p-1 cursor-pointer">
                    <MdRemove />
                  </button>
                  <span className="px-3 text-[14px]">1</span>
                  <button className="text-green-600 text-lg font-medium p-1 cursor-pointer">
                    <MdAdd />
                  </button>
                </div>
              </div>

              {/* Total */}
              <div className="text-center">
                <p className="font-semibold">Total</p>
                <p className="font-semibold">Rs. 2,500</p>
              </div>

              {/* Actions */}
              <div className="text-center sm:text-right space-y-1">
                <button className="cursor-pointer text-green-600 hover:underline block w-full sm:w-auto">
                  Save For Later
                </button>
                <button className="cursor-pointer text-red-500 hover:underline block w-full sm:w-auto">
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Cart Total Section */}
        <div className="w-full lg:max-w-sm">
          <div className="bg-[#F9F9F9] rounded-lg shadow-sm p-6 space-y-4">
            <h2 className="text-lg font-semibold">Cart Total</h2>
            <div className="text-sm space-y-2">
              <div className="flex justify-between">
                <span>Sub Total</span>
                <span>Rs. 2,500</span>
              </div>
              <div className="flex justify-between text-gray-500">
                <span>Shipping</span>
                <span>Cost at Checkout</span>
              </div>
              <div className="flex justify-between text-gray-500">
                <span>Tax</span>
                <span>Cost at Checkout</span>
              </div>
            </div>

            <div className="flex justify-between font-semibold text-lg pt-4 border-t">
              <span>Total</span>
              <span>Rs. 2,500</span>
            </div>

            <div
              onClick={() => {
                localStorage.removeItem('checkout_product');
                router.push("/checkout");
              }}
              className="cursor-pointer flex justify-center w-full cursor-pointe bg-[var(--base-color)] hover:bg-[var(--base-color-hover)] text-white py-2 rounded text-sm"
            >
              Proceed to Checkout
            </div>
            <Link href="/" className="flex justify-center w-full cursor-pointer border border-[var(--base-color)] text-red-[var(--base-color)] py-2 rounded text-sm hover:bg-gray-200">
              Return to Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
