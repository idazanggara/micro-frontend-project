import { useState, useEffect } from 'react';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';

const InventoryPage = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    // Simulate module loading
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  const handleIframeLoad = () => {
    setIsLoading(false);
    setHasError(false);
  };

  const handleIframeError = () => {
    setIsLoading(false);
    setHasError(true);
  };

  if (hasError) {
    return (
      <div className="p-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Inventory Module</h2>
          <p className="text-muted-foreground mb-4">
            Unable to load the inventory module. Please make sure the inventory service is running.
          </p>
          <p className="text-sm text-muted-foreground mb-4">
            Expected at: http://localhost:5004/
          </p>
          <button 
            onClick={() => window.location.reload()} 
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full">
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-background z-10">
          <LoadingSpinner />
          <span className="ml-2 text-muted-foreground">Loading Inventory Module...</span>
        </div>
      )}
      
      <iframe
        src="http://localhost:5004/"
        className="w-full border-0"
        style={{ height: 'calc(100vh - 100px)' }}
        onLoad={handleIframeLoad}
        onError={handleIframeError}
        title="Inventory Module"
        sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
      />
    </div>
  );
};

export default InventoryPage;