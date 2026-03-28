import path from "node:path";
import { defineConfig } from "vite";

export default defineConfig({
  root: path.resolve(__dirname),
  resolve: {},
  server: {
    open: true,
    port: 3200,
  },
});
