import { platformSDK } from '@shared/sdk';

export class ModuleRegistry {
  constructor() {
    this.modules = new Map();
    this.loadPromises = new Map();
    this.manifestCache = new Map();
    this.logger = platformSDK.logger.createModuleLogger('module-registry');
    
    // Initialize from storage
    this.initializeFromStorage();
  }

  async initializeFromStorage() {
    try {
      const storedModules = platformSDK.storage.getLocal('registered_modules', { defaultValue: [] });
      
      for (const moduleInfo of storedModules) {
        this.modules.set(moduleInfo.id, {
          ...moduleInfo,
          status: 'registered',
          loadedAt: null
        });
      }

      this.logger.info('Module registry initialized', { 
        moduleCount: this.modules.size 
      });
    } catch (error) {
      this.logger.error('Failed to initialize module registry', error);
    }
  }

  // Dynamic module registration
  async registerModule(moduleConfig) {
    const {
      id,
      name,
      version,
      remoteEntry,
      routes = [],
      permissions = [],
      dependencies = [],
      status = 'active'
    } = moduleConfig;

    try {
      // Validate module config
      this.validateModuleConfig(moduleConfig);

      // Check for conflicts
      await this.checkModuleConflicts(id, routes);

      const moduleInfo = {
        id,
        name,
        version,
        remoteEntry,
        routes,
        permissions,
        dependencies,
        status,
        registeredAt: new Date().toISOString(),
        loadedAt: null,
        metadata: {
          lastUpdated: new Date().toISOString(),
          loadCount: 0,
          errorCount: 0
        }
      };

      this.modules.set(id, moduleInfo);
      await this.persistModules();

      this.logger.info('Module registered', { moduleId: id, name, version });
      platformSDK.events.emit('module:registered', moduleInfo);

      return moduleInfo;
    } catch (error) {
      this.logger.error('Module registration failed', { moduleId: id, error: error.message });
      throw error;
    }
  }

  // Unregister module
  async unregisterModule(moduleId) {
    const moduleInfo = this.modules.get(moduleId);
    if (!moduleInfo) {
      throw new Error(`Module ${moduleId} not found`);
    }

    try {
      // Cleanup loaded module resources
      if (moduleInfo.loadedAt) {
        await this.unloadModule(moduleId);
      }

      this.modules.delete(moduleId);
      await this.persistModules();

      this.logger.info('Module unregistered', { moduleId });
      platformSDK.events.emit('module:unregistered', { moduleId });

      return true;
    } catch (error) {
      this.logger.error('Module unregistration failed', { moduleId, error: error.message });
      throw error;
    }
  }

  // Dynamic module loading
  async loadModule(moduleId) {
    const moduleInfo = this.modules.get(moduleId);
    if (!moduleInfo) {
      throw new Error(`Module ${moduleId} not registered`);
    }

    if (moduleInfo.status !== 'active') {
      throw new Error(`Module ${moduleId} is not active (status: ${moduleInfo.status})`);
    }

    // Return existing load promise if already loading
    if (this.loadPromises.has(moduleId)) {
      return this.loadPromises.get(moduleId);
    }

    const loadPromise = this._loadModuleInternal(moduleId);
    this.loadPromises.set(moduleId, loadPromise);

    try {
      const result = await loadPromise;
      this.loadPromises.delete(moduleId);
      return result;
    } catch (error) {
      this.loadPromises.delete(moduleId);
      throw error;
    }
  }

  async _loadModuleInternal(moduleId) {
    const moduleInfo = this.modules.get(moduleId);
    const timer = this.logger.startTimer(`load-module-${moduleId}`);

    try {
      // Check dependencies
      await this.loadDependencies(moduleInfo.dependencies);

      // Load remote entry
      const moduleExports = await this.loadRemoteEntry(moduleInfo.remoteEntry, moduleId);

      // Update module info
      moduleInfo.loadedAt = new Date().toISOString();
      moduleInfo.metadata.loadCount++;
      moduleInfo.metadata.lastUpdated = new Date().toISOString();

      await this.persistModules();

      timer.end();
      this.logger.info('Module loaded successfully', { 
        moduleId, 
        loadTime: timer.end() 
      });

      platformSDK.events.emit('module:loaded', { 
        moduleId, 
        moduleInfo, 
        exports: moduleExports 
      });

      return moduleExports;
    } catch (error) {
      moduleInfo.metadata.errorCount++;
      timer.end();
      
      this.logger.error('Module loading failed', { 
        moduleId, 
        error: error.message,
        remoteEntry: moduleInfo.remoteEntry
      });

      platformSDK.events.emit('module:load-error', { 
        moduleId, 
        error: error.message 
      });

      throw error;
    }
  }

  async loadRemoteEntry(remoteEntry, moduleId) {
    try {
      // Dynamic import with error handling
      const moduleScope = await import(/* @vite-ignore */ remoteEntry);
      
      if (!moduleScope) {
        throw new Error(`Failed to load remote entry: ${remoteEntry}`);
      }

      // Initialize module if it has an init function
      if (moduleScope.init && typeof moduleScope.init === 'function') {
        await moduleScope.init(platformSDK);
      }

      return moduleScope;
    } catch (error) {
      throw new Error(`Failed to load remote entry ${remoteEntry}: ${error.message}`);
    }
  }

