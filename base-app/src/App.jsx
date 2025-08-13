import { useEffect } from 'react';
import { Toaster, ToastProvider } from './components/ui/toast.jsx';
import AppRoutes from './routes/AppRoutes';
import { platformSDK } from './shared/sdk/index.js';
import { ErrorBoundary } from 'react-error-boundary';
import ErrorFallback from './components/shared/ErrorFallback';
import { ThemeProvider } from '@/components/providers/ThemeProvider';

function App() {
  useEffect(() => {
    // Initialize platform SDK
    platformSDK.logger.info('ERP Platform initialized', {
      version: '1.0.0',
      timestamp: new Date().toISOString()
    });

    // Setup global error handlers
    window.addEventListener('unhandledrejection', (event) => {
      platformSDK.logger.error('Unhandled Promise Rejection', {
        reason: event.reason,
        stack: event.reason?.stack
      });
    });

    window.addEventListener('error', (event) => {
      platformSDK.logger.error('Global Error', {
        message: event.message,
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno,
        error: event.error
      });
    });

    // Cleanup
    return () => {
      window.removeEventListener('unhandledrejection', () => {});
      window.removeEventListener('error', () => {});
    };
  }, []);

  return (
    <ErrorBoundary
      FallbackComponent={ErrorFallback}
      onError={(error, errorInfo) => {
        platformSDK.logger.captureException(error, errorInfo);
      }}
      onReset={() => {
        // Clear any persisted error state
        platformSDK.storage.removeSession('error_boundary_state');
        window.location.reload();
      }}
    >
      <ThemeProvider>
        <ToastProvider>
          <div className="min-h-screen bg-background text-foreground">
            <AppRoutes />
            <Toaster />
          </div>
        </ToastProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;