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
      name: "control-panel",
      filename: "remoteEntry.js",
      exposes: {
        "./control-panel": "./src/pages/ControlPanelDashboard",
        "./tenants": "./src/pages/TenantsPage",
        "./contracts": "./src/pages/ContractsPage", 
        "./modules": "./src/pages/ModulesPage",
        "./settings": "./src/pages/SettingsPage",
        "./users": "./src/pages/UsersPage",
        "./logs": "./src/pages/LogsPage",
        "./reports": "./src/pages/ReportsPage"
      },
      shared: [
        "react",
        "react-dom",
        "react-router",
        "react-redux",
        "@reduxjs/toolkit",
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
          charts: ['recharts'],
          forms: ['react-hook-form', 'zod']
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