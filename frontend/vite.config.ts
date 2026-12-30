import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:4000",
        changeOrigin: true,
      },
    },
  },
  esbuild: {
    legalComments: "none",
    drop: ["debugger"],
  },
  build: {
    minify: "esbuild",
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules")) {
            if (id.includes("three") || id.includes("@react-three")) return "three-vendor";
            if (id.includes("xlsx")) return "xlsx-vendor";
            if (id.includes("firebase")) return "firebase-vendor";
            if (id.includes("framer-motion")) return "motion-vendor";
            if (id.includes("react-router") || id.includes("react-dom") || id.includes("/react/")) {
              return "react-vendor";
            }
          }
        },
      },
    },
  },
});
