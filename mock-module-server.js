const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const port = process.env.PORT || 5010;

// Middleware
app.use(cors({
  origin: ['http://localhost:5000', 'http://localhost:3000'],
  credentials: true
}));
app.use(express.json());
app.use(express.static('public'));

// Module configuration
const moduleInfo = {
  id: `test-module-${port}`,
  name: `Test Module (Port ${port})`,
  version: '1.0.0',
  description: `Mock module for testing running on port ${port}`,
  port: parseInt(port),
  routes: [
    {
      path: `/test-module-${port}`,
      name: `Test Module ${port}`,
      icon: 'TestTube',
      description: 'Mock module for dynamic registration testing'
    },
    {
      path: `/test-module-${port}/dashboard`,
      name: `Dashboard ${port}`,
      icon: 'BarChart',
      description: 'Mock dashboard page'
    }
  ],
  menuGroup: 'Testing',
  status: 'active'
};

// API Endpoints

// Module info endpoint untuk discovery
app.get('/module-info', (req, res) => {
  res.json(moduleInfo);
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    module: moduleInfo.id
  });
});

// Simulate federation remote entry
app.get('/assets/remoteEntry.js', (req, res) => {
  res.setHeader('Content-Type', 'application/javascript');
  res.send(`
    // Mock Module Federation Remote Entry
    console.log('Loading remote entry for ${moduleInfo.name}');
    
    window.${moduleInfo.id.replace(/-/g, '_')} = {
      get: function(module) {
        console.log('Getting module:', module);
        return Promise.resolve({
          default: function() {
            return React.createElement('div', {
              style: { padding: '20px', textAlign: 'center' }
            }, [
              React.createElement('h1', { key: 'title' }, '${moduleInfo.name}'),
              React.createElement('p', { key: 'desc' }, '${moduleInfo.description}'),
              React.createElement('div', { 
                key: 'info',
                style: { 
                  backgroundColor: '#f0f9ff',
                  padding: '16px',
                  borderRadius: '8px',
                  margin: '20px 0'
                }
              }, [
                React.createElement('h3', { key: 'h3' }, 'Module Info:'),
                React.createElement('pre', { 
                  key: 'pre',
                  style: { textAlign: 'left' }
                }, JSON.stringify(${JSON.stringify(moduleInfo, null, 2)}, null, 2))
              ])
            ]);
          }
        });
      }
    };
  `);
});

