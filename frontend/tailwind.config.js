/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        bg: "#0D1117",
        panel: "#151B23",
        panel2: "#1B222C",
        line: "rgba(255,255,255,0.07)",
        amber: "#F0A868",
        teal: "#3ABAB4",
        muted: "#8A93A3",
      },
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        body: ["'Inter'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      borderRadius: {
        xl2: "16px",
      },
    },
  },
  plugins: [],
};
