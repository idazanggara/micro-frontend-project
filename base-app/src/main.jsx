import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { Provider } from 'react-redux';
import './index.css';

// Error boundary component
function ErrorBoundary({ children }) {
  try {
    return children;
  } catch (error) {
    console.error('Component error:', error);
    return (
      <div style={{ padding: '20px', color: 'red', backgroundColor: '#fff' }}>
        <h1>Component Error</h1>
        <p>Error: {error.message}</p>
        <p>Check console for details</p>
      </div>
    );
  }
}

// Import dependencies with error handling
let App, store;

try {
  App = await import('./App.jsx').then(m => m.default);
  console.log('✅ App component loaded');
} catch (error) {
  console.error('❌ Failed to load App:', error);
  App = () => (
    <div style={{ padding: '20px' }}>
      <h1>App Loading Error</h1>
      <p>Error: {error.message}</p>
      <p>Falling back to basic functionality...</p>
    </div>
  );
}

try {
  store = await import('./lib/redux/store').then(m => m.store);
  console.log('✅ Redux store loaded');
} catch (error) {
  console.error('❌ Failed to load store:', error);
  // Create minimal store fallback
  store = {
    getState: () => ({}),
    dispatch: () => {},
    subscribe: () => () => {},
    replaceReducer: () => {}
  };
}

const root = createRoot(document.getElementById('root'));

try {
  root.render(
    <StrictMode>
      <ErrorBoundary>
        <Provider store={store}>
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </Provider>
      </ErrorBoundary>
    </StrictMode>
  );
  console.log('✅ Full ERP app rendered successfully');
} catch (error) {
  console.error('❌ Full app render failed:', error);
  
  // Fallback render
  root.render(
    <StrictMode>
      <div style={{ padding: '20px', backgroundColor: '#f0f0f0', minHeight: '100vh' }}>
        <h1 style={{ color: '#333' }}>ERP Platform - Fallback Mode</h1>
        <p>Full app failed to load. Error: {error.message}</p>
        <p>Check console for details</p>
        <div style={{ marginTop: '20px', padding: '10px', backgroundColor: 'white', borderRadius: '8px' }}>
          <p>You can still access individual modules:</p>
          <ul>
            <li><a href="http://localhost:5011/">Inventory Module</a></li>
            <li><a href="http://localhost:5012/">CRM Module</a></li>
            <li><a href="http://localhost:5013/">HR Module</a></li>
            <li><a href="http://localhost:5014/">Control Panel</a></li>
          </ul>
        </div>
      </div>
    </StrictMode>
  );
}