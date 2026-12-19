/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'amaranth': '#e9a2b2',
        'periwinkle': '#b4b5df',
        'jordy-blue': '#92c1e9',
      },
    },
  },
  plugins: [],
}
