# 🎯 Panduan Input Modules yang Sudah Ada via Web Base-App

## 📋 Informasi Modules yang Tersedia

Berdasarkan analisis modules yang ada, berikut adalah configuration untuk setiap module:

---

## 🏢 **1. CRM Module**

### **Cara Input di Web:**
1. Buka http://localhost:5000
2. Klik **"Manage Modules"** di sidebar
3. Klik **"Add Module"** button
4. Fill form dengan data berikut:

#### **Tab: Basic Info**
```
Module ID: crm-module
Module Name: Customer Relationship Management
Version: 1.1.0
Description: Comprehensive CRM solution for managing customers, leads, sales, and customer relationships
Port: 5005
Base URL: http://localhost:5005
Menu Group: Sales
Status: ✅ Active
```

#### **Tab: Routes**
```
Route 1:
  Path: /crm
  Name: CRM Dashboard
  Icon: Users
  Description: Customer relationship management dashboard

Route 2:
  Path: /crm/customers
  Name: Customers
  Icon: UserCheck
  Description: Manage customer information and profiles

Route 3:
  Path: /crm/leads
  Name: Leads
  Icon: Users2
  Description: Track and manage sales leads

Route 4:
  Path: /crm/opportunities
  Name: Opportunities
  Icon: DollarSign
  Description: Manage sales opportunities and deals
```

#### **Tab: Advanced**
```
Remote Entry URL: http://localhost:5005/assets/remoteEntry.js

Exposed Components:
{
  "./crm-dashboard": "./src/pages/CRMDashboard"
}
```

### **Start CRM Module:**
```bash
cd modules/crm-module
pnpm install
pnpm dev
# ✅ Will run on http://localhost:5005
```

---

## 👥 **2. Employee Module**

### **Cara Input di Web:**
#### **Tab: Basic Info**
```
Module ID: employee-module
Module Name: Employee Management System
Version: 1.0.0
Description: Comprehensive employee management with attendance, payroll, and performance tracking
Port: 5007
Base URL: http://localhost:5007
Menu Group: HR
Status: ✅ Active
```

#### **Tab: Routes**
```
Route 1:
  Path: /employees
  Name: Employee Dashboard
  Icon: Users
  Description: Employee management dashboard

Route 2:
  Path: /employees/directory
  Name: Employee Directory
  Icon: Users2
  Description: View and manage employee directory

Route 3:
  Path: /employees/attendance
  Name: Attendance
  Icon: Clock
  Description: Track employee attendance and time logs

Route 4:
  Path: /employees/payroll
  Name: Payroll
  Icon: DollarSign
  Description: Manage employee payroll and compensation

Route 5:
  Path: /employees/performance
  Name: Performance
  Icon: Award
  Description: Employee performance evaluations and reviews
```

#### **Tab: Advanced**
```
Remote Entry URL: http://localhost:5007/assets/remoteEntry.js

Exposed Components:
{
  "./employee-dashboard": "./src/pages/EmployeeDashboard",
  "./employee-directory": "./src/pages/EmployeeDirectory",
  "./attendance": "./src/pages/AttendancePage",
  "./payroll": "./src/pages/PayrollPage",
  "./performance": "./src/pages/PerformancePage"
}
```

### **Start Employee Module:**
```bash
cd modules/employee-module
pnpm install
pnpm dev
# ✅ Will run on http://localhost:5007
```

---

## 🏛️ **3. HR Module**

### **Cara Input di Web:**
#### **Tab: Basic Info**
```
Module ID: hr-module
Module Name: Human Resources Management
Version: 1.0.5
Description: Complete HR management system for recruitment, policies, and employee relations
Port: 5006
Base URL: http://localhost:5006
Menu Group: HR
Status: ✅ Active
```

#### **Tab: Routes**
```
Route 1:
  Path: /hr
  Name: HR Dashboard
  Icon: Users
  Description: Human resources management dashboard

Route 2:
  Path: /hr/recruitment
  Name: Recruitment
  Icon: UserCheck
  Description: Manage job postings and candidate applications

Route 3:
  Path: /hr/policies
  Name: HR Policies
  Icon: FileText
  Description: Company policies and procedures management

Route 4:
  Path: /hr/benefits
  Name: Employee Benefits
  Icon: Award
  Description: Manage employee benefits and compensation packages
```

#### **Tab: Advanced**
```
Remote Entry URL: http://localhost:5006/assets/remoteEntry.js

Exposed Components:
{
  "./hr-dashboard": "./src/pages/HRDashboard"
}
```

### **Start HR Module:**
```bash
cd modules/hr-module
pnpm install
pnpm dev
# ✅ Will run on http://localhost:5006
```

---

## 📦 **4. Inventory Module**

### **Cara Input di Web:**
#### **Tab: Basic Info**
```
Module ID: inventory-module
Module Name: Inventory Management System
Version: 1.2.0
Description: Complete inventory management with stock tracking, suppliers, and warehouse management
Port: 5004
Base URL: http://localhost:5004
Menu Group: Inventory
Status: ✅ Active
```

