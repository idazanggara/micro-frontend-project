import CryptoJS from 'crypto-js';
import Cookies from 'js-cookie';

export const createAuthManager = () => {
  const AUTH_TOKEN_KEY = 'erp_auth_token';
  const USER_KEY = 'erp_user_profile';
  const PERMISSIONS_KEY = 'erp_permissions';

  return {
    // Token management
    setToken(token, options = {}) {
      const encryptedToken = CryptoJS.AES.encrypt(token, 'erp-secret-key').toString();
      Cookies.set(AUTH_TOKEN_KEY, encryptedToken, {
        httpOnly: false, // For demo purposes, in real app should be httpOnly
        secure: true,
        sameSite: 'strict',
        expires: options.expires || 2/24, // 2 hours default
        ...options
      });
    },

    getToken() {
      const encryptedToken = Cookies.get(AUTH_TOKEN_KEY);
      if (!encryptedToken) return null;
      
      try {
        const decrypted = CryptoJS.AES.decrypt(encryptedToken, 'erp-secret-key');
        return decrypted.toString(CryptoJS.enc.Utf8);
      } catch (error) {
        console.error('Token decryption failed:', error);
        return null;
      }
    },

    removeToken() {
      Cookies.remove(AUTH_TOKEN_KEY);
    },

    // User profile management
    setUser(userProfile) {
      const encryptedProfile = CryptoJS.AES.encrypt(
        JSON.stringify(userProfile), 
        'erp-secret-key'
      ).toString();
      Cookies.set(USER_KEY, encryptedProfile, {
        expires: 2/24, // 2 hours
        secure: true,
        sameSite: 'strict'
      });
    },

    getUser() {
      const encryptedProfile = Cookies.get(USER_KEY);
      if (!encryptedProfile) return null;
      
      try {
        const decrypted = CryptoJS.AES.decrypt(encryptedProfile, 'erp-secret-key');
        return JSON.parse(decrypted.toString(CryptoJS.enc.Utf8));
      } catch (error) {
        console.error('User profile decryption failed:', error);
        return null;
      }
    },

    // Permissions management
    setPermissions(permissions) {
      localStorage.setItem(PERMISSIONS_KEY, JSON.stringify(permissions));
    },

    getPermissions() {
      const permissions = localStorage.getItem(PERMISSIONS_KEY);
      return permissions ? JSON.parse(permissions) : [];
    },

    hasPermission(permission) {
      const permissions = this.getPermissions();
      return permissions.includes(permission) || permissions.includes('*');
    },

    hasAnyPermission(requiredPermissions = []) {
      return requiredPermissions.some(permission => this.hasPermission(permission));
    },

    // Auth state checks
    isAuthenticated() {
      return !!this.getToken() && !!this.getUser();
    },

    getCurrentUser() {
      return this.getUser();
    },

    // Session management
    login(email, password) {
      // Mock login for demo - accepts any email/password
      const mockUser = {
        id: 'user-123',
        name: email.split('@')[0] || 'User',
        email: email,
        role: 'admin',
        permissions: ['*'] // All permissions for demo
      };

      const mockToken = 'mock-jwt-token-' + Date.now();
      
      this.setToken(mockToken);
      this.setUser(mockUser);
      this.setPermissions(mockUser.permissions);
      
      return Promise.resolve({
        user: mockUser,
        token: mockToken
      });
    },

    logout() {
      this.removeToken();
      Cookies.remove(USER_KEY);
      localStorage.removeItem(PERMISSIONS_KEY);
      
      // Clear all ERP related storage
      Object.keys(localStorage).forEach(key => {
        if (key.startsWith('erp_') || key.startsWith('module:')) {
          localStorage.removeItem(key);
        }
      });

      // Notify all modules about logout
      window.dispatchEvent(new CustomEvent('auth:logout'));
    },

    // Refresh token (mock implementation)
    refreshToken() {
      const currentUser = this.getUser();
      if (!currentUser) return Promise.reject('No user found');

      const newToken = 'refreshed-jwt-token-' + Date.now();
      this.setToken(newToken);
      
      return Promise.resolve({ token: newToken });
    },

    // BFF/OIDC integration points
    async initializeOIDC() {
      // Mock OIDC initialization
      console.log('OIDC initialized (mock)');
      return Promise.resolve();
    },

    async handleOIDCCallback(code) {
      // Mock OIDC callback handling
      console.log('OIDC callback handled (mock)', code);
      return Promise.resolve();
    }
  };
};