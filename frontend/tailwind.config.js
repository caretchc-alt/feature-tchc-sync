/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#0756A5",
          dark: "#064B9B",
          hover: "#03437F",
        },
        navy: "#0A1F33",
        cream: "#F5F3EC",
        pale: "#EAF2F8",
        healing: {
          DEFAULT: "#2E7D5B",
          hover: "#256B4D",
          soft: "#E7F0EA",
        },
        ink: "#10243C",
        body: "#475569",
        line: "#E2E8F0",
      },
      fontFamily: {
        serif: ["var(--font-fraunces)", "Georgia", "Cambria", "serif"],
        sans: ["var(--font-plex)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      boxShadow: {
        cta: "0 1px 2px rgba(0,0,0,0.06)",
        card: "0 1px 2px rgba(16,36,60,0.05), 0 8px 24px rgba(16,36,60,0.06)",
      },
    },
  },
  plugins: [],
};
