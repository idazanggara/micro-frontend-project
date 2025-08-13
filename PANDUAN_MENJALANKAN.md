# 🚀 PANDUAN LENGKAP MENJALANKAN ERP MICROFRONTEND PROJECT

## 📋 Yang Harus Diketahui Dulu

**Project ini adalah sistem ERP berbasis Microfrontend** yang terdiri dari:
- 1 **Shell Application** (aplikasi utama)  
- 4 **Modul Mikrofrontend** (inventory, CRM, HR, control-panel)

Setiap aplikasi berjalan di **port berbeda** dan berkomunikasi satu sama lain.

---

## 🛠️ Persyaratan Sistem

Pastikan sudah terinstall:
- **Node.js** versi 18 atau lebih baru
- **pnpm** (package manager) - `npm install -g pnpm`
- **Terminal/Command Line**

---

## 🗂️ Struktur Project

```
testProduct/                          ← Root Project
├── base-app/                         ← Shell Application (Port 5000)
│   ├── src/                          ← Kode utama shell
│   └── package.json                  ← Dependencies shell
├── modules/                          ← Folder semua modul
│   ├── inventory-module/             ← Modul Inventory (Port 5004)
│   ├── crm-module/                   ← Modul CRM (Port 5005)  
│   ├── hr-module/                    ← Modul HR (Port 5006)
│   └── control-panel/                ← Modul Control Panel (Port 5001)
├── package.json                      ← Root scripts untuk all apps
└── README.md                         ← Dokumentasi teknis
```

---

## 🚀 CARA MENJALANKAN PROJECT

### ⚠️ PENTING: Buka 5 Terminal/Command Line

Karena ada 5 aplikasi yang harus berjalan bersamaan, buka **5 tab terminal** atau **5 window terminal**.

---

### 🎯 LANGKAH 1: Jalankan Semua Aplikasi Sekaligus (RECOMMENDED)

```bash
# Masuk ke folder utama project
cd /Users/idazanggara/Lumoshive/fe/rnd/testProduct

# Install dependencies semua aplikasi
npm install

# Jalankan semua aplikasi bersamaan
npm run dev
```

✅ **Hasilnya:** Semua 5 aplikasi berjalan bersamaan!

### 🎯 LANGKAH ALTERNATIF: Jalankan Manual Satu Per Satu

Jika ingin jalankan manual atau ada error, gunakan cara ini:

#### Shell Application (Terminal 1)

```bash
# Masuk ke folder shell application
cd /Users/idazanggara/Lumoshive/fe/rnd/testProduct/base-app

# Install dependencies
npm install

# Jalankan shell application  
npm run dev
```

✅ **Hasilnya:** Shell app berjalan di **http://localhost:5000**

---

### 📦 LANGKAH 2: Jalankan Inventory Module (Terminal 2)

```bash
# Masuk ke folder inventory module
cd /Users/idazanggara/Lumoshive/fe/rnd/testProduct/modules/inventory-module

# Install dependencies
pnpm install

# Jalankan inventory module
pnpm dev
```

✅ **Hasilnya:** Inventory module berjalan di **http://localhost:5004**

---

### 👥 LANGKAH 3: Jalankan CRM Module (Terminal 3)

```bash
# Masuk ke folder CRM module
cd /Users/idazanggara/Lumoshive/fe/rnd/testProduct/modules/crm-module

# Install dependencies
pnpm install

# Jalankan CRM module
pnpm dev
```

✅ **Hasilnya:** CRM module berjalan di **http://localhost:5005**

---

### 🧑‍💼 LANGKAH 4: Jalankan HR Module (Terminal 4)

```bash
# Masuk ke folder HR module
cd /Users/idazanggara/Lumoshive/fe/rnd/testProduct/modules/hr-module

# Install dependencies
pnpm install

# Jalankan HR module
pnpm dev
```

✅ **Hasilnya:** HR module berjalan di **http://localhost:5006**

---

### ⚙️ LANGKAH 5: Jalankan Control Panel Module (Terminal 5)

```bash
# Masuk ke folder control panel module
cd /Users/idazanggara/Lumoshive/fe/rnd/testProduct/modules/control-panel

# Install dependencies
pnpm install

# Jalankan control panel module
pnpm dev
```

✅ **Hasilnya:** Control Panel module berjalan di **http://localhost:5001**

---

## ✅ Cek Semua Aplikasi Berjalan

Pastikan di semua terminal muncul pesan seperti ini:

```
  VITE v6.3.5  ready in XXXXms

  ➜  Local:   http://localhost:XXXX/
  ➜  Network: use --host to expose
```

**Port yang harus berjalan:**
- ✅ Shell App: http://localhost:5000
- ✅ Inventory: http://localhost:5004  
- ✅ CRM: http://localhost:5005
- ✅ HR: http://localhost:5006
- ✅ Control Panel: http://localhost:5001

---

## 🌐 Cara Mengakses Aplikasi

### 1. **Buka Browser**
Buka browser (Chrome, Firefox, Safari, dll) dan pergi ke:
**http://localhost:5000**

### 2. **Login ke Sistem**  
- Masukkan **email apa saja** (contoh: admin@example.com)
- Password bisa **apa saja** (ini mock authentication)
- Klik **Login**

### 3. **Registrasi Modul-Modul**
Setelah login, klik **"Admin > Modules"** lalu **"Add Module"** dan daftarkan:

