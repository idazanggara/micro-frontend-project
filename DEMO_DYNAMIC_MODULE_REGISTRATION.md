# 🚀 Demo: Dynamic Module Registration

## 🎯 Panduan Testing Dynamic Module Registration

### Prerequisites
1. Base-app running di port 5000
2. UI components dan ModuleConfigManager sudah ter-update
3. Browser untuk testing UI

---

## 📋 Test Scenarios

### 1. **Test Basic Module Registration**

#### **Step 1: Akses Module Management**
```bash
1. Buka browser ke http://localhost:5000
2. Login jika diperlukan
3. Klik menu "Manage Modules" di sidebar
```

#### **Step 2: Add New Module**
```bash
1. Klik tombol "Add Module"
2. Form registration akan muncul dalam dialog
3. Testing form fields:
   - Module ID: test-module
   - Module Name: Test Module
   - Port: 5010
   - Menu Group: Testing
   - Add route: /test-module, Test Module
```

#### **Expected Result:**
✅ Form validation bekerja
✅ Port auto-generate baseUrl
✅ Test connection menunjukkan error (module belum berjalan)

---

### 2. **Test Module with Mock Server**

#### **Setup Mock Module Server**
Buat simple mock server untuk testing:

```javascript
// create: mock-module-server.js
const express = require('express');
const cors = require('cors');
const app = express();
const port = 5010;

app.use(cors());
app.use(express.json());

// Module info endpoint untuk discovery
app.get('/module-info', (req, res) => {
  res.json({
    id: 'test-module',
    name: 'Test Module',
    version: '1.0.0',
    description: 'Mock module for testing'
  });
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'healthy' });
});

// Main page
app.get('/', (req, res) => {
  res.send('<h1>Test Module</h1><p>Mock module for dynamic registration testing</p>');
});

app.listen(port, () => {
  console.log(`Mock module server running at http://localhost:${port}`);
});
```

#### **Run Mock Server:**
```bash
node mock-module-server.js
```

#### **Test Registration:**
1. Fill form dengan port 5010
2. Click "Test Connection" → Should show "Healthy"
3. Click "Register Module"
4. Module should appear dalam table
5. Navigate ke menu baru → Should load dalam iframe

---

### 3. **Test Module Discovery**

#### **Step 1: Start Multiple Mock Servers**
```bash
# Terminal 1
PORT=5011 node mock-module-server.js

# Terminal 2  
PORT=5012 node mock-module-server.js
```

#### **Step 2: Test Discovery**
1. Open registration form
2. Go to "Discovery" tab
3. Click "Discover Modules"
4. Should find modules running di port 5011 dan 5012
5. Click "Use This" untuk apply discovered config

---

### 4. **Test Module CRUD Operations**

#### **Create:**
- Register beberapa test modules dengan port berbeda
- Verify muncul di table dan navigation

#### **Read:**
- Check module list updates real-time
- Verify health status monitoring
- Test search dan filter functionality

#### **Update:**
- Edit existing module
- Change port, name, routes
- Verify navigation updates

#### **Delete:**
- Delete dynamic modules (should work)
- Try delete static modules (should be prevented)

---

### 5. **Test Error Handling**

#### **Validation Errors:**
```bash
1. Empty required fields → Show validation messages
2. Invalid port range → Show port validation error  
3. Duplicate module ID → Show conflict error
4. Duplicate port → Show port conflict error
5. Invalid route paths → Show route validation errors
```

#### **Network Errors:**
```bash
1. Module tidak accessible → Show connection failed
2. Health check timeout → Show timeout error
3. Invalid JSON dalam advanced config → Handle gracefully
```

---

### 6. **Test Persistence**

#### **Browser Refresh:**
```bash
1. Register beberapa dynamic modules
2. Refresh browser
3. Modules should tetap ada (loaded dari localStorage)
4. Navigation should ter-update
```

#### **Cross-Session:**
```bash
1. Register modules di satu session
2. Open new tab/window
3. Modules should tersedia di session baru
```

---

### 7. **Test Real-time Updates**

#### **Health Monitoring:**
```bash
1. Register module dengan running server
2. Verify status "Healthy"
3. Stop server
4. Wait 2 minutes
5. Status should update ke "Unhealthy"
6. Start server again
7. Status should update kembali ke "Healthy"
```

#### **Navigation Updates:**
```bash
1. Open dua browser tabs ke base-app
2. Di tab 1, register new module
3. Tab 2 navigation should update automatically
4. Di tab 1, delete module
5. Tab 2 navigation should update automatically
```

---

## 🎯 Test Results Checklist

### ✅ **UI Components:**
- [ ] Registration form validation
- [ ] Module table dengan filtering
- [ ] Health status badges
- [ ] Real-time updates
- [ ] Responsive design

### ✅ **Functionality:**
- [ ] Module registration
- [ ] Module discovery
- [ ] CRUD operations
- [ ] Health monitoring
- [ ] Conflict detection

### ✅ **Persistence:**
- [ ] localStorage storage
- [ ] Cross-session availability
- [ ] Browser refresh survival

### ✅ **Error Handling:**
- [ ] Validation errors
- [ ] Network errors
- [ ] Conflict errors
- [ ] Graceful fallbacks

### ✅ **Performance:**
- [ ] Fast form submission
- [ ] Efficient health checks
- [ ] Smooth UI updates
- [ ] No memory leaks

---

## 🔍 Debug Tools

### **Browser Console:**
```javascript
// Check registered modules
console.log(window.moduleConfigManager?.getAllModulesWithHealth());

// Check localStorage
console.log(localStorage.getItem('erp-dynamic-modules'));

// Force health check
window.moduleConfigManager?.performHealthCheck({port: 5010, baseUrl: 'http://localhost:5010'});
```

### **Network Tab:**
- Monitor health check requests
- Check module loading requests
- Verify CORS headers

---

## 🚨 Troubleshooting

### **Module Tidak Muncul di Navigation:**
1. Check browser console untuk errors
2. Verify module status = "active"
3. Check moduleConfigManager.getAllModules()
4. Verify event emissions

### **Health Check Gagal:**
1. Check CORS configuration di module server
2. Verify port accessibility
3. Check network tab untuk request details
4. Try manual curl test

### **Form Validation Issues:**
1. Check validation logic di ModuleConfigManager
2. Verify error state management
3. Test different input combinations

---

## 📊 Performance Monitoring

```javascript
// Monitor health check performance
console.time('health-check');
await moduleConfigManager.performHealthCheck({port: 5010});
console.timeEnd('health-check');

// Monitor registration performance  
console.time('module-registration');
await moduleConfigManager.registerModule(moduleConfig);
console.timeEnd('module-registration');
```

---

## 🎉 Success Criteria

Sistem dianggap berhasil jika:
1. ✅ Dapat register module baru via UI tanpa restart
2. ✅ Module langsung muncul di navigation
3. ✅ Health monitoring bekerja real-time
4. ✅ Persistence bekerja cross-session
5. ✅ CRUD operations bekerja sempurna
6. ✅ Error handling graceful
7. ✅ Performance acceptable (<500ms untuk operations)

---

**🎯 Happy Testing!**