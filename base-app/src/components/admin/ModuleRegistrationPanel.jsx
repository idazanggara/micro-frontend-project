import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useToast } from '@/components/ui/toast';
import { 
  Plus, 
  Settings, 
  Trash2, 
  Play, 
  Pause, 
  RefreshCw, 
  Eye,
  CheckCircle,
  AlertCircle,
  Clock,
  Download,
  Upload
} from 'lucide-react';
import { moduleRegistry } from '../../core/module-registry/index.js';
import { platformSDK } from '../../shared/sdk/index.js';

const ModuleRegistrationPanel = () => {
  const [modules, setModules] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const { addToast } = useToast();
  const [selectedModule, setSelectedModule] = useState(null);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [healthStatus, setHealthStatus] = useState(null);

  // Form state for new module
  const [newModule, setNewModule] = useState({
    id: '',
    name: '',
    version: '1.0.0',
    remoteEntry: '',
    routes: '',
    permissions: '',
    dependencies: '',
    status: 'active',
    description: ''
  });

  useEffect(() => {
    loadModules();
    loadHealthStatus();
    
    // Listen for module events
    const unsubscribe = platformSDK.events.on('module:registered', loadModules);
    const unsubscribe2 = platformSDK.events.on('module:unregistered', loadModules);
    const unsubscribe3 = platformSDK.events.on('module:status-changed', loadModules);

    return () => {
      unsubscribe();
      unsubscribe2();
      unsubscribe3();
    };
  }, []);

  const loadModules = async () => {
    try {
      const moduleList = moduleRegistry.getModules();
      setModules(moduleList);
    } catch (error) {
      addToast({ title: 'Error', description: 'Failed to load modules' });
      console.error('Error loading modules:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadHealthStatus = async () => {
    try {
      const health = await moduleRegistry.healthCheck();
      setHealthStatus(health);
    } catch (error) {
      console.error('Error loading health status:', error);
    }
  };

  const handleAddModule = async () => {
    try {
      const moduleConfig = {
        ...newModule,
        routes: newModule.routes ? newModule.routes.split(',').map(r => r.trim()) : [],
        permissions: newModule.permissions ? newModule.permissions.split(',').map(p => p.trim()) : [],
        dependencies: newModule.dependencies ? newModule.dependencies.split(',').map(d => d.trim()) : []
      };

      await moduleRegistry.registerModule(moduleConfig);
      
      addToast({ title: 'Success', description: `Module ${newModule.name} registered successfully` });
      setShowAddDialog(false);
      setNewModule({
        id: '',
        name: '',
        version: '1.0.0',
        remoteEntry: '',
        routes: '',
        permissions: '',
        dependencies: '',
        status: 'active',
        description: ''
      });
      
      await loadModules();
      await loadHealthStatus();
    } catch (error) {
      addToast({ title: 'Error', description: `Failed to register module: ${error.message}` });
    }
  };

  const handleStatusChange = async (moduleId, newStatus) => {
    try {
      await moduleRegistry.updateModuleStatus(moduleId, newStatus);
      addToast({ title: 'Success', description: `Module status updated to ${newStatus}` });
      await loadModules();
      await loadHealthStatus();
    } catch (error) {
      addToast({ title: 'Error', description: `Failed to update module status: ${error.message}` });
    }
  };

  const handleDeleteModule = async (moduleId) => {
    try {
      await moduleRegistry.unregisterModule(moduleId);
      addToast({ title: 'Success', description: 'Module unregistered successfully' });
      await loadModules();
      await loadHealthStatus();
    } catch (error) {
      addToast({ title: 'Error', description: `Failed to unregister module: ${error.message}` });
    }
  };

  const handleLoadModule = async (moduleId) => {
    try {
      await moduleRegistry.loadModule(moduleId);
      addToast({ title: 'Success', description: 'Module loaded successfully' });
      await loadModules();
    } catch (error) {
      addToast({ title: 'Error', description: `Failed to load module: ${error.message}` });
    }
  };

  const getStatusBadge = (module) => {
    const statusConfig = {
      active: { color: 'bg-green-500', text: 'Active' },
      inactive: { color: 'bg-gray-500', text: 'Inactive' },
      canary: { color: 'bg-yellow-500', text: 'Canary' },
      error: { color: 'bg-red-500', text: 'Error' }
    };

    const config = statusConfig[module.status] || statusConfig.inactive;
    
    return (
      <Badge className={`${config.color} text-white`}>
        {config.text}
        {module.loadedAt && <CheckCircle className="ml-1 h-3 w-3" />}
      </Badge>
    );
  };

  const exportModulesConfig = () => {
    const config = {
      modules: modules.map(m => ({
        id: m.id,
        name: m.name,
        version: m.version,
        remoteEntry: m.remoteEntry,
        routes: m.routes,
        permissions: m.permissions,
        dependencies: m.dependencies,
        status: m.status
      })),
      exportedAt: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `erp-modules-config-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-48">
        <RefreshCw className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Module Registry</h1>
            <p className="text-muted-foreground mt-1">
              Manage your ERP modules dynamically without shell redeploy
            </p>
          </div>
          
          <div className="flex gap-2">
            <Button variant="outline" onClick={exportModulesConfig}>
              <Download className="h-4 w-4 mr-2" />
              Export Config
            </Button>
            
            <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Module
                </Button>
              </DialogTrigger>
              
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Register New Module</DialogTitle>
                </DialogHeader>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="moduleId">Module ID</Label>
                    <Input
                      id="moduleId"
                      placeholder="e.g., inventory-module"
                      value={newModule.id}
                      onChange={(e) => setNewModule(prev => ({ ...prev, id: e.target.value }))}
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="moduleName">Module Name</Label>
                    <Input
                      id="moduleName"
                      placeholder="e.g., Inventory Management"
                      value={newModule.name}
                      onChange={(e) => setNewModule(prev => ({ ...prev, name: e.target.value }))}
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="moduleVersion">Version</Label>
                    <Input
                      id="moduleVersion"
                      placeholder="1.0.0"
                      value={newModule.version}
                      onChange={(e) => setNewModule(prev => ({ ...prev, version: e.target.value }))}
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="moduleStatus">Status</Label>
                    <Select 
                      value={newModule.status} 
                      onValueChange={(value) => setNewModule(prev => ({ ...prev, status: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="inactive">Inactive</SelectItem>
                        <SelectItem value="canary">Canary</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="col-span-2">
                    <Label htmlFor="remoteEntry">Remote Entry URL</Label>
                    <Input
                      id="remoteEntry"
                      placeholder="http://localhost:5004/assets/remoteEntry.js"
                      value={newModule.remoteEntry}
                      onChange={(e) => setNewModule(prev => ({ ...prev, remoteEntry: e.target.value }))}
                    />
                  </div>
                  
                  <div className="col-span-2">
                    <Label htmlFor="routes">Routes (comma separated)</Label>
                    <Input
                      id="routes"
                      placeholder="/inventory, /inventory/products, /inventory/stock"
                      value={newModule.routes}
                      onChange={(e) => setNewModule(prev => ({ ...prev, routes: e.target.value }))}
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="permissions">Permissions (comma separated)</Label>
                    <Input
                      id="permissions"
                      placeholder="inventory.read, inventory.write"
                      value={newModule.permissions}
                      onChange={(e) => setNewModule(prev => ({ ...prev, permissions: e.target.value }))}
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="dependencies">Dependencies (comma separated)</Label>
                    <Input
                      id="dependencies"
                      placeholder="base-module, auth-module"
                      value={newModule.dependencies}
                      onChange={(e) => setNewModule(prev => ({ ...prev, dependencies: e.target.value }))}
                    />
                  </div>
                  
                  <div className="col-span-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      placeholder="Module description..."
                      value={newModule.description}
                      onChange={(e) => setNewModule(prev => ({ ...prev, description: e.target.value }))}
                    />
                  </div>
                </div>
                
                <div className="flex justify-end gap-2 mt-6">
                  <Button variant="outline" onClick={() => setShowAddDialog(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleAddModule}>
                    Register Module
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Health Status Dashboard */}
        {healthStatus && (
          <div className="grid grid-cols-4 gap-4 mt-6">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="text-2xl font-bold">{healthStatus.totalModules}</div>
                  <Settings className="h-5 w-5 text-muted-foreground" />
                </div>
                <p className="text-sm text-muted-foreground">Total Modules</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="text-2xl font-bold text-green-600">{healthStatus.activeModules}</div>
                  <CheckCircle className="h-5 w-5 text-green-600" />
                </div>
                <p className="text-sm text-muted-foreground">Active Modules</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="text-2xl font-bold text-blue-600">{healthStatus.loadedModules}</div>
                  <Play className="h-5 w-5 text-blue-600" />
                </div>
                <p className="text-sm text-muted-foreground">Loaded Modules</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="text-2xl font-bold text-red-600">{healthStatus.errorModules}</div>
                  <AlertCircle className="h-5 w-5 text-red-600" />
                </div>
                <p className="text-sm text-muted-foreground">Modules with Errors</p>
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      {/* Module List */}
      <div className="grid gap-4">
        {modules.map((module) => (
          <Card key={module.id} className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-lg font-semibold">{module.name}</h3>
                  {getStatusBadge(module)}
                  {module.loadedAt && (
                    <Badge variant="outline" className="text-green-600">
                      Loaded
                    </Badge>
                  )}
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">ID</p>
                    <p className="font-mono">{module.id}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Version</p>
                    <p>{module.version}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Routes</p>
                    <p>{module.routes?.length || 0} routes</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Load Count</p>
                    <p>{module.metadata?.loadCount || 0}</p>
                  </div>
                </div>
                
                {module.routes && module.routes.length > 0 && (
                  <div className="mt-2">
                    <p className="text-sm text-muted-foreground mb-1">Routes:</p>
                    <div className="flex flex-wrap gap-1">
                      {module.routes.map((route) => (
                        <Badge key={route} variant="secondary" className="text-xs">
                          {route}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              
              <div className="flex items-center gap-2 ml-4">
                {module.status === 'active' && !module.loadedAt && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleLoadModule(module.id)}
                  >
                    <Play className="h-4 w-4 mr-1" />
                    Load
                  </Button>
                )}
                
                <Select
                  value={module.status}
                  onValueChange={(value) => handleStatusChange(module.id, value)}
                >
                  <SelectTrigger className="w-24">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                    <SelectItem value="canary">Canary</SelectItem>
                  </SelectContent>
                </Select>
                
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button size="sm" variant="destructive">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Unregister Module</AlertDialogTitle>
                      <AlertDialogDescription>
                        Are you sure you want to unregister "{module.name}"? This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => handleDeleteModule(module.id)}
                        className="bg-red-600 hover:bg-red-700"
                      >
                        Unregister
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          </Card>
        ))}
        
        {modules.length === 0 && (
          <Card className="p-12 text-center">
            <Settings className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-semibold mb-2">No modules registered</h3>
            <p className="text-muted-foreground mb-4">
              Start by registering your first ERP module
            </p>
            <Button onClick={() => setShowAddDialog(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Add Your First Module
            </Button>
          </Card>
        )}
      </div>
    </div>
  );
};

export default ModuleRegistrationPanel;