**📦 Inventory Module:**
```
Module ID: inventory-module
Name: Inventory Management  
Version: 1.2.0
Remote Entry: http://localhost:5004/assets/remoteEntry.js
Routes: /inventory, /products, /stock
Status: active
```

**👥 CRM Module:**
```
Module ID: crm-module
Name: Customer Relations
Version: 1.1.0
Remote Entry: http://localhost:5005/assets/remoteEntry.js  
Routes: /crm, /customers, /leads
Status: active
```

**🧑‍💼 HR Module:**
```
Module ID: hr-module
Name: Human Resources
Version: 1.0.5
Remote Entry: http://localhost:5006/assets/remoteEntry.js
Routes: /hr, /employees, /payroll
Status: active
```

**⚙️ Control Panel Module:**
```
Module ID: control-panel
Name: ERP Control Panel
Version: 2.0.0
Remote Entry: http://localhost:5001/assets/remoteEntry.js
Routes: /control-panel, /tenants, /modules
Status: active
```

### 4. **Akses Modul-Modul**
Setelah registrasi, klik menu atau buka langsung:
- **Dashboard**: http://localhost:5000 (halaman utama)
- **Inventory**: http://localhost:5000/inventory
- **CRM**: http://localhost:5000/crm  
- **HR**: http://localhost:5000/hr
- **Control Panel**: http://localhost:5000/control-panel

---

## ❌ Troubleshooting (Jika Ada Masalah)

### 🔧 Problem: Port sudah digunakan
**Error:** `Port 5000 is already in use`

**Solusi:**
```bash
# Matikan SEMUA proses di semua port sekaligus
lsof -ti:5000,5001,5004,5005,5006 | xargs kill -9

# Atau matikan satu per satu
lsof -ti:5000 | xargs kill -9
```

### 🔧 Problem: Exit code 137 
**Error:** Process di-kill dengan exit code 137

**Solusi:**
```bash
# Sistem Mac mem-kill process karena resource
# Restart aplikasi satu per satu dengan delay
lsof -ti:5000,5001,5004,5005,5006 | xargs kill -9
sleep 2
# Lalu jalankan satu per satu dengan jeda
```

### 🔧 Problem: Dependencies error
**Error:** `Package not found` atau `404 error`

**Solusi:**
```bash
# Hapus node_modules dan install ulang
rm -rf node_modules
rm pnpm-lock.yaml
pnpm install
```

### 🔧 Problem: Module tidak ter-load
**Error:** Module tidak muncul di dashboard

**Solusi:**
1. Pastikan semua 5 aplikasi berjalan
2. Clear browser cache (Ctrl+Shift+R)  
3. Cek console browser (F12) untuk error
4. Re-registrasi modul dengan URL yang benar

### 🔧 Problem: Blank page atau error 404
**Solusi:**
1. Pastikan sudah login
2. Pastikan semua server berjalan
3. Cek URL: harus **http://localhost:5000** bukan yang lain
4. Refresh browser

---

## 🛑 Cara Menghentikan Aplikasi

Di setiap terminal, tekan **Ctrl + C** untuk menghentikan server.

Atau tutup semua terminal sekaligus.

---

## 💡 Tips Penggunaan

1. **Selalu jalankan Shell App dulu** (port 5000) sebelum modul lain
2. **Jangan tutup terminal** selama ingin menggunakan aplikasi
3. **Registrasi modul hanya sekali** - data tersimpan di browser localStorage
4. **Gunakan Chrome/Firefox** untuk pengalaman terbaik
5. **Buka Developer Tools (F12)** untuk melihat log jika ada masalah

---

## 🎯 Fitur-Fitur Utama

### ✨ **Dashboard Utama**
- Overview sistem ERP
- KPI metrics dan analytics
- Quick actions untuk admin

### 📦 **Inventory Module**
- Dashboard inventory dengan charts
- Product management
- Stock tracking dan analytics

### 👥 **CRM Module**  
- Customer analytics dashboard
- Sales metrics dan performance
- Lead management

### 🧑‍💼 **HR Module**
- Employee dashboard
- HR analytics dan metrics  
- Performance tracking

### ⚙️ **Control Panel**
- System administration
- Tenant management  
- Resource monitoring
- Activity logs

### 🛠️ **Admin Features**
- Dynamic module registration
- Form schema builder
- System monitoring
- Error logging

---

## ✅ Status Testing

**Semua aplikasi sudah berhasil ditest dan berjalan normal:**

✅ **Shell Application** - Port 5000 - RUNNING  
✅ **Inventory Module** - Port 5004 - RUNNING  
✅ **CRM Module** - Port 5005 - RUNNING  
✅ **HR Module** - Port 5006 - RUNNING  
✅ **Control Panel Module** - Port 5001 - RUNNING  

**Total: 5 aplikasi berjalan bersamaan tanpa error**

---

## 📞 Bantuan

Jika masih bingung atau ada error:

1. **Cek semua terminal** - pastikan 5 server berjalan
2. **Lihat browser console (F12)** untuk error detail  
3. **Restart semua aplikasi** - Ctrl+C lalu `pnpm dev` lagi
4. **Clear browser cache** - Ctrl+Shift+R

**Project ini kompleks tapi powerful! Selamat mencoba! 🚀**