# 🚀 Start All ERP Modules

## 📋 Overview

Package.json telah diupdate untuk menjalankan **SEMUA modules sekaligus** dengan satu command. Ini akan start:

- 🏠 **Base-app (Shell)** → Port 5000
- ⚙️ **Control Panel** → Port 5001  
- 📦 **Inventory Module** → Port 5004
- 🏢 **CRM Module** → Port 5005
- 🏛️ **HR Module** → Port 5006
- 👥 **Employee Module** → Port 5007

---

## 🎯 Cara Menjalankan

### **Option 1: Using NPM Script (Recommended)**
```bash
# Install dependencies (jika belum)
npm run install:all

# Start semua modules sekaligus
npm run dev

# Atau explicitly
npm run dev:all
```

### **Option 2: Using Helper Script**
```bash
# Make script executable (sekali aja)
chmod +x start-all-modules.sh

# Run script
./start-all-modules.sh
```

### **Option 3: Minimal Mode (Hanya Shell + Control Panel)**
```bash
npm run dev:minimal
```

---

## 🖥️ Output yang Diharapkan

Ketika menjalankan `npm run dev`, Anda akan melihat output seperti ini:

```bash
[SHELL]      ✨ Base-app starting on http://localhost:5000
[CTRL-PANEL] ✨ Control Panel starting on http://localhost:5001
[INVENTORY]  ✨ Inventory Module starting on http://localhost:5004
[CRM]        ✨ CRM Module starting on http://localhost:5005
[HR]         ✨ HR Module starting on http://localhost:5006
[EMPLOYEE]   ✨ Employee Module starting on http://localhost:5007
```

**Color-coded prefixes** untuk mudah distinguish:
- 🔵 **[SHELL]** - Blue
- 🟢 **[CTRL-PANEL]** - Green  
- 🟡 **[INVENTORY]** - Yellow
- 🟣 **[CRM]** - Magenta
- 🔵 **[HR]** - Cyan
- 🔴 **[EMPLOYEE]** - Red

---

## 📊 Port Mapping

| Service | Port | URL | Status |
|---------|------|-----|--------|
| Base-app (Shell) | 5000 | http://localhost:5000 | Main entry point |
| Control Panel | 5001 | http://localhost:5001 | Already registered |
| Inventory Module | 5004 | http://localhost:5004 | Ready for registration |
| CRM Module | 5005 | http://localhost:5005 | Ready for registration |
| HR Module | 5006 | http://localhost:5006 | Ready for registration |
| Employee Module | 5007 | http://localhost:5007 | Ready for registration |

### **Check Ports:**
```bash
# Quick port check
npm run ports

# Or manually
lsof -i :5000-5007
```

---

## ✅ Verification Steps

### **1. Check All Services Started:**
```bash
# All services should respond
curl -I http://localhost:5000  # Base-app
curl -I http://localhost:5001  # Control Panel
curl -I http://localhost:5004  # Inventory
curl -I http://localhost:5005  # CRM  
curl -I http://localhost:5006  # HR
curl -I http://localhost:5007  # Employee
```

### **2. Check Base-app Dashboard:**
1. Open http://localhost:5000
2. Should see ERP Dashboard
3. Navigation should show "Control Panel" (already registered)

### **3. Check Individual Modules:**
- Visit each module URL directly
- Should see module-specific content
- Ready untuk di-register via web UI

---

## 🎯 Next Steps - Dynamic Registration

Setelah semua modules running, register mereka via web UI:

### **Manual Registration:**
1. Go to http://localhost:5000
2. Click **"Manage Modules"** in sidebar
3. Click **"Add Module"** button
4. Fill form dengan data module (refer to `PANDUAN_INPUT_MODULES_EXISTING.md`)

### **Auto-Discovery Registration:**
1. Go to http://localhost:5000 → "Manage Modules" → "Add Module"
2. Click **"Discovery"** tab
3. Click **"Discover Modules"**
4. Should find all running modules (ports 5004-5007)
5. Click **"Use This"** untuk auto-populate forms
6. Adjust routes dan register each module

---

## 🔧 Advanced Commands

### **Individual Module Control:**
```bash
# Start individual modules
npm run dev:shell       # Base-app only
npm run dev:inventory   # Inventory only  
npm run dev:crm         # CRM only
npm run dev:hr          # HR only
npm run dev:employee    # Employee only
npm run dev:control-panel # Control Panel only
```

### **Build All Modules:**
```bash
npm run build           # Build shell + modules
npm run build:shell     # Build shell only
npm run build:modules   # Build all modules only
```

### **Installation & Cleanup:**
```bash
npm run install:all     # Install all dependencies
npm run clean          # Clean all node_modules
```

---

## 🐛 Troubleshooting

### **Port Already in Use:**
```bash
# Find process using port
lsof -i :5000

# Kill process
kill -9 <PID>

# Or kill all node processes
pkill -f node
```

### **Module Not Starting:**
```bash
# Check individual module
cd modules/crm-module
pnpm install
pnpm dev

# Check dependencies
npm run install:all
```

### **Permission Errors:**
```bash
# Make scripts executable
chmod +x start-all-modules.sh
chmod +x run-tests.sh
```

### **Memory Issues:**
```bash
# Increase Node.js memory limit
export NODE_OPTIONS="--max-old-space-size=4096"
npm run dev
```

---

## 💡 Tips & Best Practices

### **Development Workflow:**
1. **Start all modules:** `npm run dev`
2. **Wait for startup:** All services to be ready (~30-60 seconds)
3. **Register modules:** Via web UI at http://localhost:5000
4. **Develop & test:** Hot reload works untuk semua modules
5. **Stop all:** Ctrl+C will stop all services

### **Performance Optimization:**
- **Start minimal:** Use `npm run dev:minimal` untuk development sederhana
- **Selective start:** Start individual modules yang dibutuhkan saja
- **Resource monitoring:** Monitor memory usage dengan banyak services

### **Team Collaboration:**
- **Consistent ports:** Semua team member pakai port mapping yang sama
- **Module independence:** Setiap module bisa dikembangkan secara terpisah
- **Shared configuration:** Port dan routing config terpusat

---

## 🎉 Success!

Setelah setup ini, Anda memiliki:
- ✅ **Complete ERP platform** dengan 6 services running
- ✅ **Dynamic module registration** system
- ✅ **Hot reload development** untuk semua modules  
- ✅ **Color-coded logging** untuk easy debugging
- ✅ **Automated startup scripts**

**🌐 Main Access Point:** http://localhost:5000

**📖 Happy Development!** 🚀