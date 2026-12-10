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
        "parchment-muted": "#C8C2B8",
        "ink-muted": "#A8A29A",
        void: "#08080A",
        crimson: {
          DEFAULT: "#FF2A2A",
          text: "#FF4747",
          dark: "#8B1111",
          bright: "#FF4747",
          glow: "#FF2A2A",
        },
        obsidian: {
          900: "#0D0D11",
          800: "#111116",
          700: "#18181F",
        },
      },
      fontFamily: {
        serif: ['var(--font-display)', 'Georgia', 'serif'],
        sans: ['var(--font-body)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
    },
  },
  plugins: [],
};
