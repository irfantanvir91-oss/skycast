import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base: "./" lets the same build work on GitHub Pages, Netlify or any sub-folder
export default defineConfig({
  plugins: [react()],
  base: "./",
});