#### **Tab: Routes**
```
Route 1:
  Path: /inventory
  Name: Inventory Dashboard
  Icon: Package
  Description: Inventory management dashboard

Route 2:
  Path: /inventory/products
  Name: Products
  Icon: Package
  Description: Manage product catalog and inventory

Route 3:
  Path: /inventory/stock
  Name: Stock Management
  Icon: BarChart
  Description: Track stock levels and movements

Route 4:
  Path: /inventory/suppliers
  Name: Suppliers
  Icon: Truck
  Description: Manage supplier relationships

Route 5:
  Path: /inventory/warehouses
  Name: Warehouses
  Icon: Building
  Description: Warehouse and location management
```

#### **Tab: Advanced**
```
Remote Entry URL: http://localhost:5004/assets/remoteEntry.js

Exposed Components:
{
  "./inventory-dashboard": "./src/pages/InventoryDashboard",
  "./products": "./src/pages/ProductsPage"
}
```

### **Start Inventory Module:**
```bash
cd modules/inventory-module
pnpm install
pnpm dev
# ✅ Will run on http://localhost:5004
```

---

## 🚀 **Step-by-Step Complete Setup**

### **1. Start Base-App:**
```bash
cd base-app
pnpm install
pnpm dev
# Base-app running on http://localhost:5000
```

### **2. Start All Modules:**
```bash
# Terminal 1: CRM Module
cd modules/crm-module && pnpm install && pnpm dev

# Terminal 2: Employee Module  
cd modules/employee-module && pnpm install && pnpm dev

# Terminal 3: HR Module
cd modules/hr-module && pnpm install && pnpm dev

# Terminal 4: Inventory Module
cd modules/inventory-module && pnpm install && pnpm dev
```

### **3. Verify Modules Running:**
- CRM: http://localhost:5005
- Employee: http://localhost:5007
- HR: http://localhost:5006
- Inventory: http://localhost:5004

### **4. Register Modules via Web UI:**

#### **Option A: Manual Registration**
1. Go to http://localhost:5000
2. Click **"Manage Modules"**
3. For each module, click **"Add Module"** dan input data sesuai panduan di atas

#### **Option B: Using Discovery Feature**
1. Go to http://localhost:5000
2. Click **"Manage Modules"** → **"Add Module"**
3. Go to **"Discovery"** tab
4. Click **"Discover Modules"**
5. Should detect modules running on ports 5004-5007
6. Click **"Use This"** untuk auto-populate form
7. Adjust routes dan details sesuai kebutuhan
8. Click **"Register Module"**

---

## ✅ **Verification Checklist**

Setelah semua modules di-register:

### **Navigation Menu Should Show:**
- 📊 Dashboard (existing)
- 👥 **Sales Group:**
  - CRM Dashboard
  - Customers  
  - Leads
  - Opportunities
- 🏛️ **HR Group:**
  - HR Dashboard
  - Recruitment
  - HR Policies
  - Employee Benefits
  - Employee Dashboard
  - Employee Directory
  - Attendance
  - Payroll
  - Performance
- 📦 **Inventory Group:**
  - Inventory Dashboard
  - Products
  - Stock Management
  - Suppliers
  - Warehouses

### **Module Management Dashboard Should Show:**
- ✅ 4 modules registered (plus control-panel = 5 total)
- ✅ All status "Active"
- ✅ All health status "Healthy"
- ✅ All marked as "Dynamic" (kecuali control-panel yang "Static")

### **Functionality Test:**
- ✅ Click setiap menu item → Should load module dalam iframe
- ✅ Health monitoring → Green badges untuk semua modules
- ✅ Module discovery → Should detect all running modules
- ✅ Browser refresh → Modules persist dan available

---

## 🔧 **Quick Automation Script**

Untuk memudahkan, Anda bisa membuat script automation:

```bash
#!/bin/bash
# save as: setup-all-modules.sh

echo "🚀 Starting all ERP modules..."

# Start all modules in background
cd modules/crm-module && pnpm dev &
cd modules/employee-module && pnpm dev &  
cd modules/hr-module && pnpm dev &
cd modules/inventory-module && pnpm dev &

echo "✅ All modules started!"
echo "📋 Access points:"
echo "   • CRM: http://localhost:5005"
echo "   • Employee: http://localhost:5007" 
echo "   • HR: http://localhost:5006"
echo "   • Inventory: http://localhost:5004"
echo ""
echo "🌐 Register them at: http://localhost:5000/admin/modules"

# Keep script running
wait
```

---

## 🎯 **Pro Tips**

### **Efficient Registration:**
1. **Start semua modules dulu** sebelum register
2. **Gunakan Discovery feature** untuk auto-detect
3. **Register satu-satu** untuk avoid conflicts
4. **Test each module** setelah registration

### **Common Issues:**
- **Port conflicts:** Check ports tidak bentrok
- **CORS errors:** Modules harus support CORS untuk iframe
- **Health checks fail:** Verify modules actually running
- **Navigation not updating:** Refresh browser jika perlu

### **Best Practices:**
- **Consistent naming:** Gunakan kebab-case untuk module IDs
- **Logical grouping:** Group related modules (HR, Sales, etc.)
- **Clear descriptions:** Helpful untuk team understanding
- **Icon consistency:** Gunakan lucide-react icons yang konsisten

---

**🎉 Setelah setup ini, Anda akan memiliki ERP system lengkap dengan 4 modules yang dapat dikelola secara dynamic!**