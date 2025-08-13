// ERP Platform SDK - Internal standardization
import { createAuthManager } from './auth';
import { createHttpClient } from './http';
import { createEventBus } from './event-bus';
import { createStorageManager } from './storage';
import { createLogger } from './logger';

export class ERPPlatformSDK {
  constructor() {
    this.auth = createAuthManager();
    this.http = createHttpClient();
    this.events = createEventBus();
    this.storage = createStorageManager();
    this.logger = createLogger();
    
    // Initialize cross-module communication
    this.initializeCrossModuleCommunication();
  }

  initializeCrossModuleCommunication() {
    // Global event listeners for module communication
    window.addEventListener('module:register', this.handleModuleRegister.bind(this));
    window.addEventListener('module:unregister', this.handleModuleUnregister.bind(this));
    
    // Expose SDK globally for modules
    window.ERPPlatformSDK = this;
  }

  handleModuleRegister(event) {
    const { moduleId, capabilities } = event.detail;
    this.logger.info(`Module registered: ${moduleId}`, capabilities);
    this.events.emit('sdk:module:registered', { moduleId, capabilities });
  }

  handleModuleUnregister(event) {
    const { moduleId } = event.detail;
    this.logger.info(`Module unregistered: ${moduleId}`);
    this.events.emit('sdk:module:unregistered', { moduleId });
  }

  // Module lifecycle helpers
  registerModule(moduleId, capabilities = {}) {
    const moduleInfo = {
      id: moduleId,
      registeredAt: new Date().toISOString(),
      capabilities,
      status: 'active'
    };

    this.storage.setLocal(`module:${moduleId}`, moduleInfo);
    this.events.emit('module:registered', moduleInfo);
    
    return moduleInfo;
  }

  unregisterModule(moduleId) {
    this.storage.removeLocal(`module:${moduleId}`);
    this.events.emit('module:unregistered', { moduleId });
  }

  getModuleInfo(moduleId) {
    return this.storage.getLocal(`module:${moduleId}`);
  }

  // Cross-module data sharing
  shareData(moduleId, data, scope = 'session') {
    const key = `shared:${moduleId}:${Date.now()}`;
    
    if (scope === 'session') {
      this.storage.setSession(key, data);
    } else {
      this.storage.setLocal(key, data);
    }
    
    this.events.emit('data:shared', { moduleId, key, scope });
    return key;
  }

  getSharedData(key) {
    return this.storage.getSession(key) || this.storage.getLocal(key);
  }
}

// Initialize global SDK instance
export const platformSDK = new ERPPlatformSDK();
export default platformSDK;