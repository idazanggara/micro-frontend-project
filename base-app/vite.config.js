import path from "path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import tailwindcss from "@tailwindcss/vite";
import federation from "@originjs/vite-plugin-federation";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    federation({
      name: "erp-shell",
      remotes: {
        // Dynamic remotes will be loaded at runtime via iframe for development
      },
      exposes: {
        "./sdk": "./src/shared/sdk/index.js",
        "./design-tokens": "./src/shared/design-tokens/index.js",
        "./module-registry": "./src/core/module-registry/index.js",
      },
      shared: [
        "react",
        "react-dom",
        "react-router",
        "react-redux",
        "@reduxjs/toolkit",
        "zod",
      ],
    }),
  ],
  build: {
    modulePreload: true,
    target: "esnext",
    minify: "terser",
    cssCodeSplit: false,
    rollupOptions: {
      output: {
        // Optimized chunking strategy
        manualChunks: (id) => {
          if (id.includes('node_modules')) {
            if (id.includes('react')) return 'react-vendor';
            if (id.includes('@reduxjs')) return 'redux-vendor';
            if (id.includes('lucide')) return 'icons-vendor';
            return 'vendor';
          }
          if (id.includes('src/shared')) return 'shared';
          if (id.includes('src/core')) return 'core';
        },
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "@shared": path.resolve(__dirname, "./src/shared"),
      "@core": path.resolve(__dirname, "./src/core"),
    },
  },
});