// Main page
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>${moduleInfo.name}</title>
      <style>
        body { 
          font-family: Arial, sans-serif; 
          max-width: 800px; 
          margin: 50px auto; 
          padding: 20px;
          line-height: 1.6;
        }
        .header { 
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white; 
          padding: 30px; 
          border-radius: 10px; 
          text-align: center;
          margin-bottom: 30px;
        }
        .info-card {
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          padding: 20px;
          margin: 20px 0;
        }
        .status-badge {
          background: #10b981;
          color: white;
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: bold;
        }
        pre {
          background: #1f2937;
          color: #f9fafb;
          padding: 15px;
          border-radius: 6px;
          overflow-x: auto;
        }
        .btn {
          background: #3b82f6;
          color: white;
          padding: 10px 20px;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          text-decoration: none;
          display: inline-block;
          margin: 5px;
        }
        .btn:hover { background: #2563eb; }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>🧪 ${moduleInfo.name}</h1>
        <p>Mock Module for Dynamic Registration Testing</p>
        <span class="status-badge">✅ RUNNING</span>
      </div>

      <div class="info-card">
        <h2>📋 Module Information</h2>
        <p><strong>ID:</strong> ${moduleInfo.id}</p>
        <p><strong>Port:</strong> ${moduleInfo.port}</p>
        <p><strong>Version:</strong> ${moduleInfo.version}</p>
        <p><strong>Status:</strong> ${moduleInfo.status}</p>
        <p><strong>Description:</strong> ${moduleInfo.description}</p>
      </div>

      <div class="info-card">
        <h2>🛣️ Available Routes</h2>
        <ul>
          ${moduleInfo.routes.map(route => `
            <li><strong>${route.path}</strong> - ${route.name} (${route.description})</li>
          `).join('')}
        </ul>
      </div>

      <div class="info-card">
        <h2>🔧 API Endpoints</h2>
        <p><strong>Health Check:</strong> <a href="/health" class="btn">/health</a></p>
        <p><strong>Module Info:</strong> <a href="/module-info" class="btn">/module-info</a></p>
        <p><strong>Remote Entry:</strong> <a href="/assets/remoteEntry.js" class="btn">/assets/remoteEntry.js</a></p>
      </div>

      <div class="info-card">
        <h2>📊 System Info</h2>
        <p><strong>Uptime:</strong> <span id="uptime">Loading...</span></p>
        <p><strong>Memory Usage:</strong> <span id="memory">Loading...</span></p>
        <p><strong>Last Health Check:</strong> <span id="lastCheck">Never</span></p>
      </div>

      <div class="info-card">
        <h2>🧪 Test Integration</h2>
        <p>To test this module with your ERP system:</p>
        <ol>
          <li>Go to your base-app at <a href="http://localhost:5000" target="_blank">http://localhost:5000</a></li>
          <li>Navigate to "Manage Modules"</li>
          <li>Click "Add Module"</li>
          <li>Either:
            <ul>
              <li>Use "Discovery" tab to auto-detect this module, or</li>
              <li>Manually enter port ${moduleInfo.port} in the form</li>
            </ul>
          </li>
          <li>Test connection (should show "Healthy")</li>
          <li>Register the module</li>
          <li>Check navigation menu for new "${moduleInfo.name}" entry</li>
        </ol>
      </div>

      <script>
        // Update system info periodically
        function updateSystemInfo() {
          fetch('/health')
            .then(res => res.json())
            .then(data => {
              document.getElementById('uptime').textContent = Math.floor(data.uptime) + ' seconds';
              document.getElementById('lastCheck').textContent = new Date(data.timestamp).toLocaleString();
            })
            .catch(err => console.error('Failed to fetch health info:', err));

          // Mock memory usage
          const memory = (Math.random() * 50 + 20).toFixed(1);
          document.getElementById('memory').textContent = memory + ' MB';
        }

        // Update immediately and then every 5 seconds
        updateSystemInfo();
        setInterval(updateSystemInfo, 5000);
      </script>
    </body>
    </html>
  `);
});

// Dashboard route simulation
app.get('/dashboard', (req, res) => {
  res.send(`
    <div style="padding: 20px; font-family: Arial, sans-serif;">
      <h1>📊 ${moduleInfo.name} - Dashboard</h1>
      <p>This is a mock dashboard page for testing module routes.</p>
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 20px; margin-top: 20px;">
        <div style="background: #3b82f6; color: white; padding: 20px; border-radius: 8px;">
          <h3>Total Users</h3>
          <p style="font-size: 2em; margin: 0;">1,234</p>
        </div>
        <div style="background: #10b981; color: white; padding: 20px; border-radius: 8px;">
          <h3>Active Sessions</h3>
          <p style="font-size: 2em; margin: 0;">89</p>
        </div>
        <div style="background: #f59e0b; color: white; padding: 20px; border-radius: 8px;">
          <h3>Requests Today</h3>
          <p style="font-size: 2em; margin: 0;">5,678</p>
        </div>
      </div>
    </div>
  `);
});

// Start server
app.listen(port, () => {
  console.log(`
🚀 Mock Module Server Started!

📋 Module: ${moduleInfo.name}
🌐 URL: http://localhost:${port}
🔧 Port: ${port}
📊 Health: http://localhost:${port}/health
📝 Info: http://localhost:${port}/module-info

🧪 Ready for dynamic registration testing!
  `);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\\n👋 Mock module server shutting down...');
  process.exit(0);
});

module.exports = app;