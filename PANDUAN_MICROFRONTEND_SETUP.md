# 🏗️ Panduan Setup Microfrontend ERP

## 📖 Daftar Isi
1. [Pengenalan Arsitektur](#pengenalan-arsitektur)
2. [Struktur Proyek](#struktur-proyek)
3. [Base-App Configuration](#base-app-configuration)
4. [Microfrontend Module Configuration](#microfrontend-module-configuration)
5. [Cara Menjalankan Sistem](#cara-menjalankan-sistem)
6. [Cara Menambah Modul Baru](#cara-menambah-modul-baru)
7. [Advanced Configuration](#advanced-configuration)
8. [Troubleshooting](#troubleshooting)

---

## 🎯 Pengenalan Arsitektur

Sistem ini menggunakan **Microfrontend Architecture** dengan pola **Shell Application** yang memungkinkan:

- ✅ **Independent Development** - Setiap modul dapat dikembangkan secara terpisah
- ✅ **Independent Deployment** - Deploy modul tanpa mengganggu yang lain
- ✅ **Technology Diversity** - Setiap modul bisa pakai tech stack berbeda
- ✅ **Team Autonomy** - Tim dapat bekerja secara independen
- ✅ **Dynamic Loading** - Modul dimuat secara runtime

### 🏭 Komponen Utama:

```mermaid
graph TD
    A[Base-App :5000] --> B[control-panel :5001]
    A --> C[employee-module :5002]
    A --> D[crm-module :5003]
    A --> E[hr-module :5004]
    A --> F[inventory-module :5005]
    
    A --> SDK[Shared SDK]
    A --> Tokens[Design Tokens]
    A --> Registry[Module Registry]
```

---

## 📁 Struktur Proyek

```
testProduct/
├── base-app/                     # Shell Application (Port 5000)
│   ├── src/
│   │   ├── config/
│   │   │   └── modules-config.json    # ⚙️ Konfigurasi semua modul
│   │   ├── core/
│   │   │   ├── module-config/         # 🎛️ Module config manager
│   │   │   └── module-registry/       # 📦 Module registry
│   │   ├── shared/
│   │   │   ├── sdk/                   # 🛠️ Platform SDK
│   │   │   └── design-tokens/         # 🎨 Design system
│   │   ├── components/
│   │   │   └── dynamic/
│   │   │       └── DynamicModulePage.jsx  # 🔄 Dynamic loader
│   │   └── routes/
│   │       └── AppRoutes.jsx          # 🚏 Main routing
│   └── vite.config.js                 # ⚡ Vite + Federation config
│
├── modules/                      # Microfrontend Modules
│   ├── control-panel/           # Port 5001
│   ├── employee-module/         # Port 5002
│   ├── crm-module/              # Port 5003
│   ├── hr-module/               # Port 5004
│   └── inventory-module/        # Port 5005
│
└── package.json                 # Root workspace config
```

---

## ⚙️ Base-App Configuration

### 1. **Module Configuration** (`base-app/src/config/modules-config.json`)

Ini adalah **jantung** sistem yang mendefinisikan semua modul:

```json
{
  "modules": [
    {
      "id": "control-panel",                           // ID unik modul
      "name": "ERP Control Panel",                     // Display name
      "version": "2.0.0",                              // Versi modul
      "port": 5001,                                    // Port modul
      "baseUrl": "http://localhost:5001",              // Base URL
      "routes": [                                      // Routes yang disediakan
        {
          "path": "/control-panel",                    // URL path
          "name": "Control Panel",                     // Menu name
          "icon": "Settings",                          // Icon (Lucide React)
          "description": "System administration"       // Description
        },
        {
          "path": "/control-panel/tenants",
          "name": "Tenants", 
          "icon": "Building",
          "description": "Tenant management"
        }
      ],
      "menuGroup": "Administration",                   // Group di navigation
      "status": "active",                              // Status: active/inactive
      "remoteEntry": "http://localhost:5001/assets/remoteEntry.js", // Federation entry
      "exposedComponents": {                           // Components yang di-expose
        "./control-panel": "./src/pages/ControlPanelDashboard"
      }
    }
  ]
}
```

### 2. **Vite Federation Config** (`base-app/vite.config.js`)

```javascript
import federation from "@originjs/vite-plugin-federation";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    federation({
      name: "erp-shell",                    // Nama shell application
      remotes: {
        // Dynamic remotes - loaded at runtime via iframe
      },
      exposes: {                            // Services yang di-share ke modules
        "./sdk": "./src/shared/sdk/index.js",
        "./design-tokens": "./src/shared/design-tokens/index.js", 
        "./module-registry": "./src/core/module-registry/index.js"
      },
      shared: [                             // Dependencies yang di-share
        "react",
        "react-dom", 
        "react-router",
        "react-redux",
        "@reduxjs/toolkit",
        "zod"
      ]
    })
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "@shared": path.resolve(__dirname, "./src/shared"),
      "@core": path.resolve(__dirname, "./src/core")
    }
  }
});
```

### 3. **Module Config Manager** (`base-app/src/core/module-config/index.js`)

Kelas yang mengelola konfigurasi dan lifecycle modul:

```javascript
export class ModuleConfigManager {
  constructor() {
    this.modules = new Map();      // Menyimpan config modul
    this.routes = new Map();       // Menyimpan mapping routes
    this.menuGroups = new Map();   // Menyimpan grouping menu
  }

  // Core Methods:
  getAllModules()                  // Get semua modul aktif
  getModule(moduleId)              // Get modul by ID
  getRoute(path)                   // Get config route by path
  getMenuStructure()               // Generate struktur menu
  addModule(moduleConfig)          // Tambah modul secara dynamic
  removeModule(moduleId)           // Hapus modul
  updateModuleStatus(moduleId, status) // Update status modul
}
```

### 4. **Dynamic Module Loader** (`base-app/src/components/dynamic/DynamicModulePage.jsx`)

Component yang bertanggung jawab me-load modul secara dynamic:

```javascript
const DynamicModulePage = () => {
  const location = useLocation();
  const currentPath = location.pathname;
  
  // 1. Cari modul berdasarkan current path
  const moduleRoute = useMemo(() => {
    return moduleConfigManager.getRoute(currentPath);
  }, [currentPath]);

  // 2. Get module config
  const moduleConfig = moduleRoute?.moduleConfig;
  
  // 3. Load modul via iframe
  const iframeUrl = moduleConfigManager.getModuleIframeUrl(moduleConfig.id);
  
  return (
    <iframe
      src={iframeUrl}                    // http://localhost:5001
      data-module-id={moduleConfig.id}
      onLoad={handleIframeLoad}
      style={{ height: 'calc(100vh - 100px)' }}
      sandbox="allow-scripts allow-same-origin allow-forms"
    />
  );
};
```

### 5. **Shared Platform SDK** (`base-app/src/shared/sdk/index.js`)

SDK yang dapat digunakan oleh semua modul:

```javascript
export const platformSDK = {
  logger: {
    info: (message, data) => {},
    error: (message, error) => {},
    warn: (message, data) => {},
    createModuleLogger: (moduleName) => ({})
  },
  
  events: {
    emit: (eventName, data) => {},
    on: (eventName, callback) => {},
    off: (eventName, callback) => {}
  },
  
  storage: {
    get: (key) => {},
    set: (key, value) => {},
    remove: (key) => {},
    clear: () => {}
  },
  
  http: {
    get: (url, config) => {},
    post: (url, data, config) => {},
    put: (url, data, config) => {},
    delete: (url, config) => {}
  },
  
  auth: {
    login: (credentials) => {},
    logout: () => {},
    getCurrentUser: () => {},
    isAuthenticated: () => {}
  }
};
```

---

## 🧩 Microfrontend Module Configuration

### 1. **Vite Federation Config** (Module)

Contoh untuk `modules/control-panel/vite.config.js`:

```javascript
import federation from "@originjs/vite-plugin-federation";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    federation({
      name: "control-panel",              // Nama modul (harus match dengan config)
      filename: "remoteEntry.js",         // Entry file untuk federation
      exposes: {                          // Components yang di-expose
        "./control-panel": "./src/pages/ControlPanelDashboard",
        "./tenants": "./src/pages/TenantsPage",
        "./modules": "./src/pages/ModulesPage",
        "./settings": "./src/pages/SettingsPage"
      },
      shared: [                           // Dependencies yang di-share dengan shell
        "react",
        "react-dom",
        "react-router", 
        "react-redux",
        "@reduxjs/toolkit",
        "zod"
      ]
    })
  ],
  build: {
    target: "esnext",
    cssCodeSplit: false,                  // Important: Keep CSS in single file
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          forms: ['react-hook-form', 'zod']
        }
      }
    }
  }
});
```

### 2. **Package.json Scripts** (Module)

```json
{
  "name": "control-panel-module",
  "scripts": {
    "dev": "vite --port 5001 --host",     // Important: Set correct port
    "build": "vite build", 
    "preview": "vite preview --port 5001 --host"
  },
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  }
}
```

### 3. **Module Entry Point** (`modules/control-panel/src/main.jsx`)

```javascript
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

// Standalone mode (untuk development)
if (!window.__POWERED_BY_QIANKUN__) {
  const root = ReactDOM.createRoot(document.getElementById('root'));
  root.render(<App />);
}

// Export untuk module federation
export default App;
```

---

## 🚀 Cara Menjalankan Sistem

### 1. **Prerequisites**

```bash
# Install dependencies
npm install
# atau
pnpm install

# Install dependencies untuk base-app
cd base-app && pnpm install

# Install dependencies untuk setiap modul
cd modules/control-panel && pnpm install
cd modules/employee-module && pnpm install
# dst...
```

### 2. **Development Mode**

#### **Option A: Manual Start (Recommended)**

```bash
# Terminal 1: Start base-app (shell)
cd base-app
pnpm dev
# ✅ Shell running on http://localhost:5000

# Terminal 2: Start control-panel module
cd modules/control-panel  
pnpm dev
# ✅ Control Panel running on http://localhost:5001

# Terminal 3: Start employee module
cd modules/employee-module
pnpm dev  
# ✅ Employee Module running on http://localhost:5002

# dst untuk modul lainnya...
```

#### **Option B: Using Scripts (Root)**

```bash
# Dari root directory
npm run dev:all        # Start semua services
npm run dev:base       # Start base-app saja
npm run dev:modules    # Start semua modules
```

### 3. **Production Mode**

```bash
# Build semua
npm run build:all

# Build base-app
cd base-app && npm run build

# Build modules
cd modules/control-panel && npm run build
```

### 4. **Verification**

1. **Base-app**: http://localhost:5000
2. **Control Panel**: http://localhost:5001 
3. **Employee Module**: http://localhost:5002
4. **Check Navigation**: Menu harus muncul di base-app
5. **Check Module Loading**: Klik menu harus load modul di iframe

---

## ➕ Cara Menambah Modul Baru

### Step 1: **Buat Module Directory**

```bash
mkdir modules/new-module
cd modules/new-module
```

### Step 2: **Setup Package.json**

```json
{
  "name": "new-module",
  "version": "1.0.0",
  "scripts": {
    "dev": "vite --port 5006 --host",      // Port baru!
    "build": "vite build",
    "preview": "vite preview --port 5006 --host"
  },
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "react-router": "^6.0.0"
  },
  "devDependencies": {
    "@vitejs/plugin-react-swc": "^3.5.0",
    "vite": "^5.0.0",
    "@originjs/vite-plugin-federation": "^1.3.0"
  }
}
```

### Step 3: **Setup Vite Config**

`modules/new-module/vite.config.js`:

```javascript
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import federation from "@originjs/vite-plugin-federation";

export default defineConfig({
  plugins: [
    react(),
    federation({
      name: "new-module",                  // Nama module
      filename: "remoteEntry.js",
      exposes: {
        "./main": "./src/pages/MainPage"   // Component utama
      },
      shared: ["react", "react-dom"]
    })
  ]
});
```

### Step 4: **Create Module Structure**

```
modules/new-module/
├── index.html
├── src/
│   ├── main.jsx              # Entry point
│   ├── App.jsx               # App component
│   └── pages/
│       └── MainPage.jsx      # Main page component
├── package.json
└── vite.config.js
```

### Step 5: **Update Base-App Config**

Edit `base-app/src/config/modules-config.json`:

```json
{
  "modules": [
    // ... existing modules
    {
      "id": "new-module",
      "name": "New Module",
      "version": "1.0.0", 
      "port": 5006,                                    // Port baru
      "baseUrl": "http://localhost:5006",
      "routes": [
        {
          "path": "/new-module",
          "name": "New Module",
          "icon": "Package",                           // Lucide icon name
          "description": "New module description"
        }
      ],
      "menuGroup": "Custom",                           // Group di navigation
      "status": "active",
      "remoteEntry": "http://localhost:5006/assets/remoteEntry.js",
      "exposedComponents": {
        "./main": "./src/pages/MainPage"
      }
    }
  ]
}
```

### Step 6: **Test Module**

```bash
# Start new module
cd modules/new-module
pnpm install
pnpm dev

# Check if accessible:
# 1. http://localhost:5006 (standalone)
# 2. http://localhost:5000 (via base-app menu)
```

---

## 🔧 Advanced Configuration

### 1. **Dynamic Module Registration**

Sistem mendukung pendaftaran modul secara runtime:

```javascript
// Dari base-app atau module lain
import { moduleConfigManager } from '@core/module-config';

// Tambah modul baru
const newModule = {
  id: 'runtime-module',
  name: 'Runtime Module', 
  port: 5007,
  routes: [{ path: '/runtime', name: 'Runtime' }],
  status: 'active'
};

moduleConfigManager.addModule(newModule);
```

### 2. **Cross-Module Communication**

Menggunakan Platform SDK Event Bus:

```javascript
// Module A: Emit event
platformSDK.events.emit('user:updated', { userId: 123, name: 'John' });

// Module B: Listen event
platformSDK.events.on('user:updated', (userData) => {
  console.log('User updated:', userData);
});
```

### 3. **Shared State Management**

```javascript
// Base-app: Setup shared Redux store
const store = configureStore({
  reducer: {
    shared: sharedReducer,
    modules: moduleReducer
  }
});

// Module: Access shared state
import { useSelector } from 'react-redux';

const moduleData = useSelector(state => state.shared.moduleData);
```

### 4. **Environment Configuration**

```javascript
// vite.config.js - Environment-based config
const config = {
  development: {
    baseUrl: 'http://localhost',
    federation: { 
      shared: { react: { singleton: true } }
    }
  },
  production: {
    baseUrl: 'https://your-domain.com',
    federation: {
      shared: { react: { singleton: true, requiredVersion: "^18.0.0" } }
    }
  }
};
```

---

## 🐛 Troubleshooting

### ❌ **Module Tidak Muncul di Menu**

**Kemungkinan Penyebab:**
1. Status module `"inactive"` di config
2. Port module tidak berjalan
3. Path atau config salah

**Solusi:**
```bash
# 1. Check status di modules-config.json
"status": "active"   # Pastikan active

# 2. Check port module berjalan
lsof -i :5001       # Check port 5001

# 3. Check logs di browser console
# 4. Restart base-app setelah config change
```

### ❌ **Module Tidak Load (Blank Iframe)**

**Kemungkinan Penyebab:**
1. CORS issues
2. Module server tidak running
3. Build configuration salah

**Solusi:**
```bash
# 1. Check module server
curl http://localhost:5001

# 2. Add CORS headers di vite.config.js
server: {
  cors: true,
  headers: {
    "Access-Control-Allow-Origin": "*"
  }
}

# 3. Check browser console untuk error details
```

### ❌ **Shared Dependencies Conflict**

**Solusi:**
```javascript
// vite.config.js - Explicit version matching
shared: {
  react: { 
    singleton: true, 
    requiredVersion: "^18.0.0" 
  },
  "react-dom": { 
    singleton: true, 
    requiredVersion: "^18.0.0" 
  }
}
```

### ❌ **Port Already in Use**

```bash
# Find dan kill process di port
lsof -ti:5001 | xargs kill -9

# Atau gunakan port lain di package.json
"dev": "vite --port 5007 --host"
```

---

## 📝 Checklist Development

### ✅ **Before Development**
- [ ] All modules running on correct ports
- [ ] Base-app dapat akses semua modules
- [ ] Navigation menu showing all modules
- [ ] No console errors

### ✅ **Adding New Module**
- [ ] Port configuration unique
- [ ] Module config added to modules-config.json  
- [ ] Vite federation config setup correctly
- [ ] Module exposes correct components
- [ ] Module accessible via base-app menu
- [ ] No conflicts dengan existing modules

### ✅ **Before Deployment**
- [ ] All modules build successfully
- [ ] Production URLs configured
- [ ] CORS setup correctly
- [ ] Performance testing done
- [ ] All routes working in production

---

## 🎯 Best Practices

1. **Port Management**: Gunakan port range 5001-5099 untuk modules
2. **Naming Convention**: Module ID harus kebab-case dan unique  
3. **Icon Consistency**: Gunakan Lucide React icons yang konsisten
4. **Error Handling**: Implement proper error boundaries
5. **Logging**: Gunakan platformSDK.logger untuk centralized logging
6. **Performance**: Lazy load components dan optimize bundle size
7. **Testing**: Test setiap module standalone dan integrated
8. **Documentation**: Update dokumentasi setelah menambah module

---

## 📚 Resources

- [Module Federation Documentation](https://webpack.js.org/concepts/module-federation/)
- [Vite Plugin Federation](https://github.com/originjs/vite-plugin-federation)
- [Microfrontend Patterns](https://martinfowler.com/articles/micro-frontends.html)
- [Platform SDK API Documentation](./SDK_DOCUMENTATION.md)

---

**🚀 Happy Coding dengan Microfrontend ERP!**