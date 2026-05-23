import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
    "./hooks/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        surface: "#F9FAFB",
        border: "#E5E7EB",
        "text-primary": "#0F1117",
        "text-secondary": "#374151",
        "text-muted": "#6B7280",
        "accent-blue": "#1A56DB",
        "success-green": "#059669",
        "warning-orange": "#D97706",
        "danger-red": "#DC2626",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      borderRadius: {
        standard: "8px",
        card: "12px",
      },
    },
  },
  plugins: [require("@tailwindcss/typography")],
};

export default config;
