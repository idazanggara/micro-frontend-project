const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs').promises;

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Path to the modules config file
const CONFIG_FILE_PATH = path.join(__dirname, 'base-app/src/config/modules-config.json');

// Helper function to read modules config
async function readModulesConfig() {
  try {
    const data = await fs.readFile(CONFIG_FILE_PATH, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading modules config:', error);
    // Return default config if file doesn't exist or is corrupted
    return {
      modules: [
        {
          id: "control-panel",
          name: "ERP Control Panel",
          version: "2.0.0",
          port: 5001,
          baseUrl: "http://localhost:5001",
          routes: [
            {
              path: "/control-panel",
              name: "Control Panel",
              icon: "Settings",
              description: "System administration"
            },
            {
              path: "/control-panel/tenants",
              name: "Tenants",
              icon: "Building",
              description: "Tenant management"
            }
          ],
          menuGroup: "Administration",
          status: "active",
          remoteEntry: "http://localhost:5001/assets/remoteEntry.js",
          exposedComponents: {
            "./control-panel": "./src/pages/ControlPanelDashboard"
          }
        }
      ]
    };
  }
}

// Helper function to write modules config
async function writeModulesConfig(config) {
  try {
    await fs.writeFile(CONFIG_FILE_PATH, JSON.stringify(config, null, 2), 'utf8');
    console.log('Modules config saved to:', CONFIG_FILE_PATH);
    return true;
  } catch (error) {
    console.error('Error writing modules config:', error);
    return false;
  }
}

// Routes
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/api/modules/config', async (req, res) => {
  try {
    const config = await readModulesConfig();
    res.json(config);
  } catch (error) {
    res.status(500).json({ error: 'Failed to read modules config' });
  }
});

app.post('/api/modules/config', async (req, res) => {
  try {
    const newConfig = req.body;
    const success = await writeModulesConfig(newConfig);
    
    if (success) {
      res.json({ success: true, message: 'Modules config saved successfully' });
    } else {
      res.status(500).json({ error: 'Failed to save modules config' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to save modules config' });
  }
});

app.post('/api/modules/add', async (req, res) => {
  try {
    const newModule = req.body;
    
    // Read current config
    const config = await readModulesConfig();
    
    // Check if module already exists
    const existingIndex = config.modules.findIndex(m => m.id === newModule.id);
    
    if (existingIndex >= 0) {
      // Update existing module
      config.modules[existingIndex] = { ...config.modules[existingIndex], ...newModule };
      console.log('Updated existing module:', newModule.id);
    } else {
      // Add new module
      config.modules.push(newModule);
      console.log('Added new module:', newModule.id);
    }
    
    // Save config
    const success = await writeModulesConfig(config);
    
    if (success) {
      res.json({ 
        success: true, 
        module: newModule,
        message: existingIndex >= 0 ? 'Module updated successfully' : 'Module added successfully'
      });
    } else {
      res.status(500).json({ error: 'Failed to save module to config' });
    }
  } catch (error) {
    console.error('Error adding module:', error);
    res.status(500).json({ error: 'Failed to add module to config' });
  }
});

app.get('/api/modules', async (req, res) => {
  try {
    const config = await readModulesConfig();
    res.json({ modules: config.modules });
  } catch (error) {
    res.status(500).json({ error: 'Failed to read modules' });
  }
});

app.get('/api/modules/:id', async (req, res) => {
  try {
    const config = await readModulesConfig();
    const module = config.modules.find(m => m.id === req.params.id);
    
    if (module) {
      res.json(module);
    } else {
      res.status(404).json({ error: 'Module not found' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to read module' });
  }
});

app.delete('/api/modules/:id', async (req, res) => {
  try {
    const moduleId = req.params.id;
    
    const config = await readModulesConfig();
    const moduleIndex = config.modules.findIndex(m => m.id === moduleId);
    
    if (moduleIndex >= 0) {
      config.modules.splice(moduleIndex, 1);
      
      const success = await writeModulesConfig(config);
      
      if (success) {
        res.json({ success: true });
      } else {
        res.status(500).json({ error: 'Failed to delete module' });
      }
    } else {
      res.status(404).json({ error: 'Module not found' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete module' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`
🚀 API Mock Server Started!

📊 Server Info:
   Port: ${PORT}
   URL:  http://localhost:${PORT}
   
🔗 Available Endpoints:
   GET    /health                  - Health check
   GET    /api/modules/config      - Get modules configuration
   POST   /api/modules/config      - Update modules configuration
   POST   /api/modules/add         - Add new module
   GET    /api/modules             - List all modules
   GET    /api/modules/:id         - Get specific module
   DELETE /api/modules/:id         - Remove module

📁 Config File: ${CONFIG_FILE_PATH}

✅ Ready to handle module persistence requests!
  `);
});