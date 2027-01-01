import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { vendorCodeSplitting } from "../../scripts/vite/vendor-code-splitting.mjs";

export default defineConfig({
  base: "/parents/",
  envDir: "../../",
  plugins: [react()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: vendorCodeSplitting
      }
    }
  },
  server: {
    host: "127.0.0.1",
    port: 5174,
    strictPort: true,
    proxy: {
      "/api": {
        target: "http://127.0.0.1:3001",
        changeOrigin: true
      }
    }
  }
});
