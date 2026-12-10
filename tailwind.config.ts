import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "var(--c-bg)",
        electric: "var(--c-primary)",
        royal: "var(--c-accent)",
      },
      fontFamily: {
        display: ["var(--f-display)", "Impact", "sans-serif"],
        body: ["var(--f-body)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
