import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        civic: {
          ink: "#102334",
          slate: "#51606f",
          sand: "#f2ede4",
          mist: "#dce6ec",
          sea: "#0f766e",
          amber: "#b86b1a",
          rose: "#b3484a",
          pine: "#1f5f52",
        },
      },
      boxShadow: {
        panel: "0 20px 60px rgba(16, 35, 52, 0.08)",
      },
      borderRadius: {
        xl: "1.5rem",
      },
    },
  },
  plugins: [],
};

export default config;
