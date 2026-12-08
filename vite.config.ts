import { defineConfig } from "vite";
import vinext from "vinext";

// Builds a Node server that `vinext start` serves (Docker / Dokploy).
export default defineConfig({
  plugins: [vinext()],
});
