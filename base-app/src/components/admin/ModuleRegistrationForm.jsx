import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { 
  Plus, 
  Trash2, 
  Save, 
  TestTube, 
  Search, 
  AlertTriangle, 
  CheckCircle,
  Loader2,
  Copy,
  RefreshCw
} from 'lucide-react';
import { moduleConfigManager } from '@/core/module-config';
import { platformSDK } from '@shared/sdk';

const ModuleRegistrationForm = ({ module = null, onSuccess, onCancel }) => {
  const [formData, setFormData] = useState({
    id: '',
    name: '',
    version: '1.0.0',
    description: '',
    host: 'localhost',
    port: '',
    protocol: 'http',
    baseUrl: '',
    customBaseUrl: false,
    menuGroup: 'Other',
    routes: [{ path: '', name: '', icon: 'Package', description: '' }],
    exposedComponents: {},
    status: 'active'
  });

  const [loading, setLoading] = useState(false);
  const [testing, setTesting] = useState(false);
  const [discovering, setDiscovering] = useState(false);
  const [errors, setErrors] = useState({});
  const [testResult, setTestResult] = useState(null);
  const [discoveredModules, setDiscoveredModules] = useState([]);

  // Edit mode: populate form dengan existing data
  useEffect(() => {
    if (module) {
      const moduleBaseUrl = module.baseUrl || '';
      const urlParts = moduleBaseUrl.match(/^(https?):\/\/([^:\/]+)(?::(\d+))?/);
      
      setFormData({
        id: module.id || '',
        name: module.name || '',
        version: module.version || '1.0.0',
        description: module.description || '',
        protocol: urlParts?.[1] || 'http',
        host: urlParts?.[2] || 'localhost',
        port: module.port?.toString() || urlParts?.[3] || '',
        baseUrl: moduleBaseUrl,
        customBaseUrl: moduleBaseUrl !== `${urlParts?.[1] || 'http'}://${urlParts?.[2] || 'localhost'}:${module.port || urlParts?.[3]}`,
        menuGroup: module.menuGroup || 'Other',
        routes: module.routes || [{ path: '', name: '', icon: 'Package', description: '' }],
        exposedComponents: module.exposedComponents || {},
        status: module.status || 'active'
      });
    }
  }, [module]);

  // Auto-generate baseUrl when protocol, host, or port changes
  useEffect(() => {
    if (!formData.customBaseUrl && formData.port) {
      const generatedUrl = `${formData.protocol}://${formData.host}:${formData.port}`;
      setFormData(prev => ({
        ...prev,
        baseUrl: generatedUrl
      }));
    }
  }, [formData.protocol, formData.host, formData.port, formData.customBaseUrl]);

  // Handle form input changes
  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error saat user mengetik
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  // Handle route changes
  const handleRouteChange = (index, field, value) => {
    const newRoutes = [...formData.routes];
    newRoutes[index] = { ...newRoutes[index], [field]: value };
    setFormData(prev => ({ ...prev, routes: newRoutes }));
  };

  // Add new route
  const addRoute = () => {
    setFormData(prev => ({
      ...prev,
      routes: [...prev.routes, { path: '', name: '', icon: 'Package', description: '' }]
    }));
  };

  // Remove route
  const removeRoute = (index) => {
    if (formData.routes.length > 1) {
      setFormData(prev => ({
        ...prev,
        routes: prev.routes.filter((_, i) => i !== index)
      }));
    }
  };

  // Validate form
  const validateForm = () => {
    const newErrors = {};

    if (!formData.id) newErrors.id = 'Module ID is required';
    if (!formData.name) newErrors.name = 'Module name is required';  
    
    // Validate host and port
    if (!formData.customBaseUrl) {
      if (!formData.host) newErrors.host = 'Host is required';
      if (!formData.port) newErrors.port = 'Port is required';
      if (formData.port && (formData.port < 3000 || formData.port > 65535)) {
        newErrors.port = 'Port must be between 3000-65535';
      }
    } else {
      if (!formData.baseUrl) newErrors.baseUrl = 'Base URL is required when using custom URL';
      if (formData.baseUrl && !formData.baseUrl.match(/^https?:\/\/.+/)) {
        newErrors.baseUrl = 'Base URL must be a valid HTTP/HTTPS URL';
      }
    }

    // Validate routes
    formData.routes.forEach((route, index) => {
      if (!route.path) newErrors[`route_${index}_path`] = 'Route path is required';
      if (!route.name) newErrors[`route_${index}_name`] = 'Route name is required';
      if (route.path && !route.path.startsWith('/')) {
        newErrors[`route_${index}_path`] = 'Route path must start with /';
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Test module connection
  const testModule = async () => {
    setTesting(true);
    setTestResult(null);

    try {
      const result = await moduleConfigManager.performHealthCheck({
        baseUrl: formData.baseUrl || `http://localhost:${formData.port}`
      });

      setTestResult(result);
    } catch (error) {
      setTestResult({
        isHealthy: false,
        error: error.message
      });
    } finally {
      setTesting(false);
    }
  };

  // Discover modules
  const discoverModules = async () => {
    setDiscovering(true);
    try {
      const discovered = await moduleConfigManager.discoverModules({
        start: 5001,
        end: 5020
      });
      setDiscoveredModules(discovered);
    } catch (error) {
      platformSDK.logger.error('Module discovery failed', error);
    } finally {
      setDiscovering(false);
    }
  };

  // Apply discovered module
  const applyDiscovered = (discoveredModule) => {
    setFormData(prev => ({
      ...prev,
      ...discoveredModule,
      port: discoveredModule.port?.toString()
    }));
  };

  // Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Add visual feedback that form is being submitted
    console.log('Form submission started');
    
    if (!validateForm()) {
      console.log('Form validation failed', errors);
      return;
    }

    console.log('Form validation passed, submitting...');
    setLoading(true);
    try {
      const finalBaseUrl = formData.baseUrl || `${formData.protocol}://${formData.host}:${formData.port}`;
      
      // Extract port from custom URL if needed
      let modulePort = formData.port;
      if (formData.customBaseUrl && formData.baseUrl) {
        const urlMatch = formData.baseUrl.match(/:(\d+)/);
        modulePort = urlMatch ? urlMatch[1] : undefined;
      }
      
      const moduleData = {
        ...formData,
        port: modulePort ? parseInt(modulePort) : undefined,
        baseUrl: finalBaseUrl,
        remoteEntry: `${finalBaseUrl}/assets/remoteEntry.js`,
        exposedComponents: formData.exposedComponents || {}
      };

      // Remove form-only fields
      delete moduleData.customBaseUrl;
      delete moduleData.host;
      delete moduleData.protocol;
      
      console.log('Submitting module data:', moduleData);

      if (module) {
        // Update existing module
        await moduleConfigManager.updateModule(module.id, moduleData);
      } else {
        // Register new module
        await moduleConfigManager.registerModule(moduleData);
      }

      onSuccess?.();
    } catch (error) {
      setErrors({ submit: error.message });
    } finally {
      setLoading(false);
    }
  };

  const menuGroupOptions = [
    'Administration', 'Sales', 'Finance', 'HR', 'Inventory', 
    'CRM', 'Analytics', 'Reports', 'Settings', 'Other'
  ];

  const iconOptions = [
    'Package', 'Users', 'DollarSign', 'BarChart', 'Settings',
    'FileText', 'Calendar', 'Mail', 'Phone', 'MapPin',
    'Building', 'Truck', 'ShoppingCart', 'CreditCard'
  ];

  return (
    <Card className="max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle className="text-xl font-bold">
          {module ? 'Edit Module' : '🚀 Register New Module'}
        </CardTitle>
        <CardDescription className="text-base">
          {module ? 'Update module configuration' : 'Add a new microfrontend module to the ERP system'}
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit}>
          <Tabs defaultValue="basic" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="basic">Basic Info</TabsTrigger>
              <TabsTrigger value="routes">Routes</TabsTrigger>
              <TabsTrigger value="advanced">Advanced</TabsTrigger>
              <TabsTrigger value="discover">Discovery</TabsTrigger>
            </TabsList>
            {/* Basic Information Tab */}
            <TabsContent value="basic" className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="id">Module ID *</Label>
                  <Input
                    id="id"
                    placeholder="e.g., crm-module"
                    value={formData.id}
                    onChange={(e) => handleChange('id', e.target.value)}
                    disabled={!!module} // Prevent ID changes
                    className={errors.id ? 'border-red-500' : ''}
                  />
                  {errors.id && <p className="text-sm text-red-500">{errors.id}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="name">Module Name *</Label>
                  <Input
                    id="name"
                    placeholder="e.g., Customer Relationship Management"
                    value={formData.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                    className={errors.name ? 'border-red-500' : ''}
                  />
                  {errors.name && <p className="text-sm text-red-500">{errors.name}</p>}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="version">Version</Label>
                  <Input
                    id="version"
                    placeholder="1.0.0"
                    value={formData.version}
                    onChange={(e) => handleChange('version', e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="menuGroup">Menu Group</Label>
                  <Select value={formData.menuGroup} onValueChange={(value) => handleChange('menuGroup', value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {menuGroupOptions.map(group => (
                        <SelectItem key={group} value={group}>{group}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Brief description of what this module does..."
                  value={formData.description}
                  onChange={(e) => handleChange('description', e.target.value)}
                  rows={3}
                />
              </div>

              {/* URL Configuration */}
              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={formData.customBaseUrl}
                    onCheckedChange={(checked) => {
                      handleChange('customBaseUrl', checked);
                      if (!checked && formData.port) {
                        // Reset to generated URL
                        handleChange('baseUrl', `${formData.protocol}://${formData.host}:${formData.port}`);
                      }
                    }}
                  />
                  <Label>Use custom Base URL</Label>
                  <p className="text-xs text-muted-foreground">
                    Toggle to manually specify full URL instead of host + port
                  </p>
                </div>

                {!formData.customBaseUrl ? (
                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="protocol">Protocol</Label>
                      <Select value={formData.protocol} onValueChange={(value) => handleChange('protocol', value)}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="http">HTTP</SelectItem>
                          <SelectItem value="https">HTTPS</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="host">Host *</Label>
                      <Input
                        id="host"
                        placeholder="localhost"
                        value={formData.host}
                        onChange={(e) => handleChange('host', e.target.value)}
                        className={errors.host ? 'border-red-500' : ''}
                      />
                      {errors.host && <p className="text-sm text-red-500">{errors.host}</p>}
                      <p className="text-xs text-muted-foreground">
                        e.g., localhost, 192.168.1.100, example.com
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="port">Port *</Label>
                      <Input
                        id="port"
                        type="number"
                        placeholder="5001"
                        min="3000"
                        max="65535"
                        value={formData.port}
                        onChange={(e) => handleChange('port', e.target.value)}
                        className={errors.port ? 'border-red-500' : ''}
                      />
                      {errors.port && <p className="text-sm text-red-500">{errors.port}</p>}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Label htmlFor="baseUrl">Custom Base URL *</Label>
                    <Input
                      id="baseUrl"
                      placeholder="https://my-module.company.com"
                      value={formData.baseUrl}
                      onChange={(e) => handleChange('baseUrl', e.target.value)}
                      className={errors.baseUrl ? 'border-red-500' : ''}
                    />
                    {errors.baseUrl && <p className="text-sm text-red-500">{errors.baseUrl}</p>}
                    <p className="text-xs text-muted-foreground">
                      Full URL including protocol (http/https) and domain/port
                    </p>
                  </div>
                )}

                {/* Generated URL Preview */}
                <div className="p-3 bg-muted rounded-md">
                  <Label className="text-xs font-medium text-muted-foreground">Generated Base URL:</Label>
                  <p className="text-sm font-mono mt-1">
                    {formData.baseUrl || `${formData.protocol}://${formData.host}:${formData.port}`}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={formData.status === 'active'}
                    onCheckedChange={(checked) => handleChange('status', checked ? 'active' : 'inactive')}
                  />
                  <Label>Active</Label>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  onClick={testModule}
                  disabled={!formData.port || testing}
                >
                  {testing ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <TestTube className="h-4 w-4 mr-2" />}
                  Test Connection
                </Button>
              </div>

              {/* Test Result */}
              {testResult && (
                <Alert className={testResult.isHealthy ? 'border-green-500' : 'border-red-500'}>
                  {testResult.isHealthy ? (
                    <CheckCircle className="h-4 w-4 text-green-500" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 text-red-500" />
                  )}
                  <AlertDescription>
                    <strong>Connection Test:</strong> {' '}
                    {testResult.isHealthy ? (
                      <span className="text-green-600">
                        Module is accessible (Status: {testResult.status})
                        {testResult.responseTime && ` - Response time: ${testResult.responseTime}ms`}
                      </span>
                    ) : (
                      <span className="text-red-600">
                        {testResult.error || 'Module is not accessible'}
                      </span>
                    )}
                  </AlertDescription>
                </Alert>
              )}
            </TabsContent>

            {/* Routes Tab */}
            <TabsContent value="routes" className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium">Module Routes</h3>
                <Button type="button" variant="outline" size="sm" onClick={addRoute}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Route
                </Button>
              </div>

              <div className="space-y-4">
                {formData.routes.map((route, index) => (
                  <Card key={index} className="p-4">
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div className="space-y-2">
                        <Label>Path *</Label>
                        <Input
                          placeholder="/module-path"
                          value={route.path}
                          onChange={(e) => handleRouteChange(index, 'path', e.target.value)}
                          className={errors[`route_${index}_path`] ? 'border-red-500' : ''}
                        />
                        {errors[`route_${index}_path`] && (
                          <p className="text-sm text-red-500">{errors[`route_${index}_path`]}</p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label>Name *</Label>
                        <Input
                          placeholder="Menu Name"
                          value={route.name}
                          onChange={(e) => handleRouteChange(index, 'name', e.target.value)}
                          className={errors[`route_${index}_name`] ? 'border-red-500' : ''}
                        />
                        {errors[`route_${index}_name`] && (
                          <p className="text-sm text-red-500">{errors[`route_${index}_name`]}</p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Icon</Label>
                        <Select value={route.icon} onValueChange={(value) => handleRouteChange(index, 'icon', value)}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {iconOptions.map(icon => (
                              <SelectItem key={icon} value={icon}>{icon}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label>Description</Label>
                        <Input
                          placeholder="Route description"
                          value={route.description}
                          onChange={(e) => handleRouteChange(index, 'description', e.target.value)}
                        />
                      </div>
                    </div>

                    {formData.routes.length > 1 && (
                      <div className="flex justify-end mt-4">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => removeRoute(index)}
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Remove
                        </Button>
                      </div>
                    )}
                  </Card>
                ))}
              </div>
            </TabsContent>

            {/* Advanced Tab */}
            <TabsContent value="advanced" className="space-y-6">
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Advanced Configuration</h3>
                
                <div className="space-y-2">
                  <Label>Remote Entry URL</Label>
                  <Input
                    placeholder="http://localhost:5001/assets/remoteEntry.js"
                    value={formData.remoteEntry || `${formData.baseUrl}/assets/remoteEntry.js`}
                    onChange={(e) => handleChange('remoteEntry', e.target.value)}
                  />
                  <p className="text-sm text-muted-foreground">
                    URL to the module's remote entry file for Module Federation
                  </p>
                </div>

                <Separator />

                <div className="space-y-2">
                  <Label>Exposed Components (JSON)</Label>
                  <Textarea
                    placeholder={`{
  "./main": "./src/pages/MainPage",
  "./dashboard": "./src/pages/DashboardPage"
}`}
                    value={JSON.stringify(formData.exposedComponents, null, 2)}
                    onChange={(e) => {
                      try {
                        const parsed = JSON.parse(e.target.value);
                        handleChange('exposedComponents', parsed);
                      } catch {
                        // Invalid JSON, keep the text for user to fix
                      }
                    }}
                    rows={8}
                    className="font-mono text-sm"
                  />
                  <p className="text-sm text-muted-foreground">
                    Components that this module exposes for Module Federation
                  </p>
                </div>
              </div>
            </TabsContent>

            {/* Module Discovery Tab */}
            <TabsContent value="discover" className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-medium">Module Discovery</h3>
                  <p className="text-sm text-muted-foreground">
                    Scan for available modules running on local ports
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={discoverModules}
                  disabled={discovering}
                >
                  {discovering ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Search className="h-4 w-4 mr-2" />}
                  Discover Modules
                </Button>
              </div>

              {discoveredModules.length > 0 && (
                <div className="space-y-4">
                  <h4 className="font-medium">Discovered Modules:</h4>
                  {discoveredModules.map((discovered, index) => (
                    <Card key={index} className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h5 className="font-medium">{discovered.name || discovered.id}</h5>
                          <p className="text-sm text-muted-foreground">
                            Port: {discovered.port} • URL: {discovered.baseUrl}
                          </p>
                          {discovered.version && (
                            <Badge variant="secondary">v{discovered.version}</Badge>
                          )}
                        </div>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => applyDiscovered(discovered)}
                        >
                          <Copy className="h-4 w-4 mr-2" />
                          Use This
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
          
          {/* Form Actions - Outside tabs but inside form */}
          <div className="flex justify-between pt-6 border-t">
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
            
            <div className="space-x-2">
              <Button
                type="submit"
                disabled={loading}
                className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-2"
                size="lg"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    {module ? 'Updating...' : 'Registering...'}
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    {module ? 'Update Module' : 'Register Module'}
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Submit Error */}
          {errors.submit && (
            <Alert className="mt-4" variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>{errors.submit}</AlertDescription>
            </Alert>
          )}
        </form>
      </CardContent>
    </Card>
  );
};

export default ModuleRegistrationForm;