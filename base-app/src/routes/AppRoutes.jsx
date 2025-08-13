import { Suspense, useEffect, useState } from 'react';
import { Routes, Route, Navigate } from 'react-router';
import { useSelector } from 'react-redux';

import DashboardLayout from '@/components/layouts/DashboardLayout';
import LoginPage from '@/pages/auth/LoginPage';
import DashboardPage from '@/pages/DashboardPage';
import InventoryPage from '@/pages/InventoryPage';
import CRMPage from '@/pages/CRMPage';
import HRPage from '@/pages/HRPage';
import ControlPanelPage from '@/pages/ControlPanelPage';
import ModuleRegistrationPanel from '@/components/admin/ModuleRegistrationPanel';
import FormSchemaBuilder from '@/components/form-engine/FormSchemaBuilder';
import SchemaFormRenderer from '@/components/form-engine/SchemaFormRenderer';
import NotFoundPage from '@/pages/NotFoundPage';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';

import { moduleRegistry } from '../core/module-registry/index.js';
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

// Dynamic route component
const DynamicModuleRoute = ({ moduleId, componentName }) => {
  const [Component, setComponent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadComponent = async () => {
      try {
        setLoading(true);
        setError(null);

        // Load module if not already loaded
        const moduleExports = await moduleRegistry.loadModule(moduleId);
        
        // Get the specific component
        const component = moduleExports[componentName];
        if (!component) {
          throw new Error(`Component ${componentName} not found in module ${moduleId}`);
        }

        setComponent(() => component);
      } catch (err) {
        console.error(`Failed to load ${moduleId}/${componentName}:`, err);
        setError(err.message);
        
        // Set fallback component
        setComponent(() => () => (
          <div className="p-6 text-center">
            <div className="text-red-500 mb-2">Module Load Error</div>
            <div className="text-sm text-muted-foreground">
              Failed to load {moduleId}: {err.message}
            </div>
          </div>
        ));
      } finally {
        setLoading(false);
      }
    };

    loadComponent();
  }, [moduleId, componentName]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner />
      </div>
    );
  }

  if (!Component) {
    return (
      <div className="p-6 text-center">
        <div className="text-muted-foreground">Component not available</div>
      </div>
    );
  }

  return <Component />;
};

const AppRoutes = () => {
  const [dynamicRoutes, setDynamicRoutes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDynamicRoutes = async () => {
      try {
        // Get registered modules and their routes
        const modules = moduleRegistry.getModules({ status: 'active' });
        const routes = [];

        for (const module of modules) {
          if (module.routes && module.routes.length > 0) {
            for (const route of module.routes) {
              // Extract component name from route
              const componentName = route.split('/').pop();
              
              routes.push({
                path: route,
                moduleId: module.id,
                componentName,
                moduleName: module.name
              });
            }
          }
        }

        setDynamicRoutes(routes);
        platformSDK.logger.info('Dynamic routes loaded', { 
          routeCount: routes.length,
          modules: modules.map(m => m.id)
        });
      } catch (error) {
        platformSDK.logger.error('Failed to load dynamic routes', error);
      } finally {
        setLoading(false);
      }
    };

    loadDynamicRoutes();

    // Listen for module registry changes
    const unsubscribe = platformSDK.events.on('module:registered', loadDynamicRoutes);
    const unsubscribe2 = platformSDK.events.on('module:unregistered', loadDynamicRoutes);
    const unsubscribe3 = platformSDK.events.on('module:status-changed', loadDynamicRoutes);

    return () => {
      unsubscribe();
      unsubscribe2();
      unsubscribe3();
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
        
        {/* Module Routes */}
        <Route path="inventory" element={<InventoryPage />} />
        <Route path="crm" element={<CRMPage />} />
        <Route path="hr" element={<HRPage />} />
        <Route path="control-panel" element={<ControlPanelPage />} />
        
        {/* Admin Routes */}
        <Route path="admin/modules" element={<ModuleRegistrationPanel />} />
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

        {/* Dynamic Module Routes */}
        {dynamicRoutes.map((route) => (
          <Route
            key={`${route.moduleId}-${route.path}`}
            path={route.path.startsWith('/') ? route.path.slice(1) : route.path}
            element={
              <Suspense fallback={
                <div className="flex items-center justify-center h-64">
                  <LoadingSpinner />
                  <span className="ml-2 text-muted-foreground">
                    Loading {route.moduleName}...
                  </span>
                </div>
              }>
                <DynamicModuleRoute
                  moduleId={route.moduleId}
                  componentName={route.componentName}
                />
              </Suspense>
            }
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