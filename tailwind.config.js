/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          green:  "#2E7D32",
          orange: "#F57C00",
          bg:     "#FAFAF7",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      borderRadius: {
        card: "12px",
      },
    },
  },
  plugins: [require("daisyui")],
  daisyui: {
    themes: [
      {
        anndaan: {
          primary:   "#2E7D32",
          secondary: "#F57C00",
          accent:    "#F57C00",
          neutral:   "#374151",
          "base-100": "#FAFAF7",
          "base-200": "#F3F4F0",
          "base-300": "#E5E7EB",
          info:      "#3B82F6",
          success:   "#22C55E",
          warning:   "#F59E0B",
          error:     "#EF4444",
        },
      },
    ],
  },
};
