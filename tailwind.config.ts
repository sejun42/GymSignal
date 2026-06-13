import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#171717",
        "lift-green": "#18a058",
        "lift-red": "#e5484d",
        "lift-blue": "#2563eb"
      },
      boxShadow: {
        feed: "0 10px 30px rgba(24, 24, 27, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;
