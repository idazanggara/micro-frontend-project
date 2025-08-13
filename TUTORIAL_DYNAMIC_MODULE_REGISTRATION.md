# 🚀 Tutorial: Dynamic Microfrontend Module Registration

## 📖 Daftar Isi
1. [Overview Sistem Dynamic Registration](#overview-sistem-dynamic-registration)
2. [Arsitektur Dynamic Registration](#arsitektur-dynamic-registration)
3. [Implementation Step-by-Step](#implementation-step-by-step)
4. [UI Components untuk Registration](#ui-components-untuk-registration)
5. [Backend API untuk Module Management](#backend-api-untuk-module-management)
6. [Validation & Error Handling](#validation--error-handling)
7. [Testing & Demo](#testing--demo)
8. [Advanced Features](#advanced-features)
9. [Production Considerations](#production-considerations)

---

## 🎯 Overview Sistem Dynamic Registration

Sistem ini memungkinkan **menambah, mengubah, dan menghapus** microfrontend modules **secara real-time** tanpa perlu:
- ❌ Edit hardcode `modules-config.json`
- ❌ Restart aplikasi
- ❌ Deploy ulang base-app
- ❌ Manual configuration

### ✅ Yang Dapat Dilakukan:
- ➕ **Add Module**: Daftarkan module baru via form
- ✏️ **Edit Module**: Update konfigurasi module existing
- 🗑️ **Remove Module**: Hapus module dari sistem
- 🔄 **Status Control**: Aktifkan/nonaktifkan module
- 📊 **Health Check**: Monitor status module real-time
- 🔍 **Module Discovery**: Auto-detect module yang tersedia

---

## 🏗️ Arsitektur Dynamic Registration

```mermaid
graph TD
    A[Admin Panel UI] --> B[Module Registration API]
    B --> C[Module Config Manager]
    C --> D[Persistent Storage]
    C --> E[Event Bus]
    E --> F[Navigation Update]
    E --> G[Route Update] 
    E --> H[Menu Refresh]
    
    I[Health Monitor] --> C
    J[Module Discovery] --> C
    K[Validation Engine] --> B
```

### 🔧 Komponen Utama:

1. **Admin Panel**: UI untuk manage modules
2. **Registration API**: Backend untuk CRUD operations  
3. **Config Manager**: Core logic untuk module management
4. **Event Bus**: Real-time updates ke UI components
5. **Storage Layer**: Persistent storage (localStorage/API)
6. **Health Monitor**: Monitor status modules
7. **Validation Engine**: Validate module configurations

---

## 📋 Implementation Step-by-Step

### Step 1: Enhanced Module Config Manager

Pertama, kita upgrade `ModuleConfigManager` untuk mendukung persistent storage:

```javascript
// base-app/src/core/module-config/index.js
import { platformSDK } from '@shared/sdk';
import modulesConfig from '../../config/modules-config.json';

export class ModuleConfigManager {
  constructor() {
    this.modules = new Map();
    this.routes = new Map(); 
    this.menuGroups = new Map();
    this.logger = platformSDK.logger.createModuleLogger('module-config-manager');
    
    // Storage key untuk persistent modules
    this.STORAGE_KEY = 'erp-dynamic-modules';
    
    this.initializeFromConfig();
    this.loadDynamicModules(); // Load dari storage
    this.startHealthMonitoring(); // Monitor module health
  }

  // Load modules dari storage
  loadDynamicModules() {
    try {
      const stored = platformSDK.storage.get(this.STORAGE_KEY);
      if (stored && Array.isArray(stored)) {
        for (const moduleConfig of stored) {
          this.registerModule(moduleConfig, false); // false = don't save to storage
        }
        this.logger.info('Dynamic modules loaded', { count: stored.length });
      }
    } catch (error) {
      this.logger.error('Failed to load dynamic modules', error);
    }
  }

  // Save modules ke storage
  saveDynamicModules() {
    try {
      // Get only dynamic modules (not from initial config)
      const dynamicModules = Array.from(this.modules.values())
        .filter(module => module.isDynamic);
      
      platformSDK.storage.set(this.STORAGE_KEY, dynamicModules);
      this.logger.info('Dynamic modules saved', { count: dynamicModules.length });
    } catch (error) {
      this.logger.error('Failed to save dynamic modules', error);
    }
  }

  // Register module (enhanced version)
  async registerModule(moduleConfig, saveToStorage = true) {
    try {
      // Validation
      const validation = this.validateModuleConfig(moduleConfig);
      if (!validation.isValid) {
        throw new Error(`Invalid module config: ${validation.errors.join(', ')}`);
      }

      // Check untuk conflicts
      await this.checkModuleConflicts(moduleConfig);

      // Health check module
      const healthCheck = await this.performHealthCheck(moduleConfig);
      
      // Set defaults dan flags
      const module = {
        ...moduleConfig,
        isDynamic: saveToStorage, // Flag untuk dynamic modules
        registeredAt: new Date().toISOString(),
        lastHealthCheck: healthCheck,
        baseUrl: moduleConfig.baseUrl || `http://localhost:${moduleConfig.port}`,
        status: healthCheck.isHealthy ? 'active' : 'inactive',
        remoteEntry: moduleConfig.remoteEntry || `${moduleConfig.baseUrl}/assets/remoteEntry.js`
      };

      // Register ke maps
      this.modules.set(module.id, module);
      
      // Register routes
      for (const route of module.routes || []) {
        this.routes.set(route.path, {
          ...route,
          moduleId: module.id,
          moduleConfig: module
        });
      }

      // Register ke menu group
      if (module.menuGroup) {
        if (!this.menuGroups.has(module.menuGroup)) {
          this.menuGroups.set(module.menuGroup, []);
        }
        this.menuGroups.get(module.menuGroup).push(module);
      }

      // Save to storage
      if (saveToStorage) {
        this.saveDynamicModules();
      }

      // Emit events untuk update UI
      platformSDK.events.emit('module-config:registered', {
        action: 'registered',
        module
      });

      platformSDK.events.emit('navigation:refresh', {
        menuStructure: this.getMenuStructure()
      });

      this.logger.info('Module registered successfully', { 
        moduleId: module.id,
        isDynamic: module.isDynamic
      });

      return { success: true, module };

    } catch (error) {
      this.logger.error('Failed to register module', { 
        moduleId: moduleConfig.id, 
        error: error.message 
      });
      throw error;
    }
  }

  // Unregister module
  async unregisterModule(moduleId) {
    try {
      const module = this.modules.get(moduleId);
      if (!module) {
        throw new Error(`Module not found: ${moduleId}`);
      }

      // Prevent removing non-dynamic modules
      if (!module.isDynamic) {
        throw new Error(`Cannot remove non-dynamic module: ${moduleId}`);
      }

      // Remove from maps
      this.modules.delete(moduleId);
      
      // Remove routes
      for (const route of module.routes || []) {
        this.routes.delete(route.path);
      }

      // Remove from menu group
      if (module.menuGroup && this.menuGroups.has(module.menuGroup)) {
        const groupModules = this.menuGroups.get(module.menuGroup);
        const index = groupModules.findIndex(m => m.id === moduleId);
        if (index > -1) {
          groupModules.splice(index, 1);
        }
      }

      // Save to storage
      this.saveDynamicModules();

      // Emit events
      platformSDK.events.emit('module-config:unregistered', {
        action: 'unregistered',
        moduleId
      });

      platformSDK.events.emit('navigation:refresh', {
        menuStructure: this.getMenuStructure()
      });

      this.logger.info('Module unregistered successfully', { moduleId });
      return { success: true };

    } catch (error) {
      this.logger.error('Failed to unregister module', { moduleId, error: error.message });
      throw error;
    }
  }

  // Update module configuration
  async updateModule(moduleId, updates) {
    try {
      const module = this.modules.get(moduleId);
      if (!module) {
        throw new Error(`Module not found: ${moduleId}`);
      }

      // Create updated config
      const updatedConfig = { ...module, ...updates, id: moduleId }; // Prevent ID changes

      // Validation
      const validation = this.validateModuleConfig(updatedConfig);
      if (!validation.isValid) {
        throw new Error(`Invalid module config: ${validation.errors.join(', ')}`);
      }

      // Unregister old config
      if (module.isDynamic) {
        await this.unregisterModule(moduleId);
      }

      // Register updated config
      const result = await this.registerModule(updatedConfig, module.isDynamic);
      
      this.logger.info('Module updated successfully', { moduleId });
      return result;

    } catch (error) {
      this.logger.error('Failed to update module', { moduleId, error: error.message });
      throw error;
    }
  }

  // Validate module configuration
  validateModuleConfig(config) {
    const errors = [];
    const required = ['id', 'name', 'port', 'routes'];

    // Required fields check
    for (const field of required) {
      if (!config[field]) {
        errors.push(`Missing required field: ${field}`);
      }
    }

    // Port validation
    if (config.port && (config.port < 3000 || config.port > 65535)) {
      errors.push('Port must be between 3000 and 65535');
    }

    // ID format validation
    if (config.id && !/^[a-z0-9-]+$/.test(config.id)) {
      errors.push('Module ID must be lowercase alphanumeric with hyphens');
    }

    // Routes validation
    if (config.routes && Array.isArray(config.routes)) {
      for (const route of config.routes) {
        if (!route.path || !route.name) {
          errors.push('Each route must have path and name');
        }
        if (route.path && !route.path.startsWith('/')) {
          errors.push('Route path must start with /');
        }
      }
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  // Check for module conflicts
  async checkModuleConflicts(newConfig) {
    // Check ID conflicts
    const existingModule = this.modules.get(newConfig.id);
    if (existingModule) {
      throw new Error(`Module ID already exists: ${newConfig.id}`);
    }

    // Check port conflicts
    for (const [id, module] of this.modules) {
      if (module.port === newConfig.port) {
        throw new Error(`Port ${newConfig.port} already used by module: ${id}`);
      }
    }

    // Check route conflicts
    for (const route of newConfig.routes || []) {
      const existingRoute = this.routes.get(route.path);
      if (existingRoute) {
        throw new Error(`Route ${route.path} already used by module: ${existingRoute.moduleId}`);
      }
    }
  }

  // Health check untuk module
  async performHealthCheck(moduleConfig) {
    try {
      const healthUrl = `${moduleConfig.baseUrl}/health`;
      const response = await fetch(healthUrl, { 
        method: 'GET',
        timeout: 5000 
      });

      return {
        isHealthy: response.ok,
        status: response.status,
        checkedAt: new Date().toISOString(),
        responseTime: Date.now() - startTime
      };
    } catch (error) {
      // Try to check if service is accessible via main URL
      try {
        const response = await fetch(moduleConfig.baseUrl, { 
          method: 'HEAD',
          timeout: 5000 
        });
        return {
          isHealthy: response.ok,
          status: response.status,
          checkedAt: new Date().toISOString(),
          note: 'Main URL accessible, no health endpoint'
        };
      } catch {
        return {
          isHealthy: false,
          error: error.message,
          checkedAt: new Date().toISOString()
        };
      }
    }
  }

  // Start health monitoring
  startHealthMonitoring() {
    // Monitor setiap 2 menit
    this.healthCheckInterval = setInterval(async () => {
      for (const [id, module] of this.modules) {
        if (module.status === 'active') {
          try {
            const health = await this.performHealthCheck(module);
            module.lastHealthCheck = health;
            
            // Update status berdasarkan health
            const newStatus = health.isHealthy ? 'active' : 'inactive';
            if (newStatus !== module.status) {
              await this.updateModuleStatus(id, newStatus);
            }
          } catch (error) {
            this.logger.warn('Health check failed', { moduleId: id, error: error.message });
          }
        }
      }
    }, 120000); // 2 minutes
  }

  // Get all modules dengan health info
  getAllModulesWithHealth() {
    return Array.from(this.modules.values()).map(module => ({
      ...module,
      healthStatus: module.lastHealthCheck || { isHealthy: false, note: 'Not checked' }
    }));
  }

  // Module discovery - scan untuk modules yang tersedia
  async discoverModules(portRange = { start: 5001, end: 5010 }) {
    const discovered = [];
    const promises = [];

    for (let port = portRange.start; port <= portRange.end; port++) {
      promises.push(
        this.checkPortForModule(port).then(result => {
          if (result) discovered.push(result);
        }).catch(() => {}) // Ignore errors
      );
    }

    await Promise.all(promises);
    return discovered;
  }

  async checkPortForModule(port) {
    try {
      const baseUrl = `http://localhost:${port}`;
      const response = await fetch(`${baseUrl}/module-info`, { timeout: 3000 });
      
      if (response.ok) {
        const moduleInfo = await response.json();
        return {
          ...moduleInfo,
          port,
          baseUrl,
          discovered: true
        };
      }
    } catch (error) {
      // Not a module or not accessible
    }
    return null;
  }

  // Cleanup
  destroy() {
    if (this.healthCheckInterval) {
      clearInterval(this.healthCheckInterval);
    }
  }
}

// Export enhanced singleton
export const moduleConfigManager = new ModuleConfigManager();
export default moduleConfigManager;
```

### Step 2: API Layer untuk Module Management

Buat API layer untuk komunikasi dengan backend:

```javascript
// base-app/src/core/api/module-api.js
import { platformSDK } from '@shared/sdk';

export class ModuleAPI {
  constructor() {
    this.baseUrl = '/api/modules';
    this.logger = platformSDK.logger.createModuleLogger('module-api');
  }

  // Get all registered modules
  async getModules() {
    try {
      const response = await platformSDK.http.get(this.baseUrl);
      return response.data;
    } catch (error) {
      this.logger.error('Failed to get modules', error);
      throw error;
    }
  }

  // Register new module
  async registerModule(moduleConfig) {
    try {
      const response = await platformSDK.http.post(this.baseUrl, moduleConfig);
      return response.data;
    } catch (error) {
      this.logger.error('Failed to register module', error);
      throw error;
    }
  }

  // Update module
  async updateModule(moduleId, updates) {
    try {
      const response = await platformSDK.http.put(`${this.baseUrl}/${moduleId}`, updates);
      return response.data;
    } catch (error) {
      this.logger.error('Failed to update module', error);
      throw error;
    }
  }

  // Delete module
  async deleteModule(moduleId) {
    try {
      const response = await platformSDK.http.delete(`${this.baseUrl}/${moduleId}`);
      return response.data;
    } catch (error) {
      this.logger.error('Failed to delete module', error);
      throw error;
    }
  }

  // Health check module
  async healthCheck(moduleId) {
    try {
      const response = await platformSDK.http.get(`${this.baseUrl}/${moduleId}/health`);
      return response.data;
    } catch (error) {
      this.logger.error('Failed to check module health', error);
      throw error;
    }
  }

  // Discover modules
  async discoverModules(portRange) {
    try {
      const response = await platformSDK.http.post(`${this.baseUrl}/discover`, { portRange });
      return response.data;
    } catch (error) {
      this.logger.error('Failed to discover modules', error);
      throw error;
    }
  }

  // Validate module config
  async validateModule(moduleConfig) {
    try {
      const response = await platformSDK.http.post(`${this.baseUrl}/validate`, moduleConfig);
      return response.data;
    } catch (error) {
      this.logger.error('Failed to validate module', error);
      throw error;
    }
  }
}

export const moduleAPI = new ModuleAPI();
export default moduleAPI;
```

---

## 🎨 UI Components untuk Registration

### Step 3: Module Registration Form Component

Buat UI component untuk registrasi module:

```jsx
// base-app/src/components/admin/ModuleRegistrationForm.jsx
import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { 
  Plus, 
  Trash2, 
  Save, 
  TestTube, 
  Search, 
  AlertTriangle, 
  CheckCircle,
  Loader2,
  Copy,
  RefreshCw
} from 'lucide-react';
import { moduleConfigManager } from '@/core/module-config';
import { moduleAPI } from '@/core/api/module-api';
import { platformSDK } from '@shared/sdk';

const ModuleRegistrationForm = ({ module = null, onSuccess, onCancel }) => {
  const [formData, setFormData] = useState({
    id: '',
    name: '',
    version: '1.0.0',
    description: '',
    port: '',
    baseUrl: '',
    menuGroup: 'Other',
    routes: [{ path: '', name: '', icon: 'Package', description: '' }],
    exposedComponents: {},
    status: 'active'
  });

  const [loading, setLoading] = useState(false);
  const [testing, setTesting] = useState(false);
  const [discovering, setDiscovering] = useState(false);
  const [errors, setErrors] = useState({});
  const [testResult, setTestResult] = useState(null);
  const [discoveredModules, setDiscoveredModules] = useState([]);

  // Edit mode: populate form dengan existing data
  useEffect(() => {
    if (module) {
      setFormData({
        id: module.id || '',
        name: module.name || '',
        version: module.version || '1.0.0',
        description: module.description || '',
        port: module.port?.toString() || '',
        baseUrl: module.baseUrl || '',
        menuGroup: module.menuGroup || 'Other',
        routes: module.routes || [{ path: '', name: '', icon: 'Package', description: '' }],
        exposedComponents: module.exposedComponents || {},
        status: module.status || 'active'
      });
    }
  }, [module]);

  // Auto-generate baseUrl when port changes
  useEffect(() => {
    if (formData.port && !formData.baseUrl.includes(formData.port)) {
      setFormData(prev => ({
        ...prev,
        baseUrl: `http://localhost:${formData.port}`
      }));
    }
  }, [formData.port]);

  // Handle form input changes
  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error saat user mengetik
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  // Handle route changes
  const handleRouteChange = (index, field, value) => {
    const newRoutes = [...formData.routes];
    newRoutes[index] = { ...newRoutes[index], [field]: value };
    setFormData(prev => ({ ...prev, routes: newRoutes }));
  };

  // Add new route
  const addRoute = () => {
    setFormData(prev => ({
      ...prev,
      routes: [...prev.routes, { path: '', name: '', icon: 'Package', description: '' }]
    }));
  };

  // Remove route
  const removeRoute = (index) => {
    if (formData.routes.length > 1) {
      setFormData(prev => ({
        ...prev,
        routes: prev.routes.filter((_, i) => i !== index)
      }));
    }
  };

  // Validate form
  const validateForm = () => {
    const newErrors = {};

    if (!formData.id) newErrors.id = 'Module ID is required';
    if (!formData.name) newErrors.name = 'Module name is required';  
    if (!formData.port) newErrors.port = 'Port is required';
    if (formData.port && (formData.port < 3000 || formData.port > 65535)) {
      newErrors.port = 'Port must be between 3000-65535';
    }

    // Validate routes
    formData.routes.forEach((route, index) => {
      if (!route.path) newErrors[`route_${index}_path`] = 'Route path is required';
      if (!route.name) newErrors[`route_${index}_name`] = 'Route name is required';
      if (route.path && !route.path.startsWith('/')) {
        newErrors[`route_${index}_path`] = 'Route path must start with /';
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Test module connection
  const testModule = async () => {
    setTesting(true);
    setTestResult(null);

    try {
      const result = await moduleConfigManager.performHealthCheck({
        baseUrl: formData.baseUrl || `http://localhost:${formData.port}`
      });

      setTestResult(result);
    } catch (error) {
      setTestResult({
        isHealthy: false,
        error: error.message
      });
    } finally {
      setTesting(false);
    }
  };

  // Discover modules
  const discoverModules = async () => {
    setDiscovering(true);
    try {
      const discovered = await moduleConfigManager.discoverModules({
        start: 5001,
        end: 5020
      });
      setDiscoveredModules(discovered);
    } catch (error) {
      platformSDK.logger.error('Module discovery failed', error);
    } finally {
      setDiscovering(false);
    }
  };

  // Apply discovered module
  const applyDiscovered = (discoveredModule) => {
    setFormData(prev => ({
      ...prev,
      ...discoveredModule,
      port: discoveredModule.port?.toString()
    }));
  };

  // Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setLoading(true);
    try {
      const moduleData = {
        ...formData,
        port: parseInt(formData.port),
        baseUrl: formData.baseUrl || `http://localhost:${formData.port}`,
        remoteEntry: `${formData.baseUrl || `http://localhost:${formData.port}`}/assets/remoteEntry.js`,
        exposedComponents: formData.exposedComponents || {}
      };

      if (module) {
        // Update existing module
        await moduleConfigManager.updateModule(module.id, moduleData);
      } else {
        // Register new module
        await moduleConfigManager.registerModule(moduleData);
      }

      onSuccess?.();
    } catch (error) {
      setErrors({ submit: error.message });
    } finally {
      setLoading(false);
    }
  };

  const menuGroupOptions = [
    'Administration', 'Sales', 'Finance', 'HR', 'Inventory', 
    'CRM', 'Analytics', 'Reports', 'Settings', 'Other'
  ];

  const iconOptions = [
    'Package', 'Users', 'DollarSign', 'BarChart', 'Settings',
    'FileText', 'Calendar', 'Mail', 'Phone', 'MapPin',
    'Building', 'Truck', 'ShoppingCart', 'CreditCard'
  ];

  return (
    <Card className="max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle>
          {module ? 'Edit Module' : 'Register New Module'}
        </CardTitle>
        <CardDescription>
          {module ? 'Update module configuration' : 'Add a new microfrontend module to the ERP system'}
        </CardDescription>
      </CardHeader>

      <CardContent>
        <Tabs defaultValue="basic" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="basic">Basic Info</TabsTrigger>
            <TabsTrigger value="routes">Routes</TabsTrigger>
            <TabsTrigger value="advanced">Advanced</TabsTrigger>
            <TabsTrigger value="discover">Discovery</TabsTrigger>
          </TabsList>

          <form onSubmit={handleSubmit}>
            {/* Basic Information Tab */}
            <TabsContent value="basic" className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="id">Module ID *</Label>
                  <Input
                    id="id"
                    placeholder="e.g., crm-module"
                    value={formData.id}
                    onChange={(e) => handleChange('id', e.target.value)}
                    disabled={!!module} // Prevent ID changes
                    className={errors.id ? 'border-red-500' : ''}
                  />
                  {errors.id && <p className="text-sm text-red-500">{errors.id}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="name">Module Name *</Label>
                  <Input
                    id="name"
                    placeholder="e.g., Customer Relationship Management"
                    value={formData.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                    className={errors.name ? 'border-red-500' : ''}
                  />
                  {errors.name && <p className="text-sm text-red-500">{errors.name}</p>}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="version">Version</Label>
                  <Input
                    id="version"
                    placeholder="1.0.0"
                    value={formData.version}
                    onChange={(e) => handleChange('version', e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="menuGroup">Menu Group</Label>
                  <Select value={formData.menuGroup} onValueChange={(value) => handleChange('menuGroup', value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {menuGroupOptions.map(group => (
                        <SelectItem key={group} value={group}>{group}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Brief description of what this module does..."
                  value={formData.description}
                  onChange={(e) => handleChange('description', e.target.value)}
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="port">Port *</Label>
                  <Input
                    id="port"
                    type="number"
                    placeholder="5001"
                    min="3000"
                    max="65535"
                    value={formData.port}
                    onChange={(e) => handleChange('port', e.target.value)}
                    className={errors.port ? 'border-red-500' : ''}
                  />
                  {errors.port && <p className="text-sm text-red-500">{errors.port}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="baseUrl">Base URL</Label>
                  <Input
                    id="baseUrl"
                    placeholder="http://localhost:5001"
                    value={formData.baseUrl}
                    onChange={(e) => handleChange('baseUrl', e.target.value)}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={formData.status === 'active'}
                    onCheckedChange={(checked) => handleChange('status', checked ? 'active' : 'inactive')}
                  />
                  <Label>Active</Label>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  onClick={testModule}
                  disabled={!formData.port || testing}
                >
                  {testing ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <TestTube className="h-4 w-4 mr-2" />}
                  Test Connection
                </Button>
              </div>

              {/* Test Result */}
              {testResult && (
                <Alert className={testResult.isHealthy ? 'border-green-500' : 'border-red-500'}>
                  {testResult.isHealthy ? (
                    <CheckCircle className="h-4 w-4 text-green-500" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 text-red-500" />
                  )}
                  <AlertDescription>
                    <strong>Connection Test:</strong> {' '}
                    {testResult.isHealthy ? (
                      <span className="text-green-600">
                        Module is accessible (Status: {testResult.status})
                        {testResult.responseTime && ` - Response time: ${testResult.responseTime}ms`}
                      </span>
                    ) : (
                      <span className="text-red-600">
                        {testResult.error || 'Module is not accessible'}
                      </span>
                    )}
                  </AlertDescription>
                </Alert>
              )}
            </TabsContent>

            {/* Routes Tab */}
            <TabsContent value="routes" className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium">Module Routes</h3>
                <Button type="button" variant="outline" size="sm" onClick={addRoute}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Route
                </Button>
              </div>

              <div className="space-y-4">
                {formData.routes.map((route, index) => (
                  <Card key={index} className="p-4">
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div className="space-y-2">
                        <Label>Path *</Label>
                        <Input
                          placeholder="/module-path"
                          value={route.path}
                          onChange={(e) => handleRouteChange(index, 'path', e.target.value)}
                          className={errors[`route_${index}_path`] ? 'border-red-500' : ''}
                        />
                        {errors[`route_${index}_path`] && (
                          <p className="text-sm text-red-500">{errors[`route_${index}_path`]}</p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label>Name *</Label>
                        <Input
                          placeholder="Menu Name"
                          value={route.name}
                          onChange={(e) => handleRouteChange(index, 'name', e.target.value)}
                          className={errors[`route_${index}_name`] ? 'border-red-500' : ''}
                        />
                        {errors[`route_${index}_name`] && (
                          <p className="text-sm text-red-500">{errors[`route_${index}_name`]}</p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Icon</Label>
                        <Select value={route.icon} onValueChange={(value) => handleRouteChange(index, 'icon', value)}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {iconOptions.map(icon => (
                              <SelectItem key={icon} value={icon}>{icon}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label>Description</Label>
                        <Input
                          placeholder="Route description"
                          value={route.description}
                          onChange={(e) => handleRouteChange(index, 'description', e.target.value)}
                        />
                      </div>
                    </div>

                    {formData.routes.length > 1 && (
                      <div className="flex justify-end mt-4">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => removeRoute(index)}
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Remove
                        </Button>
                      </div>
                    )}
                  </Card>
                ))}
              </div>
            </TabsContent>

            {/* Advanced Tab */}
            <TabsContent value="advanced" className="space-y-6">
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Advanced Configuration</h3>
                
                <div className="space-y-2">
                  <Label>Remote Entry URL</Label>
                  <Input
                    placeholder="http://localhost:5001/assets/remoteEntry.js"
                    value={formData.remoteEntry || `${formData.baseUrl}/assets/remoteEntry.js`}
                    onChange={(e) => handleChange('remoteEntry', e.target.value)}
                  />
                  <p className="text-sm text-muted-foreground">
                    URL to the module's remote entry file for Module Federation
                  </p>
                </div>

                <Separator />

                <div className="space-y-2">
                  <Label>Exposed Components (JSON)</Label>
                  <Textarea
                    placeholder={`{
  "./main": "./src/pages/MainPage",
  "./dashboard": "./src/pages/DashboardPage"
}`}
                    value={JSON.stringify(formData.exposedComponents, null, 2)}
                    onChange={(e) => {
                      try {
                        const parsed = JSON.parse(e.target.value);
                        handleChange('exposedComponents', parsed);
                      } catch {
                        // Invalid JSON, keep the text for user to fix
                      }
                    }}
                    rows={8}
                    className="font-mono text-sm"
                  />
                  <p className="text-sm text-muted-foreground">
                    Components that this module exposes for Module Federation
                  </p>
                </div>
              </div>
            </TabsContent>

            {/* Module Discovery Tab */}
            <TabsContent value="discover" className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-medium">Module Discovery</h3>
                  <p className="text-sm text-muted-foreground">
                    Scan for available modules running on local ports
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={discoverModules}
                  disabled={discovering}
                >
                  {discovering ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Search className="h-4 w-4 mr-2" />}
                  Discover Modules
                </Button>
              </div>

              {discoveredModules.length > 0 && (
                <div className="space-y-4">
                  <h4 className="font-medium">Discovered Modules:</h4>
                  {discoveredModules.map((discovered, index) => (
                    <Card key={index} className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h5 className="font-medium">{discovered.name || discovered.id}</h5>
                          <p className="text-sm text-muted-foreground">
                            Port: {discovered.port} • URL: {discovered.baseUrl}
                          </p>
                          {discovered.version && (
                            <Badge variant="secondary">v{discovered.version}</Badge>
                          )}
                        </div>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => applyDiscovered(discovered)}
                        >
                          <Copy className="h-4 w-4 mr-2" />
                          Use This
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            {/* Form Actions */}
            <div className="flex justify-between pt-6">
              <Button type="button" variant="outline" onClick={onCancel}>
                Cancel
              </Button>
              
              <div className="space-x-2">
                <Button
                  type="submit"
                  disabled={loading}
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
                  {module ? 'Update Module' : 'Register Module'}
                </Button>
              </div>
            </div>

            {/* Submit Error */}
            {errors.submit && (
              <Alert className="mt-4" variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>{errors.submit}</AlertDescription>
              </Alert>
            )}
          </form>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default ModuleRegistrationForm;
```

### Step 4: Module Management Dashboard

Buat dashboard untuk manage modules yang sudah terdaftar:

```jsx
// base-app/src/components/admin/ModuleManagementDashboard.jsx
import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle 
} from '@/components/ui/dialog';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import {
  Plus,
  Search,
  MoreVertical,
  Edit,
  Trash2,
  Power,
  PowerOff,
  TestTube,
  RefreshCw,
  AlertTriangle,
  CheckCircle,
  Clock,
  Filter
} from 'lucide-react';
import { moduleConfigManager } from '@/core/module-config';
import { platformSDK } from '@shared/sdk';
import ModuleRegistrationForm from './ModuleRegistrationForm';

const ModuleManagementDashboard = () => {
  const [modules, setModules] = useState([]);
  const [filteredModules, setFilteredModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedModule, setSelectedModule] = useState(null);
  const [showRegistrationForm, setShowRegistrationForm] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');

  // Load modules
  const loadModules = async () => {
    setLoading(true);
    try {
      const allModules = moduleConfigManager.getAllModulesWithHealth();
      setModules(allModules);
      setFilteredModules(allModules);
    } catch (error) {
      platformSDK.logger.error('Failed to load modules', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadModules();
    
    // Listen untuk module config updates
    const handleModuleUpdate = () => {
      loadModules();
    };

    platformSDK.events.on('module-config:registered', handleModuleUpdate);
    platformSDK.events.on('module-config:unregistered', handleModuleUpdate);
    platformSDK.events.on('module-config:updated', handleModuleUpdate);

    return () => {
      platformSDK.events.off('module-config:registered', handleModuleUpdate);
      platformSDK.events.off('module-config:unregistered', handleModuleUpdate);
      platformSDK.events.off('module-config:updated', handleModuleUpdate);
    };
  }, []);

  // Filter modules berdasarkan search dan status
  useEffect(() => {
    let filtered = modules;

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(module =>
        module.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        module.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        module.menuGroup.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by status
    if (statusFilter !== 'all') {
      filtered = filtered.filter(module => module.status === statusFilter);
    }

    setFilteredModules(filtered);
  }, [modules, searchTerm, statusFilter]);

  // Toggle module status
  const toggleModuleStatus = async (moduleId, currentStatus) => {
    try {
      const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
      await moduleConfigManager.updateModuleStatus(moduleId, newStatus);
      loadModules();
    } catch (error) {
      platformSDK.logger.error('Failed to toggle module status', error);
    }
  };

  // Delete module
  const deleteModule = async (moduleId) => {
    try {
      await moduleConfigManager.unregisterModule(moduleId);
      setDeleteConfirm(null);
      loadModules();
    } catch (error) {
      platformSDK.logger.error('Failed to delete module', error);
    }
  };

  // Test module connection
  const testModule = async (module) => {
    try {
      const result = await moduleConfigManager.performHealthCheck(module);
      // Update module health status
      module.lastHealthCheck = result;
      setModules(prev => 
        prev.map(m => m.id === module.id ? { ...m, lastHealthCheck: result } : m)
      );
    } catch (error) {
      platformSDK.logger.error('Failed to test module', error);
    }
  };

  const getHealthBadge = (healthStatus) => {
    if (!healthStatus) {
      return <Badge variant="secondary">Unknown</Badge>;
    }

    if (healthStatus.isHealthy) {
      return <Badge variant="default" className="bg-green-500">Healthy</Badge>;
    } else {
      return <Badge variant="destructive">Unhealthy</Badge>;
    }
  };

  const getStatusBadge = (status) => {
    const variants = {
      active: 'default',
      inactive: 'secondary',
      error: 'destructive'
    };

    return <Badge variant={variants[status] || 'secondary'}>{status}</Badge>;
  };

  const formatLastCheck = (healthStatus) => {
    if (!healthStatus?.checkedAt) return 'Never';
    
    const date = new Date(healthStatus.checkedAt);
    const now = new Date();
    const diffMinutes = Math.floor((now - date) / 1000 / 60);
    
    if (diffMinutes < 1) return 'Just now';
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    if (diffMinutes < 1440) return `${Math.floor(diffMinutes / 60)}h ago`;
    return `${Math.floor(diffMinutes / 1440)}d ago`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold">Module Management</h2>
          <p className="text-muted-foreground">
            Manage microfrontend modules in your ERP system
          </p>
        </div>
        <Button onClick={() => setShowRegistrationForm(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Module
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="text-2xl font-bold">{modules.length}</div>
            <p className="text-sm text-muted-foreground">Total Modules</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-2xl font-bold text-green-600">
              {modules.filter(m => m.status === 'active').length}
            </div>
            <p className="text-sm text-muted-foreground">Active Modules</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-2xl font-bold text-blue-600">
              {modules.filter(m => m.healthStatus?.isHealthy).length}
            </div>
            <p className="text-sm text-muted-foreground">Healthy Modules</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-2xl font-bold text-orange-600">
              {modules.filter(m => m.isDynamic).length}
            </div>
            <p className="text-sm text-muted-foreground">Dynamic Modules</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex items-center space-x-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search modules..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">
              <Filter className="h-4 w-4 mr-2" />
              Status: {statusFilter}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={() => setStatusFilter('all')}>
              All Statuses
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setStatusFilter('active')}>
              Active Only
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setStatusFilter('inactive')}>
              Inactive Only
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Button variant="outline" onClick={loadModules}>
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Modules Table */}
      <Card>
        <CardHeader>
          <CardTitle>Registered Modules</CardTitle>
          <CardDescription>
            All modules currently registered in the system
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Module</TableHead>
                <TableHead>Port</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Health</TableHead>
                <TableHead>Last Check</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredModules.map((module) => (
                <TableRow key={module.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{module.name}</div>
                      <div className="text-sm text-muted-foreground">
                        {module.id} • {module.menuGroup}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{module.port}</TableCell>
                  <TableCell>{getStatusBadge(module.status)}</TableCell>
                  <TableCell>{getHealthBadge(module.healthStatus)}</TableCell>
                  <TableCell>
                    <div className="flex items-center text-sm text-muted-foreground">
                      <Clock className="h-3 w-3 mr-1" />
                      {formatLastCheck(module.healthStatus)}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={module.isDynamic ? 'default' : 'outline'}>
                      {module.isDynamic ? 'Dynamic' : 'Static'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => {
                            setSelectedModule(module);
                            setShowRegistrationForm(true);
                          }}
                        >
                          <Edit className="h-4 w-4 mr-2" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => testModule(module)}>
                          <TestTube className="h-4 w-4 mr-2" />
                          Test Connection
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => toggleModuleStatus(module.id, module.status)}
                        >
                          {module.status === 'active' ? (
                            <>
                              <PowerOff className="h-4 w-4 mr-2" />
                              Deactivate
                            </>
                          ) : (
                            <>
                              <Power className="h-4 w-4 mr-2" />
                              Activate
                            </>
                          )}
                        </DropdownMenuItem>
                        {module.isDynamic && (
                          <DropdownMenuItem
                            onClick={() => setDeleteConfirm(module)}
                            className="text-red-600"
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Module Registration Dialog */}
      <Dialog open={showRegistrationForm} onOpenChange={setShowRegistrationForm}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
          <ModuleRegistrationForm
            module={selectedModule}
            onSuccess={() => {
              setShowRegistrationForm(false);
              setSelectedModule(null);
              loadModules();
            }}
            onCancel={() => {
              setShowRegistrationForm(false);
              setSelectedModule(null);
            }}
          />
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteConfirm} onOpenChange={(open) => !open && setDeleteConfirm(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Module</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete the module "{deleteConfirm?.name}"? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => setDeleteConfirm(null)}>
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              onClick={() => deleteModule(deleteConfirm.id)}
            >
              Delete Module
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ModuleManagementDashboard;
```

---

## 🚀 Testing & Demo Implementation

### Step 5: Add Module Management Route

Tambahkan route untuk module management di base-app:

```javascript
// base-app/src/routes/AppRoutes.jsx
import ModuleManagementDashboard from '@/components/admin/ModuleManagementDashboard';

// Add to routes
{
  path: '/admin/modules',
  element: <ModuleManagementDashboard />
}
```

### Step 6: Update Navigation

Update navigation untuk include module management:

```javascript
// base-app/src/components/layouts/DashboardLayout.jsx
const adminMenuItems = [
  {
    path: '/admin/modules',
    name: 'Module Management',
    icon: Package,
    description: 'Manage microfrontend modules'
  }
];
```

---

## 🎯 Complete Implementation Demo

Sekarang sistem dapat:

1. **➕ Add Module via UI**: Form lengkap dengan validation
2. **✏️ Edit Module**: Update konfigurasi existing modules
3. **🗑️ Delete Module**: Hapus dynamic modules
4. **🔄 Toggle Status**: Aktifkan/nonaktifkan modules
5. **🔍 Module Discovery**: Auto-detect modules yang berjalan
6. **📊 Health Monitoring**: Real-time health checks
7. **🔄 Real-time Updates**: UI update otomatis saat ada perubahan

### Demo Flow:

1. **Navigate**: Pergi ke `/admin/modules`
2. **Click**: "Add Module" button
3. **Fill Form**: 
   - Module ID: `sales-module`
   - Name: `Sales Management`
   - Port: `5007`
   - Add routes dan konfigurasi lainnya
4. **Test Connection**: Verify module is accessible
5. **Submit**: Module langsung muncul di navigation
6. **Access**: Klik menu baru untuk load module

---

## 🏭 Production Considerations

### Security:
- ✅ Input validation dan sanitization
- ✅ CORS configuration
- ✅ Authentication untuk admin functions
- ✅ Rate limiting untuk API calls

### Performance:
- ✅ Lazy loading untuk modules
- ✅ Health check caching
- ✅ Bundle optimization
- ✅ Error boundaries

### Monitoring:
- ✅ Module health monitoring  
- ✅ Performance metrics
- ✅ Error tracking
- ✅ Usage analytics

### Scalability:
- ✅ Database storage untuk production
- ✅ Load balancing untuk modules
- ✅ Service discovery integration
- ✅ Container orchestration

---

**🎉 Selamat! Anda sekarang memiliki sistem dynamic microfrontend registration yang lengkap!**