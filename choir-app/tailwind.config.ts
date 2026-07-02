import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        parchment: {
          DEFAULT: "#F6F1E6",
          dark: "#EDE4CF",
        },
        ink: {
          DEFAULT: "#2B1420",
          light: "#3D1E2D",
          50: "#F4EEEF",
        },
        gold: {
          DEFAULT: "#B8923F",
          light: "#D4B565",
          dark: "#8F6E2C",
        },
        sage: {
          DEFAULT: "#4F7268",
          light: "#6F9086",
          50: "#EEF3F1",
        },
        rose: {
          DEFAULT: "#B15060",
          light: "#C97786",
          50: "#F8ECEE",
        },
      },
      fontFamily: {
        display: ["var(--font-fraunces)", "Georgia", "serif"],
        body: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      backgroundImage: {
        "staff-lines":
          "repeating-linear-gradient(to bottom, transparent, transparent 7px, rgba(43,20,32,0.08) 7px, rgba(43,20,32,0.08) 8px)",
      },
    },
  },
  plugins: [],
};
export default config;
