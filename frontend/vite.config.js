import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Vite config with proxy to backend API for dev
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:5000",
        changeOrigin: true
      }
    }
  }
});


