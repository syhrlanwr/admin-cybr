import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss({
      content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
      theme: {
        extend: {
          colors: {
            "cyber-green": "#00ff41",
            "cyber-dark": "#0d0d0d",
            "cyber-red": "#ff0040",
            "cyber-blue": "#00ffff",
          },
          fontFamily: {
            mono: ["Fira Code", "Courier New", "monospace"],
          },
          animation: {
            "matrix-fall": "matrix-fall linear infinite",
            glitch: "glitch-1 0.3s infinite",
            scanlines: "scanlines 0.1s linear infinite",
            blink: "blink 1s infinite",
          },
        },
      },
      plugins: [],
    }),
  ],
});
