/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        parchment: "#EAE6DF",
        void: "#08080A",
        crimson: {
          DEFAULT: "#FF1A1A",
          dark: "#8B0000",
          bright: "#FF3333",
          glow: "#FF0033",
        },
        obsidian: {
          900: "#0A0A0C",
          800: "#121216",
          700: "#1A1A20",
        },
      },
      fontFamily: {
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
        serif: ['Georgia', 'Cambria', '"Times New Roman"', 'serif'],
      },
    },
  },
  plugins: [],
};

