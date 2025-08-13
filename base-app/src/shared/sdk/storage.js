export const createStorageManager = () => {
  const PREFIX = 'erp_';
  const ENCRYPTION_KEY = 'erp-storage-key';

  // Utility functions
  const encrypt = (data) => {
    try {
      // Simple encryption for demo (use proper encryption in production)
      return btoa(JSON.stringify(data));
    } catch (error) {
      console.error('Encryption error:', error);
      return null;
    }
  };

  const decrypt = (encryptedData) => {
    try {
      return JSON.parse(atob(encryptedData));
    } catch (error) {
      console.error('Decryption error:', error);
      return null;
    }
  };

  const getKey = (key) => `${PREFIX}${key}`;

  return {
    // Local Storage operations
    setLocal(key, value, options = {}) {
      try {
        const data = {
          value,
          timestamp: Date.now(),
          expires: options.expires ? Date.now() + options.expires : null,
          encrypted: options.encrypted || false
        };

        const finalValue = options.encrypted ? encrypt(data) : JSON.stringify(data);
        localStorage.setItem(getKey(key), finalValue);
        
        return true;
      } catch (error) {
        console.error('LocalStorage set error:', error);
        return false;
      }
    },

    getLocal(key, options = {}) {
      try {
        const rawValue = localStorage.getItem(getKey(key));
        if (!rawValue) return options.defaultValue || null;

        const data = options.encrypted ? decrypt(rawValue) : JSON.parse(rawValue);
        if (!data) return options.defaultValue || null;

        // Check expiration
        if (data.expires && Date.now() > data.expires) {
          this.removeLocal(key);
          return options.defaultValue || null;
        }

        return data.value;
      } catch (error) {
        console.error('LocalStorage get error:', error);
        return options.defaultValue || null;
      }
    },

    removeLocal(key) {
      try {
        localStorage.removeItem(getKey(key));
        return true;
      } catch (error) {
        console.error('LocalStorage remove error:', error);
        return false;
      }
    },

    // Session Storage operations
    setSession(key, value, options = {}) {
      try {
        const data = {
          value,
          timestamp: Date.now(),
          encrypted: options.encrypted || false
        };

        const finalValue = options.encrypted ? encrypt(data) : JSON.stringify(data);
        sessionStorage.setItem(getKey(key), finalValue);
        
        return true;
      } catch (error) {
        console.error('SessionStorage set error:', error);
        return false;
      }
    },

    getSession(key, options = {}) {
      try {
        const rawValue = sessionStorage.getItem(getKey(key));
        if (!rawValue) return options.defaultValue || null;

        const data = options.encrypted ? decrypt(rawValue) : JSON.parse(rawValue);
        if (!data) return options.defaultValue || null;

        return data.value;
      } catch (error) {
        console.error('SessionStorage get error:', error);
        return options.defaultValue || null;
      }
    },

    removeSession(key) {
      try {
        sessionStorage.removeItem(getKey(key));
        return true;
      } catch (error) {
        console.error('SessionStorage remove error:', error);
        return false;
      }
    },

    // Cache-like operations with TTL
    setCache(key, value, ttl = 3600000) { // 1 hour default
      return this.setLocal(key, value, { expires: ttl });
    },

    getCache(key, defaultValue = null) {
      return this.getLocal(key, { defaultValue });
    },

    // Batch operations
    setBatch(items, storage = 'local') {
      const results = {};
      
      Object.entries(items).forEach(([key, value]) => {
        const method = storage === 'session' ? 'setSession' : 'setLocal';
        results[key] = this[method](key, value);
      });

      return results;
    },

    getBatch(keys, storage = 'local') {
      const results = {};
      
      keys.forEach(key => {
        const method = storage === 'session' ? 'getSession' : 'getLocal';
        results[key] = this[method](key);
      });

      return results;
    },

    // Clear operations
    clearAll() {
      // Clear localStorage items with prefix
      Object.keys(localStorage).forEach(key => {
        if (key.startsWith(PREFIX)) {
          localStorage.removeItem(key);
        }
      });

      // Clear sessionStorage items with prefix
      Object.keys(sessionStorage).forEach(key => {
        if (key.startsWith(PREFIX)) {
          sessionStorage.removeItem(key);
        }
      });
    },

    clearExpired() {
      const now = Date.now();
      
      // Check localStorage
      Object.keys(localStorage).forEach(key => {
        if (key.startsWith(PREFIX)) {
          try {
            const rawValue = localStorage.getItem(key);
            const data = JSON.parse(rawValue);
            
            if (data.expires && now > data.expires) {
              localStorage.removeItem(key);
            }
          } catch (error) {
            // Invalid data, remove it
            localStorage.removeItem(key);
          }
        }
      });
    },

    // Module-specific storage
    createModuleStorage(moduleId) {
      const modulePrefix = `module_${moduleId}_`;
      
      return {
        set: (key, value, options) => this.setLocal(`${modulePrefix}${key}`, value, options),
        get: (key, defaultValue) => this.getLocal(`${modulePrefix}${key}`, { defaultValue }),
        remove: (key) => this.removeLocal(`${modulePrefix}${key}`),
        clear: () => {
          Object.keys(localStorage).forEach(key => {
            if (key.includes(modulePrefix)) {
              localStorage.removeItem(key);
            }
          });
        }
      };
    },

    // Storage events
    onStorageChange(callback) {
      const handler = (event) => {
        if (event.key?.startsWith(PREFIX)) {
          const cleanKey = event.key.replace(PREFIX, '');
          callback({
            key: cleanKey,
            oldValue: event.oldValue,
            newValue: event.newValue,
            storageArea: event.storageArea
          });
        }
      };

      window.addEventListener('storage', handler);
      
      return () => window.removeEventListener('storage', handler);
    },

    // Storage statistics
    getStats() {
      let localCount = 0;
      let sessionCount = 0;
      let totalSize = 0;

      // Count localStorage items
      Object.keys(localStorage).forEach(key => {
        if (key.startsWith(PREFIX)) {
          localCount++;
          totalSize += localStorage.getItem(key)?.length || 0;
        }
      });

      // Count sessionStorage items
      Object.keys(sessionStorage).forEach(key => {
        if (key.startsWith(PREFIX)) {
          sessionCount++;
          totalSize += sessionStorage.getItem(key)?.length || 0;
        }
      });

      return {
        localStorage: localCount,
        sessionStorage: sessionCount,
        totalItems: localCount + sessionCount,
        approximateSize: `${Math.round(totalSize / 1024)}KB`
      };
    }
  };
};