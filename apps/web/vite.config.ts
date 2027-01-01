import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";
import { vendorCodeSplitting } from "../../scripts/vite/vendor-code-splitting.mjs";

export default defineConfig({
  envDir: resolve(import.meta.dirname, "../.."),
  plugins: [react()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: vendorCodeSplitting
      }
    }
  },
  server: {
    port: 5173,
    strictPort: true,
    proxy: {
      "/api": {
        target: "http://127.0.0.1:3001",
        changeOrigin: true
      }
    }
  }
});
