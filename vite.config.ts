import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  server: { port: 3000 },
  test: {
    environment: "jsdom",
    // Crea jsdom una vez por proceso en lugar de una por archivo.
    pool: "vmThreads",
    setupFiles: "./src/setupTests.ts",
    restoreMocks: true,
    unstubGlobals: true,
  },
});
