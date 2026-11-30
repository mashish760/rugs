"use client";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import 'react-toastify/dist/ReactToastify.css';
import { ToastContainer } from "react-toastify";
import { Provider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";
import { persistor, store } from "../src/redux_prog/store";
import Header from "../src/components/header";
import Footer from "../src/components/footer";
import { usePathname } from "next/navigation";
import { Loader_Comp } from "../src/utilities";
import { useEffect } from "react";
import { FaWhatsapp } from "react-icons/fa";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export default function Layout_Comp({ children }) {
  const pathname = usePathname();
  const noLayoutPaths = [];
  const hideLayout = noLayoutPaths.includes(pathname);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <Provider store={store}>
        <PersistGate loading={null} persistor={persistor}>
          <div
            className={`${geistSans.variable} ${geistMono.variable} antialiased show_scrollbar`}
          >
            {!hideLayout && <Header />}
            <Loader_Comp />
            {children}
            {!hideLayout && <Footer />}
            <a
              href="https://wa.me/919218014944"
              target="_blank"
              rel="noopener noreferrer"
              className="fixed bottom-8 left-8 w-14 h-14 bg-[#25D366] rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-shadow duration-300 hover:scale-110 transform transition-transform z-50"
              aria-label="Contact us on WhatsApp"
            >
              <FaWhatsapp className="w-7 h-7 text-white" fill="white" />
            </a>
          </div>
        </PersistGate>
      </Provider>
      <ToastContainer autoClose={2000} theme="colored" />
    </>
  );
}
