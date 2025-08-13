export const createEventBus = () => {
  const events = new Map();
  const middlewares = [];

  return {
    // Event subscription
    on(eventName, handler, options = {}) {
      if (!events.has(eventName)) {
        events.set(eventName, new Set());
      }

      const wrappedHandler = options.once 
        ? (...args) => {
            handler(...args);
            this.off(eventName, wrappedHandler);
          }
        : handler;

      events.get(eventName).add(wrappedHandler);
      
      // Return unsubscribe function
      return () => this.off(eventName, wrappedHandler);
    },

    // One-time event subscription
    once(eventName, handler) {
      return this.on(eventName, handler, { once: true });
    },

    // Event unsubscription
    off(eventName, handler) {
      const handlers = events.get(eventName);
      if (handlers) {
        handlers.delete(handler);
        if (handlers.size === 0) {
          events.delete(eventName);
        }
      }
    },

    // Emit events
    emit(eventName, payload = null, options = {}) {
      const eventData = {
        name: eventName,
        payload,
        timestamp: new Date().toISOString(),
        source: options.source || 'unknown',
        id: `evt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      };

      // Apply middlewares
      const processedEvent = middlewares.reduce((event, middleware) => {
        return middleware(event) || event;
      }, eventData);

      // Emit to subscribers
      const handlers = events.get(eventName);
      if (handlers) {
        handlers.forEach(handler => {
          try {
            handler(processedEvent.payload, processedEvent);
          } catch (error) {
            console.error(`Error in event handler for ${eventName}:`, error);
          }
        });
      }

      // Emit to global window for cross-module communication
      if (options.global !== false) {
        window.dispatchEvent(new CustomEvent(`erp:${eventName}`, {
          detail: processedEvent
        }));
      }

      return eventData.id;
    },

    // Promise-based event waiting
    waitFor(eventName, timeout = 5000) {
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          reject(new Error(`Event ${eventName} timeout after ${timeout}ms`));
        }, timeout);

        this.once(eventName, (payload, event) => {
          clearTimeout(timer);
          resolve({ payload, event });
        });
      });
    },

    // Event middleware
    use(middleware) {
      middlewares.push(middleware);
      return () => {
        const index = middlewares.indexOf(middleware);
        if (index > -1) middlewares.splice(index, 1);
      };
    },

    // Get event statistics
    getStats() {
      const stats = {
        totalEvents: events.size,
        events: {}
      };

      events.forEach((handlers, eventName) => {
        stats.events[eventName] = handlers.size;
      });

      return stats;
    },

    // Clear all events
    clear() {
      events.clear();
    },

    // Module-specific event namespacing
    createNamespace(namespace) {
      return {
        on: (eventName, handler, options) => 
          this.on(`${namespace}:${eventName}`, handler, options),
        once: (eventName, handler) => 
          this.once(`${namespace}:${eventName}`, handler),
        off: (eventName, handler) => 
          this.off(`${namespace}:${eventName}`, handler),
        emit: (eventName, payload, options) => 
          this.emit(`${namespace}:${eventName}`, payload, { ...options, source: namespace }),
        waitFor: (eventName, timeout) => 
          this.waitFor(`${namespace}:${eventName}`, timeout)
      };
    },

    // Common ERP event patterns
    notifyModuleLoaded(moduleId, moduleInfo) {
      this.emit('module:loaded', { moduleId, moduleInfo }, { source: 'shell' });
    },

    notifyModuleError(moduleId, error) {
      this.emit('module:error', { moduleId, error }, { source: 'shell' });
    },

    notifyDataChanged(entityType, operation, data) {
      this.emit('data:changed', { entityType, operation, data });
    },

    notifyUserAction(action, context) {
      this.emit('user:action', { action, context });
    },

    // Cross-module communication patterns
    requestData(moduleId, dataType, params = {}) {
      return new Promise((resolve, reject) => {
        const requestId = `req_${Date.now()}`;
        
        // Listen for response
        this.once(`data:response:${requestId}`, (response) => {
          if (response.error) {
            reject(new Error(response.error));
          } else {
            resolve(response.data);
          }
        });

        // Send request
        this.emit('data:request', {
          requestId,
          moduleId,
          dataType,
          params
        });

        // Timeout
        setTimeout(() => {
          reject(new Error(`Data request timeout for ${moduleId}:${dataType}`));
        }, 10000);
      });
    },

    respondToDataRequest(requestId, data, error = null) {
      this.emit(`data:response:${requestId}`, {
        data,
        error,
        timestamp: new Date().toISOString()
      });
    }
  };
};