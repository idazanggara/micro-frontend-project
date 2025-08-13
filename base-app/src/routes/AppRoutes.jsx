import { Suspense, useEffect, useState } from 'react';
import { Routes, Route, Navigate } from 'react-router';
import { useSelector } from 'react-redux';

import DashboardLayout from '@/components/layouts/DashboardLayout';
import LoginPage from '@/pages/auth/LoginPage';
import DashboardPage from '@/pages/DashboardPage';
import DynamicModulePage from '@/components/dynamic/DynamicModulePage';
import ModuleRegistrationPanel from '@/components/admin/ModuleRegistrationPanel';
import DynamicModuleRegistration from '@/components/admin/DynamicModuleRegistration';
import ModuleManagementDashboard from '@/components/admin/ModuleManagementDashboard';
import FormSchemaBuilder from '@/components/form-engine/FormSchemaBuilder';
import SchemaFormRenderer from '@/components/form-engine/SchemaFormRenderer';
import NotFoundPage from '@/pages/NotFoundPage';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';

import { moduleConfigManager } from '@/core/module-config';
import { platformSDK } from '../shared/sdk/index.js';

const ProtectedRoute = ({ children }) => {
  const isAuthenticated = platformSDK.auth.isAuthenticated();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
};

const PublicRoute = ({ children }) => {
  const isAuthenticated = platformSDK.auth.isAuthenticated();
  
  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }
  
  return children;
};

const AppRoutes = () => {
  const [dynamicRoutes, setDynamicRoutes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDynamicRoutes = () => {
      try {
        // Get all routes from module config manager
        const routes = moduleConfigManager.getAllRoutes();
        setDynamicRoutes(routes);
        
        platformSDK.logger.info('Dynamic routes loaded from config', { 
          routeCount: routes.length
        });
      } catch (error) {
        platformSDK.logger.error('Failed to load dynamic routes from config', error);
      } finally {
        setLoading(false);
      }
    };

    loadDynamicRoutes();

    // Listen for module config changes
    const unsubscribe = platformSDK.events.on('module-config:updated', loadDynamicRoutes);

    return () => {
      unsubscribe();
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={
        <PublicRoute>
          <LoginPage />
        </PublicRoute>
      } />

      {/* Protected Routes */}
      <Route path="/" element={
        <ProtectedRoute>
          <DashboardLayout />
        </ProtectedRoute>
      }>
        {/* Main Dashboard */}
        <Route index element={<DashboardPage />} />
        
        {/* Admin Routes */}
        <Route path="admin/modules" element={<ModuleManagementDashboard />} />
        <Route path="admin/modules/legacy" element={<ModuleRegistrationPanel />} />
        <Route path="admin/add-module" element={<DynamicModuleRegistration />} />
        <Route path="admin/form-builder" element={<FormSchemaBuilder />} />
        <Route path="admin/form-renderer" element={
          <SchemaFormRenderer
            schema={{
              title: "Sample Form",
              description: "This is a sample form to demonstrate the schema renderer",
              type: "object",
              properties: {
                name: {
                  type: "string",
                  title: "Full Name",
                  description: "Enter your full name"
                },
                email: {
                  type: "string",
                  format: "email",
                  title: "Email Address"
                },
                age: {
                  type: "integer",
                  title: "Age",
                  minimum: 18,
                  maximum: 100
                },
                interests: {
                  type: "array",
                  title: "Interests",
                  enum: ["Technology", "Sports", "Arts", "Music", "Travel"]
                }
              },
              required: ["name", "email"]
            }}
            onSubmit={(data) => console.log('Form submitted:', data)}
            showPreview={true}
          />
        } />

        {/* Dynamic Module Routes - All modules handled by single component */}
        {dynamicRoutes.map((route) => (
          <Route
            key={`dynamic-${route.path}`}
            path={route.path.startsWith('/') ? route.path.slice(1) : route.path}
            element={<DynamicModulePage />}
          />
        ))}

        {/* Catch-all route for 404 within dashboard */}
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      {/* Global 404 route */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};

export default AppRoutes;