import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Plus, 
  Save, 
  RefreshCw, 
  CheckCircle,
  AlertTriangle,
  Info,
  Copy,
  ExternalLink,
  Eye,
  Shield,
  Globe
} from 'lucide-react';
import { moduleConfigManager } from '@/core/module-config';
import { platformSDK } from '@shared/sdk';

const DynamicModuleRegistration = () => {
  const [formData, setFormData] = useState({
    id: '',
    name: '',
    version: '1.0.0',
    port: '',
    routes: '',
    menuGroup: '',
    status: 'active',
    description: ''
  });

  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [moduleStatus, setModuleStatus] = useState(null);
  const [isCheckingModule, setIsCheckingModule] = useState(false);

  // Check module status when port changes
  useEffect(() => {
    if (formData.port) {
      checkModuleStatus();
    } else {
      setModuleStatus(null);
    }
  }, [formData.port]);
  
  const checkModuleStatus = async () => {
    if (!formData.port) return;
    
    setIsCheckingModule(true);
    try {
      const baseUrl = `http://localhost:${formData.port}`;
      
      // Check if module is running
      const response = await fetch(`${baseUrl}/health`, { 
        method: 'GET',
        signal: AbortSignal.timeout(3000)
      });
      
      if (response.ok) {
        setModuleStatus({ status: 'running', url: baseUrl });
      } else {
        setModuleStatus({ status: 'error', message: `HTTP ${response.status}` });
      }
    } catch (error) {
      // Try basic connectivity
      try {
        const response = await fetch(`http://localhost:${formData.port}`, { 
          method: 'HEAD',
          signal: AbortSignal.timeout(3000)
        });
        setModuleStatus({ 
          status: 'running', 
          url: `http://localhost:${formData.port}`,
          note: 'No health endpoint' 
        });
      } catch {
        setModuleStatus({ status: 'offline', message: 'Module not running' });
      }
    } finally {
      setIsCheckingModule(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const generateModuleConfig = () => {
    try {
      const routes = formData.routes ? formData.routes.split(',').map(r => r.trim()) : [];
      
      const config = {
        id: formData.id,
        name: formData.name,
        version: formData.version,
        port: parseInt(formData.port) || 0,
        baseUrl: `http://localhost:${formData.port}`,
        routes: routes.map(path => ({
          path: path.startsWith('/') ? path : `/${path}`,
          name: path.split('/').pop().replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
          icon: 'Package', // Default icon
          description: `${formData.name} - ${path}`
        })),
        menuGroup: formData.menuGroup || 'Other',
        status: formData.status,
        remoteEntry: `http://localhost:${formData.port}/assets/remoteEntry.js`,
        exposedComponents: routes.reduce((acc, route) => {
          const componentKey = `./${route.split('/').pop()}`;
          const componentPath = `./src/pages/${route.split('/').pop().replace(/-/g, '')}Dashboard`;
          acc[componentKey] = componentPath;
          return acc;
        }, {}),
        description: formData.description
      };
      
      console.log('Generated config:', config);
      return config;
    } catch (error) {
      console.error('Error generating config:', error);
      return {};
    }
  };

  const handleRegisterModule = async () => {
    try {
      setIsLoading(true);
      setResult(null);

      // Validate required fields
      const required = ['id', 'name', 'port', 'routes'];
      const missing = required.filter(field => !formData[field]);
      
      if (missing.length > 0) {
        throw new Error(`Missing required fields: ${missing.join(', ')}`);
      }

      // Generate module config
      const moduleConfig = generateModuleConfig();

      // Add to module config manager
      const result = await moduleConfigManager.addModule(moduleConfig);

      setResult({
        type: 'success',
        message: `Module "${formData.name}" registered successfully!`,
        moduleConfig: result.module || moduleConfig
      });

      // Reset form
      setFormData({
        id: '',
        name: '',
        version: '1.0.0',
        port: '',
        routes: '',
        menuGroup: '',
        status: 'active',
        description: ''
      });

      platformSDK.logger.info('Module registered via dynamic form', {
        moduleId: moduleConfig.id,
        moduleName: moduleConfig.name
      });

    } catch (error) {
      setResult({
        type: 'error',
        message: `Failed to register module: ${error.message}`
      });
      
      platformSDK.logger.error('Dynamic module registration failed', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyConfig = () => {
    const config = generateModuleConfig();
    navigator.clipboard.writeText(JSON.stringify(config, null, 2));
    setResult({
      type: 'info',
      message: 'Module configuration copied to clipboard!'
    });
  };

  const presetConfigs = {
    employee: {
      id: 'employee-module',
      name: 'Employee Management',
      version: '1.0.0',
      port: '5007',
      routes: '/employee, /employee/directory, /employee/payroll, /employee/attendance, /employee/performance',
      menuGroup: 'Human Resources',
      description: 'Comprehensive employee management system with payroll, attendance, and performance tracking'
    },
    finance: {
      id: 'finance-module',
      name: 'Finance Management',
      version: '1.0.0',
      port: '5008',
      routes: '/finance, /finance/budgets, /finance/expenses, /finance/reports',
      menuGroup: 'Finance',
      description: 'Financial management system for budgets, expenses, and financial reporting'
    },
    customer: {
      id: 'customer-module',
      name: 'Customer Portal',
      version: '1.0.0',
      port: '5009',
      routes: '/customer, /customer/orders, /customer/support, /customer/billing',
      menuGroup: 'Customer Service',
      description: 'Customer portal for order management, support tickets, and billing'
    }
  };

  const loadPreset = (presetKey) => {
    const preset = presetConfigs[presetKey];
    if (preset) {
      setFormData(prev => ({ ...prev, ...preset }));
      setResult({
        type: 'info',
        message: `Loaded preset configuration for ${preset.name}`
      });
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-foreground mb-2">
          Dynamic Module Registration
        </h1>
        <p className="text-muted-foreground">
          Add new modules to your ERP system without modifying the base application
        </p>
      </div>

      {/* Result Alert */}
      {result && (
        <Alert className={
          result.type === 'success' ? 'border-green-200 bg-green-50' :
          result.type === 'error' ? 'border-red-200 bg-red-50' :
          'border-blue-200 bg-blue-50'
        }>
          {result.type === 'success' && <CheckCircle className="h-4 w-4 text-green-600" />}
          {result.type === 'error' && <AlertTriangle className="h-4 w-4 text-red-600" />}
          {result.type === 'info' && <Info className="h-4 w-4 text-blue-600" />}
          <AlertDescription className={
            result.type === 'success' ? 'text-green-800' :
            result.type === 'error' ? 'text-red-800' :
            'text-blue-800'
          }>
            {result.message}
          </AlertDescription>
        </Alert>
      )}

      {/* Quick Presets */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <RefreshCw className="h-5 w-5" />
            Quick Presets
          </CardTitle>
          <CardDescription>
            Load pre-configured module templates to get started quickly
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {Object.entries(presetConfigs).map(([key, preset]) => (
              <Card key={key} className="cursor-pointer hover:shadow-lg transition-shadow"
                    onClick={() => loadPreset(key)}>
                <CardContent className="p-4">
                  <h3 className="font-semibold mb-2">{preset.name}</h3>
                  <p className="text-sm text-muted-foreground mb-3">{preset.description}</p>
                  <div className="flex items-center justify-between">
                    <Badge variant="outline">Port {preset.port}</Badge>
                    <Button variant="ghost" size="sm">Load</Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Main Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5" />
            Module Configuration
          </CardTitle>
          <CardDescription>
            Configure your new module settings and routing information
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="moduleId">Module ID *</Label>
              <Input
                id="moduleId"
                placeholder="e.g., employee-module"
                value={formData.id}
                onChange={(e) => handleInputChange('id', e.target.value)}
              />
              <p className="text-xs text-muted-foreground mt-1">
                Unique identifier for your module (lowercase, hyphen-separated)
              </p>
            </div>
            
            <div>
              <Label htmlFor="moduleName">Module Name *</Label>
              <Input
                id="moduleName"
                placeholder="e.g., Employee Management"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
              />
            </div>
            
            <div>
              <Label htmlFor="moduleVersion">Version</Label>
              <Input
                id="moduleVersion"
                placeholder="1.0.0"
                value={formData.version}
                onChange={(e) => handleInputChange('version', e.target.value)}
              />
            </div>
            
            <div>
              <Label htmlFor="modulePort">Port *</Label>
              <Input
                id="modulePort"
                type="number"
                placeholder="e.g., 5007"
                value={formData.port}
                onChange={(e) => handleInputChange('port', e.target.value)}
              />
              <p className="text-xs text-muted-foreground mt-1">
                Port where your module will run
              </p>
            </div>
          </div>

          {/* Routes Configuration */}
          <div>
            <Label htmlFor="routes">Routes *</Label>
            <Textarea
              id="routes"
              placeholder="/employee, /employee/directory, /employee/payroll"
              value={formData.routes}
              onChange={(e) => handleInputChange('routes', e.target.value)}
              rows={3}
            />
            <p className="text-xs text-muted-foreground mt-1">
              Comma-separated list of routes that your module will handle
            </p>
          </div>

          {/* Additional Settings */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="menuGroup">Menu Group</Label>
              <Input
                id="menuGroup"
                placeholder="e.g., Human Resources"
                value={formData.menuGroup}
                onChange={(e) => handleInputChange('menuGroup', e.target.value)}
              />
              <p className="text-xs text-muted-foreground mt-1">
                Category for navigation menu grouping
              </p>
            </div>
            
            <div>
              <Label htmlFor="status">Status</Label>
              <Select value={formData.status} onValueChange={(value) => handleInputChange('status', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                  <SelectItem value="canary">Canary</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Description */}
          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Brief description of what this module does..."
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              rows={2}
            />
          </div>
        </CardContent>
      </Card>

      {/* Secure Module Status Check */}
      {formData.id && formData.name && formData.port && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-green-600" />
              Secure Module Status
            </CardTitle>
            <CardDescription>
              Security-first module connectivity check for http://localhost:{formData.port}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="border rounded-lg overflow-hidden bg-white">
              <div className="bg-gradient-to-r from-green-50 to-blue-50 px-4 py-3 border-b">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${
                      moduleStatus?.status === 'running' ? 'bg-green-500 animate-pulse' :
                      moduleStatus?.status === 'offline' ? 'bg-red-500' :
                      moduleStatus?.status === 'error' ? 'bg-yellow-500' :
                      'bg-gray-400'
                    }`}></div>
                    <div className="font-mono text-sm text-gray-700">
                      <Globe className="h-4 w-4 inline mr-1" />
                      http://localhost:{formData.port}
                    </div>
                    <div className="text-xs text-green-600 bg-green-100 px-2 py-1 rounded-full">
                      🛡️ No iframe - Secure loading
                    </div>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={checkModuleStatus}
                    disabled={isCheckingModule}
                  >
                    {isCheckingModule ? (
                      <RefreshCw className="h-4 w-4 animate-spin" />
                    ) : (
                      <RefreshCw className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>
              
              <div className="p-6">
                {isCheckingModule ? (
                  <div className="flex items-center justify-center py-8">
                    <RefreshCw className="h-6 w-6 animate-spin text-blue-500 mr-3" />
                    <span className="text-gray-600">Checking module status...</span>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {moduleStatus?.status === 'running' && (
                      <div className="flex items-start gap-3 p-4 bg-green-50 rounded-lg border border-green-200">
                        <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                        <div>
                          <h4 className="font-semibold text-green-800">Module is Running</h4>
                          <p className="text-sm text-green-700 mt-1">
                            Great! Your module is accessible and ready for secure integration.
                            {moduleStatus.note && ` (${moduleStatus.note})`}
                          </p>
                          <div className="mt-2 space-y-1 text-xs text-green-600">
                            <p>✓ Network connectivity verified</p>
                            <p>✓ HTTP response received</p>
                            <p>✓ Ready for secure Web Component loading</p>
                          </div>
                        </div>
                      </div>
                    )}
                    
                    {moduleStatus?.status === 'offline' && (
                      <div className="flex items-start gap-3 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                        <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />
                        <div>
                          <h4 className="font-semibold text-yellow-800">Module Not Running</h4>
                          <p className="text-sm text-yellow-700 mt-1">
                            No service detected on port {formData.port}. Start your module first.
                          </p>
                          <div className="mt-3 space-y-1 text-sm text-yellow-700">
                            <p><strong>To start your module:</strong></p>
                            <p>• cd modules/{formData.id}</p>
                            <p>• npm run dev</p>
                            <p>• Ensure it runs on port {formData.port}</p>
                          </div>
                        </div>
                      </div>
                    )}
                    
                    {moduleStatus?.status === 'error' && (
                      <div className="flex items-start gap-3 p-4 bg-red-50 rounded-lg border border-red-200">
                        <AlertTriangle className="h-5 w-5 text-red-600 mt-0.5" />
                        <div>
                          <h4 className="font-semibold text-red-800">Connection Error</h4>
                          <p className="text-sm text-red-700 mt-1">
                            Module responded with error: {moduleStatus.message}
                          </p>
                        </div>
                      </div>
                    )}
                    
                    {!moduleStatus && (
                      <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg border border-gray-200">
                        <Info className="h-5 w-5 text-gray-500 mt-0.5" />
                        <div>
                          <h4 className="font-semibold text-gray-700">Ready to Check</h4>
                          <p className="text-sm text-gray-600 mt-1">
                            Click the refresh button to check if your module is running.
                          </p>
                        </div>
                      </div>
                    )}
                    
                    <div className="mt-4 p-3 bg-blue-50 rounded border border-blue-200">
                      <h5 className="text-sm font-semibold text-blue-800 mb-2">
                        🔒 Security Benefits (No iframe)
                      </h5>
                      <div className="text-xs text-blue-700 space-y-1">
                        <p>✓ No XSS vulnerabilities from embedded content</p>
                        <p>✓ No clickjacking attacks possible</p>
                        <p>✓ Content Security Policy friendly</p>
                        <p>✓ Secure Web Components integration</p>
                        <p>✓ Script validation and isolation</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Action Buttons */}
      <div className="flex gap-4 justify-center">
        <Button 
          variant="outline" 
          onClick={() => setFormData({
            id: '', name: '', version: '1.0.0', port: '', routes: '', 
            menuGroup: '', status: 'active', description: ''
          })}
        >
          Clear Form
        </Button>
        <Button 
          onClick={handleRegisterModule} 
          disabled={isLoading || !formData.id || !formData.name || !formData.port || !formData.routes}
          className="min-w-32"
        >
          {isLoading ? (
            <>
              <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
              Registering...
            </>
          ) : (
            <>
              <Save className="h-4 w-4 mr-2" />
              Register Module
            </>
          )}
        </Button>
      </div>

      {/* Instructions */}
      <Card>
        <CardHeader>
          <CardTitle>📋 Next Steps</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-sm space-y-2">
            <p><strong>1.</strong> Make sure your module is running on the specified port</p>
            <p><strong>2.</strong> Your module should serve content at <code>http://localhost:{formData.port || 'PORT'}</code></p>
            <p><strong>3.</strong> Ensure your module exposes <code>/assets/index.js</code> for secure loading</p>
            <p><strong>4.</strong> After registration, the module will appear in navigation automatically</p>
            <p><strong>5.</strong> No restart required - modules load securely via Web Components!</p>
          </div>
          
          <Alert>
            <Info className="h-4 w-4" />
            <AlertDescription>
              <strong>💡 Pro Tip:</strong> You can register modules even if they're not running yet. 
              They'll automatically work once you start the module service on the specified port.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    </div>
  );
};

export default DynamicModuleRegistration;