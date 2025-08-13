export const createHttpClient = () => {
  const baseURL = import.meta.env.VITE_API_BASE_URL || 'https://api.erp-demo.com';

  // Request interceptor
  const requestInterceptor = (config) => {
    const token = window.ERPPlatformSDK?.auth?.getToken?.();
    if (token) {
      config.headers = {
        ...config.headers,
        Authorization: `Bearer ${token}`
      };
    }

    // Add correlation ID for request tracing
    config.headers['X-Correlation-ID'] = `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    return config;
  };

  // Response interceptor
  const responseInterceptor = (response) => {
    // Log successful requests
    window.ERPPlatformSDK?.logger?.info('HTTP Response', {
      url: response.config?.url,
      status: response.status,
      correlationId: response.config?.headers?.['X-Correlation-ID']
    });

    return response;
  };

  // Error interceptor
  const errorInterceptor = async (error) => {
    const originalRequest = error.config;

    // Handle 401 - Unauthorized
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      try {
        await window.ERPPlatformSDK?.auth?.refreshToken?.();
        return makeRequest(originalRequest);
      } catch (refreshError) {
        window.ERPPlatformSDK?.auth?.logout?.();
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    // Log errors
    window.ERPPlatformSDK?.logger?.error('HTTP Error', {
      url: error.config?.url,
      status: error.response?.status,
      message: error.message,
      correlationId: error.config?.headers?.['X-Correlation-ID']
    });

    return Promise.reject(error);
  };

  // Core request function
  const makeRequest = async (config) => {
    try {
      const processedConfig = requestInterceptor({
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        ...config,
        url: config.url?.startsWith('http') ? config.url : `${baseURL}${config.url}`
      });

      // Mock response for demo purposes
      const mockResponse = createMockResponse(processedConfig);
      return responseInterceptor(mockResponse);
      
    } catch (error) {
      return errorInterceptor(error);
    }
  };

  // Mock response creator for demo
  const createMockResponse = (config) => {
    const { url, method } = config;
    
    // Mock different endpoints
    let data = {};
    
    if (url.includes('/modules')) {
      data = {
        modules: [
          {
            id: 'inventory-module',
            name: 'Inventory Management',
            version: '1.2.0',
            url: 'http://localhost:5004/assets/remoteEntry.js',
            status: 'active',
            routes: ['/inventory', '/inventory/products', '/inventory/stock']
          },
          {
            id: 'crm-module',
            name: 'Customer Relations',
            version: '1.1.0',
            url: 'http://localhost:5005/assets/remoteEntry.js',
            status: 'active',
            routes: ['/crm', '/crm/customers', '/crm/leads']
          },
          {
            id: 'hr-module',
            name: 'Human Resources',
            version: '1.0.5',
            url: 'http://localhost:5006/assets/remoteEntry.js',
            status: 'canary',
            routes: ['/hr', '/hr/employees', '/hr/payroll']
          }
        ]
      };
    } else if (url.includes('/form-schemas')) {
      data = {
        schemas: [
          {
            id: 'customer-form',
            title: 'Customer Information',
            type: 'object',
            properties: {
              name: { type: 'string', title: 'Full Name' },
              email: { type: 'string', format: 'email', title: 'Email' },
              phone: { type: 'string', title: 'Phone Number' }
            },
            required: ['name', 'email']
          }
        ]
      };
    }

    return {
      data,
      status: 200,
      statusText: 'OK',
      config,
      headers: {
        'content-type': 'application/json'
      }
    };
  };

  // Public API
  return {
    get: (url, config = {}) => makeRequest({ ...config, method: 'GET', url }),
    post: (url, data, config = {}) => makeRequest({ ...config, method: 'POST', url, data }),
    put: (url, data, config = {}) => makeRequest({ ...config, method: 'PUT', url, data }),
    delete: (url, config = {}) => makeRequest({ ...config, method: 'DELETE', url }),
    patch: (url, data, config = {}) => makeRequest({ ...config, method: 'PATCH', url, data }),

    // Specialized methods for ERP operations
    async getModules() {
      const response = await this.get('/api/modules');
      return response.data.modules;
    },

    async getFormSchemas() {
      const response = await this.get('/api/form-schemas');
      return response.data.schemas;
    },

    async updateModuleStatus(moduleId, status) {
      const response = await this.patch(`/api/modules/${moduleId}`, { status });
      return response.data;
    },

    // Upload utilities
    async uploadFile(file, onProgress) {
      const formData = new FormData();
      formData.append('file', file);

      return makeRequest({
        method: 'POST',
        url: '/api/upload',
        data: formData,
        headers: {
          'Content-Type': 'multipart/form-data'
        },
        onUploadProgress: onProgress
      });
    }
  };
};