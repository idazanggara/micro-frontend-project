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
    this.loadDynamicModules();
    this.startHealthMonitoring();
  }

  initializeFromConfig() {
    try {
      // Load dari JSON config file
      const { modules } = modulesConfig;
      
      for (const moduleConfig of modules) {
        // Mark as static (not dynamic)
        const staticModule = { ...moduleConfig, isDynamic: false };
        this.registerModuleInternal(staticModule);
      }

      this.logger.info('Module config initialized', { 
        moduleCount: this.modules.size,
        routeCount: this.routes.size,
        groupCount: this.menuGroups.size
      });
    } catch (error) {
      this.logger.error('Failed to initialize module config', error);
    }
  }

  // Internal method untuk register module tanpa side effects
  registerModuleInternal(moduleConfig) {
    this.modules.set(moduleConfig.id, moduleConfig);
    
    // Build routes mapping
    for (const route of moduleConfig.routes || []) {
      this.routes.set(route.path, {
        ...route,
        moduleId: moduleConfig.id,
        moduleConfig
      });
    }
    
    // Build menu groups
    if (moduleConfig.menuGroup) {
      if (!this.menuGroups.has(moduleConfig.menuGroup)) {
        this.menuGroups.set(moduleConfig.menuGroup, []);
      }
      this.menuGroups.get(moduleConfig.menuGroup).push(moduleConfig);
    }
  }

  // Load modules dari storage
  loadDynamicModules() {
    try {
      const stored = platformSDK.storage.get(this.STORAGE_KEY);
      if (stored && Array.isArray(stored)) {
        for (const moduleConfig of stored) {
          this.registerModuleInternal({ ...moduleConfig, isDynamic: true });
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
      const dynamicModules = Array.from(this.modules.values())
        .filter(module => module.isDynamic);
      
      platformSDK.storage.set(this.STORAGE_KEY, dynamicModules);
      this.logger.info('Dynamic modules saved', { count: dynamicModules.length });
    } catch (error) {
      this.logger.error('Failed to save dynamic modules', error);
    }
  }

  // Get all modules
  getAllModules() {
    return Array.from(this.modules.values()).filter(m => m.status === 'active');
  }

  // Get module by ID
  getModule(moduleId) {
    return this.modules.get(moduleId);
  }

  // Get route configuration
  getRoute(path) {
    return this.routes.get(path);
  }

  // Get all routes for navigation
  getAllRoutes() {
    return Array.from(this.routes.values())
      .filter(route => route.moduleConfig.status === 'active')
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  // Get menu structure grouped by category
  getMenuStructure() {
    const menuStructure = {};
    
    for (const [groupName, modules] of this.menuGroups) {
      menuStructure[groupName] = [];
      
      for (const module of modules) {
        if (module.status !== 'active') continue;
        
        // Add main routes for this module
        for (const route of module.routes || []) {
          menuStructure[groupName].push({
            id: `${module.id}-${route.path}`,
            name: route.name,
            path: route.path,
            icon: route.icon,
            description: route.description,
            moduleId: module.id,
            moduleName: module.name
          });
        }
      }
      
      // Sort items within group
      menuStructure[groupName].sort((a, b) => a.name.localeCompare(b.name));
    }

    return menuStructure;
  }

  // Get module by route path
  getModuleByPath(path) {
    const route = this.getRoute(path);
    return route ? route.moduleConfig : null;
  }

  // Check if module is available
  isModuleAvailable(moduleId) {
    const module = this.getModule(moduleId);
    return module && module.status === 'active';
  }

  // Get module iframe URL
  getModuleIframeUrl(moduleId, subPath = '') {
    const module = this.getModule(moduleId);
    if (!module) return null;
    
    const baseUrl = module.baseUrl || `http://localhost:${module.port}`;
    return subPath ? `${baseUrl}${subPath}` : baseUrl;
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
        isDynamic: saveToStorage,
        registeredAt: new Date().toISOString(),
        lastHealthCheck: healthCheck,
        baseUrl: moduleConfig.baseUrl || `http://localhost:${moduleConfig.port}`,
        status: healthCheck.isHealthy ? 'active' : 'inactive',
        remoteEntry: moduleConfig.remoteEntry || `${moduleConfig.baseUrl || `http://localhost:${moduleConfig.port}`}/assets/remoteEntry.js`
      };

      // Register ke maps
      this.registerModuleInternal(module);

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

  // Add new module dynamically (for runtime additions)
  addModule(moduleConfig) {
    try {
      // Validate required fields
      const required = ['id', 'name', 'version', 'port', 'routes'];
      const missing = required.filter(field => !moduleConfig[field]);
      
      if (missing.length > 0) {
        throw new Error(`Missing required fields: ${missing.join(', ')}`);
      }

      // Set defaults
      const module = {
        baseUrl: `http://localhost:${moduleConfig.port}`,
        menuGroup: 'Other',
        status: 'active',
        remoteEntry: `http://localhost:${moduleConfig.port}/assets/remoteEntry.js`,
        exposedComponents: {},
        ...moduleConfig
      };

      // Add to maps
      this.modules.set(module.id, module);
      
      // Add routes
      for (const route of module.routes) {
        this.routes.set(route.path, {
          ...route,
          moduleId: module.id,
          moduleConfig: module
        });
      }

      // Add to menu group
      if (!this.menuGroups.has(module.menuGroup)) {
        this.menuGroups.set(module.menuGroup, []);
      }
      this.menuGroups.get(module.menuGroup).push(module);

      this.logger.info('Module added dynamically', { moduleId: module.id });
      
      // Emit event untuk update UI
      platformSDK.events.emit('module-config:updated', {
        action: 'added',
        module
      });

      return module;
    } catch (error) {
      this.logger.error('Failed to add module', { moduleId: moduleConfig.id, error: error.message });
      throw error;
    }
  }

  // Remove module
  removeModule(moduleId) {
    const module = this.modules.get(moduleId);
    if (!module) return false;

    try {
      // Remove from modules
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

      this.logger.info('Module removed', { moduleId });
      
      platformSDK.events.emit('module-config:updated', {
        action: 'removed',
        moduleId
      });

      return true;
    } catch (error) {
      this.logger.error('Failed to remove module', { moduleId, error: error.message });
      throw error;
    }
  }

  // Update module status
  updateModuleStatus(moduleId, status) {
    const module = this.modules.get(moduleId);
    if (!module) return false;

    const oldStatus = module.status;
    module.status = status;

    this.logger.info('Module status updated', { moduleId, oldStatus, newStatus: status });
    
    platformSDK.events.emit('module-config:updated', {
      action: 'status-changed',
      moduleId,
      oldStatus,
      newStatus: status
    });

    return true;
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
      const updatedConfig = { ...module, ...updates, id: moduleId };

      // Validation
      const validation = this.validateModuleConfig(updatedConfig);
      if (!validation.isValid) {
        throw new Error(`Invalid module config: ${validation.errors.join(', ')}`);
      }

      // Remove old config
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
    const startTime = Date.now();
    try {
      const healthUrl = `${moduleConfig.baseUrl || `http://localhost:${moduleConfig.port}`}/health`;
      const response = await fetch(healthUrl, { 
        method: 'GET',
        signal: AbortSignal.timeout(5000)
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
        const response = await fetch(moduleConfig.baseUrl || `http://localhost:${moduleConfig.port}`, { 
          method: 'HEAD',
          signal: AbortSignal.timeout(5000)
        });
        return {
          isHealthy: response.ok,
          status: response.status,
          checkedAt: new Date().toISOString(),
          responseTime: Date.now() - startTime,
          note: 'Main URL accessible, no health endpoint'
        };
      } catch {
        return {
          isHealthy: false,
          error: error.message,
          checkedAt: new Date().toISOString(),
          responseTime: Date.now() - startTime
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
      const response = await fetch(`${baseUrl}/module-info`, { 
        signal: AbortSignal.timeout(3000)
      });
      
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

  // Export current configuration
  exportConfig() {
    return {
      modules: Array.from(this.modules.values()),
      exportedAt: new Date().toISOString(),
      version: "1.0.0"
    };
  }
}

// Export singleton instance
export const moduleConfigManager = new ModuleConfigManager();
export default moduleConfigManager;