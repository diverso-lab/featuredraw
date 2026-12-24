import { fileURLToPath } from "node:url";
import tailwindcss from "tailwindcss";
import { defineConfig } from "vite";
import appTailwind from "./tailwind.config";

const path = (file: string) => fileURLToPath(new URL(file, import.meta.url));

// Builds the plugin for the flamapy IDE: an ES module that takes React from the IDE and
// brings the rest, its styles included.
export default defineConfig({
  publicDir: false,
  resolve: {
    alias: [
      { find: /^\.\/storage$/, replacement: path("./src/plugin/storage.ts") },
      { find: "@", replacement: path("./src") },
    ],
  },
  define: { "process.env.NODE_ENV": '"production"' },
  esbuild: { jsx: "automatic" },
  css: {
    postcss: {
      plugins: [
        tailwindcss({
          ...appTailwind,
          // The IDE has its own base styles, and these must not reach the rest of its page.
          corePlugins: { preflight: false },
          important: ".featuredraw",
        }),
      ],
    },
  },
  build: {
    outDir: "dist-plugin",
    lib: { entry: path("./src/plugin/index.ts"), formats: ["es"], fileName: () => "featuredraw.js" },
    rollupOptions: {
      external: ["react", "react-dom", "react/jsx-runtime"],
      // Not every web server knows that .mjs is JavaScript.
      output: { chunkFileNames: "[name]-[hash].js" },
    },
  },
  preview: { cors: true },
});
