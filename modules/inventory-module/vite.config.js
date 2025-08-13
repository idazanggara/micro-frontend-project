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
      name: "inventory-module",
      filename: "remoteEntry.js",
      exposes: {
        "./inventory": "./src/pages/InventoryDashboard",
        "./products": "./src/pages/ProductsPage",
        "./stock": "./src/pages/StockPage",
        "./suppliers": "./src/pages/SuppliersPage"
      },
      shared: [
        "react",
        "react-dom",
        "react-router",
        "zod",
        "react-hook-form"
      ]
    })
  ],
  build: {
    modulePreload: false,
    target: "esnext",
    minify: "esbuild",
    cssCodeSplit: false,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          charts: ['recharts']
        }
      }
    }
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});