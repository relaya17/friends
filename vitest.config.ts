import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "jsdom",
    include: [
      "apps/**/*.test.{ts,tsx}",
      "packages/**/*.test.{ts,tsx}",
      "tests/**/*.test.{ts,tsx}"
    ],
    setupFiles: ["./tests/setup.ts"],
    clearMocks: true,
    restoreMocks: true
  }
});
