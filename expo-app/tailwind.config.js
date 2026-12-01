/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#EEF6FF",
          100: "#D9EBFF",
          200: "#BCDBFF",
          300: "#8EC4FF",
          400: "#59A3FF",
          500: "#2E7CF6",
          600: "#1D5FE8",
          700: "#174AD4",
          800: "#193DAC",
          900: "#1A3787",
          950: "#132353",
        },
        surface: {
          light: "#F8FAFC",
          "light-card": "#FFFFFF",
          "light-muted": "#F1F5F9",
          dark: "#090D16",
          "dark-card": "#111827",
          "dark-muted": "#1E293B",
        },
      },
      borderRadius: {
        "2xl": "16px",
        "3xl": "24px",
      },
    },
  },
  plugins: [],
};
