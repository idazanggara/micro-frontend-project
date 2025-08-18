import { useState, useEffect, useMemo } from 'react';
import { useParams, useLocation } from 'react-router';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { AlertTriangle } from 'lucide-react';
import { moduleConfigManager } from '@/core/module-config';
import { platformSDK } from '@shared/sdk';
import SecureModuleLoader from '@/components/shared/SecureModuleLoader';

const DynamicModulePage = () => {
  const location = useLocation();
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Get current path and find matching module
  const currentPath = location.pathname;
  const moduleRoute = useMemo(() => {
    console.log('DynamicModulePage - Current path:', currentPath);
    const route = moduleConfigManager.getRoute(currentPath);
    console.log('DynamicModulePage - Found route:', route);
    
    // Debug: Log all available routes
    const allRoutes = moduleConfigManager.getAllRoutes();
    console.log('DynamicModulePage - All available routes:', allRoutes);
    
    return route;
  }, [currentPath]);

  const moduleConfig = moduleRoute?.moduleConfig;

  useEffect(() => {
    if (!moduleConfig) {
      setHasError(true);
      setErrorMessage(`No module found for route: ${currentPath}`);
      return;
    }

    // Check if module is available
    if (!moduleConfigManager.isModuleAvailable(moduleConfig.id)) {
      setHasError(true);
      setErrorMessage(`Module "${moduleConfig.name}" is not available or inactive`);
      return;
    }

    // Reset error state when module changes
    setHasError(false);
    setErrorMessage('');

    // Log module access
    platformSDK.logger.info('Accessing module', {
      moduleId: moduleConfig.id,
      moduleName: moduleConfig.name,
      path: currentPath
    });
  }, [moduleConfig, currentPath]);

  const handleModuleLoad = (loadInfo) => {
    platformSDK.logger.info('Module loaded successfully', {
      moduleId: moduleConfig?.id,
      method: loadInfo.method,
      path: currentPath
    });

    platformSDK.events.emit('module:accessed', {
      moduleId: moduleConfig?.id,
      moduleName: moduleConfig?.name,
      path: currentPath,
      method: loadInfo.method,
      timestamp: new Date().toISOString()
    });
  };

  const handleModuleError = (error) => {
    setHasError(true);
    setErrorMessage(error.message);
    
    platformSDK.logger.error('Module loading failed', {
      moduleId: moduleConfig?.id,
      path: currentPath,
      error: error.message
    });
  };

  // Module not found
  if (!moduleConfig) {
    return (
      <div className="p-6">
        <Alert className="mb-4">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <strong>Route not found:</strong> {currentPath}
          </AlertDescription>
        </Alert>
        
        <div className="text-center">
          <h3 className="text-lg font-semibold mb-2">Module Not Found</h3>
          <p className="text-muted-foreground mb-4">
            The requested module or route is not available.
          </p>
          <Button onClick={() => window.history.back()}>
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  // Module error
  if (hasError) {
    return (
      <div className="p-6">
        <Alert className="mb-4" variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            {errorMessage}
          </AlertDescription>
        </Alert>

        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">{moduleConfig.name}</h2>
          <p className="text-muted-foreground mb-4">
            Unable to load the module. Please make sure the service is running.
          </p>
          <div className="text-sm text-muted-foreground mb-4 p-4 bg-muted rounded">
            <p><strong>Module ID:</strong> {moduleConfig.id}</p>
            <p><strong>Expected URL:</strong> {moduleConfig.baseUrl}</p>
            <p><strong>Port:</strong> {moduleConfig.port}</p>
            <p><strong>Status:</strong> {moduleConfig.status}</p>
          </div>
          <div className="flex gap-2 justify-center">
            <Button onClick={handleRetry}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Retry
            </Button>
            <Button variant="outline" onClick={() => window.history.back()}>
              Go Back
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Show error state if there's an error from useEffect or module loading
  if (hasError) {
    return (
      <div className="p-6">
        <Alert className="mb-4" variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{errorMessage}</AlertDescription>
        </Alert>

        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">{moduleConfig?.name || 'Unknown Module'}</h2>
          <p className="text-muted-foreground mb-4">
            Unable to load the module. Please make sure the service is running.
          </p>
          {moduleConfig && (
            <div className="text-sm text-muted-foreground mb-4 p-4 bg-muted rounded">
              <p><strong>Module ID:</strong> {moduleConfig.id}</p>
              <p><strong>Expected URL:</strong> {moduleConfig.baseUrl}</p>
              <p><strong>Port:</strong> {moduleConfig.port}</p>
              <p><strong>Status:</strong> {moduleConfig.status}</p>
            </div>
          )}
          <Button variant="outline" onClick={() => window.history.back()}>
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  // Use SecureModuleLoader instead of iframe
  return (
    <SecureModuleLoader
      moduleConfig={moduleConfig}
      onLoad={handleModuleLoad}
      onError={handleModuleError}
      className="w-full h-full"
      style={{ height: 'calc(100vh - 100px)' }}
    />
  );
};

export default DynamicModulePage;