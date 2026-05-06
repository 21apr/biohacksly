/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "../../packages/shared/**/*.{ts,tsx}" // Чтобы стили работали и в общих компонентах
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}