  // Dependency management
  async loadDependencies(dependencies = []) {
    for (const depId of dependencies) {
      if (!this.modules.has(depId)) {
        throw new Error(`Dependency ${depId} not found`);
      }

      const depModule = this.modules.get(depId);
      if (!depModule.loadedAt) {
        await this.loadModule(depId);
      }
    }
  }

  // Module validation
  validateModuleConfig(config) {
    const required = ['id', 'name', 'version', 'remoteEntry'];
    const missing = required.filter(field => !config[field]);
    
    if (missing.length > 0) {
      throw new Error(`Missing required fields: ${missing.join(', ')}`);
    }

    // Validate remote entry URL
    try {
      new URL(config.remoteEntry);
    } catch (error) {
      throw new Error(`Invalid remote entry URL: ${config.remoteEntry}`);
    }

    // Validate routes format
    if (config.routes && !Array.isArray(config.routes)) {
      throw new Error('Routes must be an array');
    }
  }

  // Conflict detection
  async checkModuleConflicts(moduleId, routes = []) {
    for (const [existingId, existingModule] of this.modules) {
      if (existingId === moduleId) continue;

      // Check route conflicts
      const existingRoutes = existingModule.routes || [];
      const conflicts = routes.filter(route => 
        existingRoutes.some(existingRoute => 
          this.routesConflict(route, existingRoute)
        )
      );

      if (conflicts.length > 0) {
        throw new Error(
          `Route conflicts with module ${existingId}: ${conflicts.join(', ')}`
        );
      }
    }
  }

  routesConflict(route1, route2) {
    // Simple route conflict detection
    // In production, use more sophisticated route matching
    return route1 === route2 || 
           route1.startsWith(route2 + '/') || 
           route2.startsWith(route1 + '/');
  }

  // Module lifecycle management
  async updateModuleStatus(moduleId, status) {
    const moduleInfo = this.modules.get(moduleId);
    if (!moduleInfo) {
      throw new Error(`Module ${moduleId} not found`);
    }

    const oldStatus = moduleInfo.status;
    moduleInfo.status = status;
    moduleInfo.metadata.lastUpdated = new Date().toISOString();

    await this.persistModules();

    this.logger.info('Module status updated', { 
      moduleId, 
      oldStatus, 
      newStatus: status 
    });

    platformSDK.events.emit('module:status-changed', { 
      moduleId, 
      oldStatus, 
      newStatus: status,
      moduleInfo
    });

    return moduleInfo;
  }

  async unloadModule(moduleId) {
    const moduleInfo = this.modules.get(moduleId);
    if (!moduleInfo || !moduleInfo.loadedAt) {
      return;
    }

    // Notify module about unloading
    platformSDK.events.emit('module:unloading', { moduleId });

    // Reset load state
    moduleInfo.loadedAt = null;
    moduleInfo.metadata.lastUpdated = new Date().toISOString();

    await this.persistModules();

    this.logger.info('Module unloaded', { moduleId });
    platformSDK.events.emit('module:unloaded', { moduleId });
  }

  // Persistence
  async persistModules() {
    const modulesArray = Array.from(this.modules.values());
    platformSDK.storage.setLocal('registered_modules', modulesArray);
  }

  // Query methods
  getModule(moduleId) {
    return this.modules.get(moduleId);
  }

  getModules(filter = {}) {
    let modules = Array.from(this.modules.values());

    if (filter.status) {
      modules = modules.filter(m => m.status === filter.status);
    }

    if (filter.loaded !== undefined) {
      modules = modules.filter(m => !!m.loadedAt === filter.loaded);
    }

    return modules.sort((a, b) => a.name.localeCompare(b.name));
  }

  getModuleRoutes() {
    const routes = [];
    
    for (const moduleInfo of this.modules.values()) {
      if (moduleInfo.status === 'active' && moduleInfo.routes) {
        routes.push(...moduleInfo.routes.map(route => ({
          path: route,
          moduleId: moduleInfo.id,
          moduleName: moduleInfo.name
        })));
      }
    }

    return routes;
  }

  // Health checks
  async healthCheck() {
    const results = {
      totalModules: this.modules.size,
      activeModules: 0,
      loadedModules: 0,
      errorModules: 0,
      moduleDetails: []
    };

    for (const [id, moduleInfo] of this.modules) {
      const detail = {
        id,
        name: moduleInfo.name,
        status: moduleInfo.status,
        loaded: !!moduleInfo.loadedAt,
        errorCount: moduleInfo.metadata.errorCount,
        loadCount: moduleInfo.metadata.loadCount
      };

      if (moduleInfo.status === 'active') results.activeModules++;
      if (moduleInfo.loadedAt) results.loadedModules++;
      if (moduleInfo.metadata.errorCount > 0) results.errorModules++;

      results.moduleDetails.push(detail);
    }

    return results;
  }
}

// Export singleton instance
export const moduleRegistry = new ModuleRegistry();
export default moduleRegistry;