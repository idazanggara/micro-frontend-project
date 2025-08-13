import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import HRDashboard from './pages/HRDashboard.jsx';

// Only render if running standalone
if (document.getElementById('root')) {
  const root = createRoot(document.getElementById('root'));
  root.render(
    <StrictMode>
      <div className="min-h-screen bg-gray-50">
        <HRDashboard />
      </div>
    </StrictMode>
  );
}