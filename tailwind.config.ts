import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Cormorant Garamond"', '"Iowan Old Style"', '"Palatino Linotype"', 'serif'],
        body: ['Manrope', '"Avenir Next"', '"Segoe UI"', 'sans-serif'],
      },
      boxShadow: {
        aurora:
          "0 0 0 1px rgba(255,255,255,0.08), 0 20px 80px rgba(7, 10, 24, 0.55)",
      },
      backgroundImage: {
        "grid-radial":
          "radial-gradient(circle at center, rgba(255,255,255,0.08) 0 1px, transparent 1px 100%)",
      },
      animation: {
        float: "float 10s ease-in-out infinite",
        glow: "glow 6s ease-in-out infinite",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translate3d(0, 0, 0)" },
          "50%": { transform: "translate3d(0, -12px, 0)" },
        },
        glow: {
          "0%, 100%": { opacity: "0.55" },
          "50%": { opacity: "0.95" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
