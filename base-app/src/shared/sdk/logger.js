export const createLogger = () => {
  const LOG_LEVELS = {
    ERROR: 0,
    WARN: 1,
    INFO: 2,
    DEBUG: 3,
    TRACE: 4
  };

  const currentLevel = import.meta.env.VITE_LOG_LEVEL 
    ? LOG_LEVELS[import.meta.env.VITE_LOG_LEVEL.toUpperCase()] 
    : LOG_LEVELS.INFO;

  const logs = [];
  const maxLogs = 1000;

  const formatMessage = (level, message, data, context) => {
    return {
      timestamp: new Date().toISOString(),
      level,
      message,
      data,
      context: {
        url: window.location.href,
        userAgent: navigator.userAgent,
        ...context
      },
      id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    };
  };

  const addLog = (logEntry) => {
    logs.push(logEntry);
    
    // Keep only recent logs
    if (logs.length > maxLogs) {
      logs.splice(0, logs.length - maxLogs);
    }

    // Emit log event for external consumption
    window.dispatchEvent(new CustomEvent('erp:log', {
      detail: logEntry
    }));
  };

  const shouldLog = (level) => {
    return LOG_LEVELS[level] <= currentLevel;
  };

  return {
    error(message, data = null, context = {}) {
      if (!shouldLog('ERROR')) return;

      const logEntry = formatMessage('ERROR', message, data, context);
      addLog(logEntry);
      
      console.error(`[ERP ERROR] ${message}`, data, context);
      
      // Send critical errors to monitoring service
      if (import.meta.env.PROD) {
        // In production, send to monitoring service
        this.sendToMonitoring(logEntry);
      }
    },

    warn(message, data = null, context = {}) {
      if (!shouldLog('WARN')) return;

      const logEntry = formatMessage('WARN', message, data, context);
      addLog(logEntry);
      
      console.warn(`[ERP WARN] ${message}`, data, context);
    },

    info(message, data = null, context = {}) {
      if (!shouldLog('INFO')) return;

      const logEntry = formatMessage('INFO', message, data, context);
      addLog(logEntry);
      
      console.info(`[ERP INFO] ${message}`, data, context);
    },

    debug(message, data = null, context = {}) {
      if (!shouldLog('DEBUG')) return;

      const logEntry = formatMessage('DEBUG', message, data, context);
      addLog(logEntry);
      
      console.debug(`[ERP DEBUG] ${message}`, data, context);
    },

    trace(message, data = null, context = {}) {
      if (!shouldLog('TRACE')) return;

      const logEntry = formatMessage('TRACE', message, data, context);
      addLog(logEntry);
      
      console.trace(`[ERP TRACE] ${message}`, data, context);
    },

    // Module-specific logging
    createModuleLogger(moduleId) {
      return {
        error: (message, data, context) => 
          this.error(message, data, { ...context, module: moduleId }),
        warn: (message, data, context) => 
          this.warn(message, data, { ...context, module: moduleId }),
        info: (message, data, context) => 
          this.info(message, data, { ...context, module: moduleId }),
        debug: (message, data, context) => 
          this.debug(message, data, { ...context, module: moduleId }),
        trace: (message, data, context) => 
          this.trace(message, data, { ...context, module: moduleId })
      };
    },

    // Performance logging
    startTimer(label) {
      const startTime = performance.now();
      return {
        end: () => {
          const duration = performance.now() - startTime;
          this.info(`Timer: ${label}`, { 
            duration: `${duration.toFixed(2)}ms`,
            label 
          });
          return duration;
        }
      };
    },

    // User action tracking
    trackUserAction(action, details = {}) {
      this.info('User Action', {
        action,
        details,
        timestamp: new Date().toISOString(),
        sessionId: this.getSessionId()
      });
    },

    // Error boundary integration
    captureException(error, errorInfo = {}) {
      this.error('React Error Boundary', {
        error: {
          message: error.message,
          stack: error.stack,
          name: error.name
        },
        errorInfo,
        componentStack: errorInfo.componentStack
      });
    },

    // Log retrieval and management
    getLogs(filter = {}) {
      let filteredLogs = [...logs];

      if (filter.level) {
        const levelValue = LOG_LEVELS[filter.level.toUpperCase()];
        filteredLogs = filteredLogs.filter(log => 
          LOG_LEVELS[log.level] <= levelValue
        );
      }

      if (filter.module) {
        filteredLogs = filteredLogs.filter(log => 
          log.context?.module === filter.module
        );
      }

      if (filter.since) {
        const since = new Date(filter.since);
        filteredLogs = filteredLogs.filter(log => 
          new Date(log.timestamp) >= since
        );
      }

      return filteredLogs.slice(-filter.limit || filteredLogs.length);
    },

    clearLogs() {
      logs.length = 0;
    },

    exportLogs() {
      return {
        logs: this.getLogs(),
        exportTime: new Date().toISOString(),
        browser: navigator.userAgent,
        url: window.location.href
      };
    },

    // Session tracking
    getSessionId() {
      let sessionId = sessionStorage.getItem('erp_session_id');
      if (!sessionId) {
        sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        sessionStorage.setItem('erp_session_id', sessionId);
      }
      return sessionId;
    },

    // Monitoring service integration
    async sendToMonitoring(logEntry) {
      try {
        // Mock monitoring service call
        await fetch('/api/monitoring/logs', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(logEntry)
        });
      } catch (error) {
        // Fail silently for monitoring
        console.error('Failed to send log to monitoring service:', error);
      }
    },

    // Log statistics
    getStats() {
      const stats = {
        total: logs.length,
        byLevel: {},
        byModule: {},
        oldestLog: logs[0]?.timestamp,
        newestLog: logs[logs.length - 1]?.timestamp
      };

      logs.forEach(log => {
        // Count by level
        stats.byLevel[log.level] = (stats.byLevel[log.level] || 0) + 1;

        // Count by module
        const module = log.context?.module || 'shell';
        stats.byModule[module] = (stats.byModule[module] || 0) + 1;
      });

      return stats;
    }
  };
};