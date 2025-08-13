import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';

// Simple test component first
const SimpleControlPanel = () => {
  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          Control Panel Dashboard
        </h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold mb-2">System Status</h3>
            <p className="text-green-600">✅ All systems operational</p>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold mb-2">Active Users</h3>
            <p className="text-2xl font-bold">1,247</p>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold mb-2">Server Uptime</h3>
            <p className="text-blue-600">99.9%</p>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold mb-2">Active Tenants</h3>
            <p className="text-2xl font-bold">47</p>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold mb-2">Monthly Revenue</h3>
            <p className="text-green-600 text-xl font-bold">$284,750</p>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold mb-2">Storage Usage</h3>
            <p className="text-orange-600">67.5% used</p>
          </div>
        </div>
        
        <div className="mt-8 bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">Recent Activities</h3>
          <div className="space-y-2">
            <div className="flex justify-between items-center py-2 border-b">
              <span>New tenant "Apex Corp" created</span>
              <span className="text-sm text-gray-500">15 minutes ago</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b">
              <span>HR Module v1.2.1 deployed successfully</span>
              <span className="text-sm text-gray-500">1 hour ago</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b">
              <span>Security alert: Multiple failed login attempts</span>
              <span className="text-sm text-gray-500">2 hours ago</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Only render if running standalone
if (document.getElementById('root')) {
  const root = createRoot(document.getElementById('root'));
  root.render(
    <StrictMode>
      <SimpleControlPanel />
    </StrictMode>
  );
}