/** @type {import('tailwindcss').Config} */
module.exports = {
  plugins: [require("tailwind-scrollbar")],
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        lato: ["Lato", "sans-serif"],
      },
      scrollbar: ["rounded"],
      colors: {
        blackPri: "#0F1419",
        blackSec: "#718096",
        primary: "var(--color-primary)",
        greyPri: "var(--color-greyPri)",
        lightBlue: "var(--color-lightBlue)",
        darkBlue: "var(--color-darkBlue)",
        base: "var(--color-base)",
        textPri: "var(--color-text)",
        textSec: "var(--color-secText)",
        grey100: "var(--color-grey100)",
        grey200: "var(--color-grey200)",
        grey300: "var(--color-grey300)",
        grey400: "var(--color-grey400)",
        grey500: "var(--color-grey500)",
        grey600: "var(--color-grey600)",
        border: "var(--color-border)",
        red: "#EB5757",
        green: "#31690E",
      },
      screens: {
        xs: "480px", // Example custom breakpoint
      },
    },
  },
};
