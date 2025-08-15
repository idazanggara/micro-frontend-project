import { useState, useEffect, useMemo } from 'react';
import { useParams, useLocation } from 'react-router';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { RefreshCw, AlertTriangle } from 'lucide-react';
import { moduleConfigManager } from '@/core/module-config';
import { platformSDK } from '@shared/sdk';

const DynamicModulePage = () => {
  const location = useLocation();
  const [isLoading, setIsLoading] = useState(true);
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
      setIsLoading(false);
      return;
    }

    // Check if module is available
    if (!moduleConfigManager.isModuleAvailable(moduleConfig.id)) {
      setHasError(true);
      setErrorMessage(`Module "${moduleConfig.name}" is not available or inactive`);
      setIsLoading(false);
      return;
    }

    // Log module access
    platformSDK.logger.info('Accessing module', {
      moduleId: moduleConfig.id,
      moduleName: moduleConfig.name,
      path: currentPath
    });

    // Simulate loading delay
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 800);

    return () => clearTimeout(timer);
  }, [moduleConfig, currentPath]);

  const handleIframeLoad = () => {
    setIsLoading(false);
    setHasError(false);
    
    platformSDK.logger.info('Module loaded successfully', {
      moduleId: moduleConfig?.id,
      path: currentPath
    });

    // Emit event for analytics
    platformSDK.events.emit('module:accessed', {
      moduleId: moduleConfig?.id,
      moduleName: moduleConfig?.name,
      path: currentPath,
      timestamp: new Date().toISOString()
    });
  };

  const handleIframeError = (error) => {
    setIsLoading(false);
    setHasError(true);
    setErrorMessage(`Failed to load module: ${moduleConfig?.name}`);
    
    platformSDK.logger.error('Module loading failed', {
      moduleId: moduleConfig?.id,
      path: currentPath,
      error: error?.message || 'Unknown error'
    });
  };

  const handleRetry = () => {
    setHasError(false);
    setIsLoading(true);
    setErrorMessage('');
    
    // Force iframe reload
    const iframe = document.querySelector(`iframe[data-module-id="${moduleConfig?.id}"]`);
    if (iframe) {
      iframe.src = iframe.src;
    }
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

  // Get iframe URL
  const iframeUrl = moduleConfigManager.getModuleIframeUrl(moduleConfig.id);

  return (
    <div className="relative w-full h-full">
      {/* Loading overlay */}
      {isLoading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-background z-10">
          <LoadingSpinner />
          <div className="mt-4 text-center">
            <h3 className="text-lg font-semibold">{moduleConfig.name}</h3>
            <p className="text-muted-foreground">Loading module...</p>
            <p className="text-sm text-muted-foreground mt-1">
              {moduleRoute.description}
            </p>
          </div>
        </div>
      )}
      
      {/* Module iframe */}
      <iframe
        key={moduleConfig.id} // Force re-render on module change
        data-module-id={moduleConfig.id}
        src={iframeUrl}
        className="w-full border-0"
        style={{ height: 'calc(100vh - 100px)' }}
        onLoad={handleIframeLoad}
        onError={handleIframeError}
        title={moduleConfig.name}
        sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals"
        allow="clipboard-read; clipboard-write; web-share"
      />
    </div>
  );
};

export default DynamicModulePage;