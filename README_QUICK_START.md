# 🚀 ERP Platform - Quick Start Guide

## Development Commands

### Start All Services (Recommended)
```bash
npm run dev
```
Menjalankan semua modul ERP:
- 🏠 **Shell App**: http://localhost:5000
- ⚙️ **Control Panel**: http://localhost:5001
- 🔧 **API Server**: http://localhost:3001
- 📦 **Inventory**: http://localhost:5004
- 👥 **CRM**: http://localhost:5005
- 👤 **HR**: http://localhost:5006
- 🧑‍💼 **Employee**: http://localhost:5007

### Start Minimal Setup
```bash
npm run dev:minimal
```
Menjalankan base app + control panel + API server (minimal untuk testing)

### Start Only Shell + API
```bash
npm run dev:with-api
```
Untuk development module baru - hanya shell app dan API server

### Check All Ports
```bash
npm run ports
```
Melihat semua port yang digunakan oleh platform

## 🆕 Module Persistence Feature

✅ **Fitur Baru**: Module yang ditambahkan secara dinamis sekarang **persisten**!

### API Server (Port 3001)
- Handles module configuration persistence
- Saves modules to `base-app/src/config/modules-config.json`
- Provides REST API for module management

### Dynamic Module Registration
1. Buka http://localhost:5000/admin/add-module
2. Tambahkan module baru (otomatis persist ke JSON file)
3. Refresh page - module tetap ada! 🎉

## 📋 Script Commands

### 🚀 Development
| Command | Description |
|---------|-------------|
| `npm run dev` | Start all modules + API server |
| `npm run dev:minimal` | Start base app + control panel + API |
| `npm run dev:with-api` | Start only shell + API server |
| `npm run dev:shell` | Start base app only |
| `npm run dev:api` | Start API server only |

### 🔍 Monitoring & Control
| Command | Description |
|---------|-------------|
| `npm run ports` | Show all platform ports |
| `npm run health` | Check API server health |
| `npm run status` | Show ports + health status |
| `npm run stop` | Stop all running services |

### 🛠️ Utilities
| Command | Description |
|---------|-------------|
| `npm run build` | Build all modules |
| `npm run install:all` | Install dependencies for all modules |
| `npm run clean` | Clean all node_modules |

## 🛠️ Development Tips

1. **Always start with API server** untuk module persistence
2. Use **Module Discovery** untuk auto-detect running modules
3. API server menyimpan konfigurasi ke file JSON otomatis
4. Module baru akan muncul di navigation menu tanpa restart

## 🔗 Important URLs

- **Main App**: http://localhost:5000
- **Add Modules**: http://localhost:5000/admin/add-module
- **API Health**: http://localhost:3001/health
- **Module Config**: http://localhost:3001/api/modules/config

---
✨ **Happy coding!** Module persistence is now working seamlessly.