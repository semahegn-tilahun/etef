/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: { sans: ["Inter", "sans-serif"] },
      colors: {
        primary: {
          50: "#f0f6fd",
          100: "#e0eefc",
          200: "#b5d8fa",
          300: "#79b9f4",
          400: "#3b95eb",
          500: "#1676df",
          600: "#0b63c5",
          700: "#0952a5",
          800: "#074082",
          900: "#083265",
          950: "#061e3d",
        },
        cnBlue: {
          light: "#1676df",
          DEFAULT: "#0b63c5",
          dark: "#0952a5",
          navy: "#083265",
        },
        footer: "#083265",
      },
    },
  },
  plugins: [],
};
