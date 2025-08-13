import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle 
} from '@/components/ui/dialog';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import {
  Plus,
  Search,
  MoreVertical,
  Edit,
  Trash2,
  Power,
  PowerOff,
  TestTube,
  RefreshCw,
  AlertTriangle,
  CheckCircle,
  Clock,
  Filter
} from 'lucide-react';
import { moduleConfigManager } from '@/core/module-config';
import { platformSDK } from '@shared/sdk';
import ModuleRegistrationForm from './ModuleRegistrationForm';

const ModuleManagementDashboard = () => {
  const [modules, setModules] = useState([]);
  const [filteredModules, setFilteredModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedModule, setSelectedModule] = useState(null);
  const [showRegistrationForm, setShowRegistrationForm] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');

  // Load modules
  const loadModules = async () => {
    setLoading(true);
    try {
      const allModules = moduleConfigManager.getAllModulesWithHealth();
      setModules(allModules);
      setFilteredModules(allModules);
    } catch (error) {
      platformSDK.logger.error('Failed to load modules', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadModules();
    
    // Listen untuk module config updates
    const handleModuleUpdate = () => {
      loadModules();
    };

    platformSDK.events.on('module-config:registered', handleModuleUpdate);
    platformSDK.events.on('module-config:unregistered', handleModuleUpdate);
    platformSDK.events.on('module-config:updated', handleModuleUpdate);

    return () => {
      platformSDK.events.off('module-config:registered', handleModuleUpdate);
      platformSDK.events.off('module-config:unregistered', handleModuleUpdate);
      platformSDK.events.off('module-config:updated', handleModuleUpdate);
    };
  }, []);

  // Filter modules berdasarkan search dan status
  useEffect(() => {
    let filtered = modules;

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(module =>
        module.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        module.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        module.menuGroup.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by status
    if (statusFilter !== 'all') {
      filtered = filtered.filter(module => module.status === statusFilter);
    }

    setFilteredModules(filtered);
  }, [modules, searchTerm, statusFilter]);

  // Toggle module status
  const toggleModuleStatus = async (moduleId, currentStatus) => {
    try {
      const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
      await moduleConfigManager.updateModuleStatus(moduleId, newStatus);
      loadModules();
    } catch (error) {
      platformSDK.logger.error('Failed to toggle module status', error);
    }
  };

  // Delete module
  const deleteModule = async (moduleId) => {
    try {
      await moduleConfigManager.unregisterModule(moduleId);
      setDeleteConfirm(null);
      loadModules();
    } catch (error) {
      platformSDK.logger.error('Failed to delete module', error);
    }
  };

  // Test module connection
  const testModule = async (module) => {
    try {
      const result = await moduleConfigManager.performHealthCheck(module);
      // Update module health status
      module.lastHealthCheck = result;
      setModules(prev => 
        prev.map(m => m.id === module.id ? { ...m, lastHealthCheck: result } : m)
      );
    } catch (error) {
      platformSDK.logger.error('Failed to test module', error);
    }
  };

  const getHealthBadge = (healthStatus) => {
    if (!healthStatus) {
      return <Badge variant="secondary">Unknown</Badge>;
    }

    if (healthStatus.isHealthy) {
      return <Badge variant="default" className="bg-green-500">Healthy</Badge>;
    } else {
      return <Badge variant="destructive">Unhealthy</Badge>;
    }
  };

  const getStatusBadge = (status) => {
    const variants = {
      active: 'default',
      inactive: 'secondary',
      error: 'destructive'
    };

    return <Badge variant={variants[status] || 'secondary'}>{status}</Badge>;
  };

  const formatLastCheck = (healthStatus) => {
    if (!healthStatus?.checkedAt) return 'Never';
    
    const date = new Date(healthStatus.checkedAt);
    const now = new Date();
    const diffMinutes = Math.floor((now - date) / 1000 / 60);
    
    if (diffMinutes < 1) return 'Just now';
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    if (diffMinutes < 1440) return `${Math.floor(diffMinutes / 60)}h ago`;
    return `${Math.floor(diffMinutes / 1440)}d ago`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p>Loading modules...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold">Module Management</h2>
          <p className="text-muted-foreground">
            Manage microfrontend modules in your ERP system
          </p>
        </div>
        <Button 
          onClick={() => setShowRegistrationForm(true)}
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Module
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="text-2xl font-bold">{modules.length}</div>
            <p className="text-sm text-muted-foreground">Total Modules</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-2xl font-bold text-green-600">
              {modules.filter(m => m.status === 'active').length}
            </div>
            <p className="text-sm text-muted-foreground">Active Modules</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-2xl font-bold text-blue-600">
              {modules.filter(m => m.healthStatus?.isHealthy).length}
            </div>
            <p className="text-sm text-muted-foreground">Healthy Modules</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-2xl font-bold text-orange-600">
              {modules.filter(m => m.isDynamic).length}
            </div>
            <p className="text-sm text-muted-foreground">Dynamic Modules</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex items-center space-x-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search modules..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">
              <Filter className="h-4 w-4 mr-2" />
              Status: {statusFilter}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={() => setStatusFilter('all')}>
              All Statuses
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setStatusFilter('active')}>
              Active Only
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setStatusFilter('inactive')}>
              Inactive Only
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Button variant="outline" onClick={loadModules}>
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Modules Table */}
      <Card>
        <CardHeader>
          <CardTitle>Registered Modules</CardTitle>
          <CardDescription>
            All modules currently registered in the system
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredModules.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No modules found</p>
              {searchTerm || statusFilter !== 'all' ? (
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setSearchTerm('');
                    setStatusFilter('all');
                  }}
                  className="mt-2"
                >
                  Clear Filters
                </Button>
              ) : null}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Module</TableHead>
                  <TableHead>Port</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Health</TableHead>
                  <TableHead>Last Check</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredModules.map((module) => (
                  <TableRow key={module.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{module.name}</div>
                        <div className="text-sm text-muted-foreground">
                          {module.id} • {module.menuGroup}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{module.port}</TableCell>
                    <TableCell>{getStatusBadge(module.status)}</TableCell>
                    <TableCell>{getHealthBadge(module.healthStatus)}</TableCell>
                    <TableCell>
                      <div className="flex items-center text-sm text-muted-foreground">
                        <Clock className="h-3 w-3 mr-1" />
                        {formatLastCheck(module.healthStatus)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={module.isDynamic ? 'default' : 'outline'}>
                        {module.isDynamic ? 'Dynamic' : 'Static'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => {
                              setSelectedModule(module);
                              setShowRegistrationForm(true);
                            }}
                          >
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => testModule(module)}>
                            <TestTube className="h-4 w-4 mr-2" />
                            Test Connection
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => toggleModuleStatus(module.id, module.status)}
                          >
                            {module.status === 'active' ? (
                              <>
                                <PowerOff className="h-4 w-4 mr-2" />
                                Deactivate
                              </>
                            ) : (
                              <>
                                <Power className="h-4 w-4 mr-2" />
                                Activate
                              </>
                            )}
                          </DropdownMenuItem>
                          {module.isDynamic && (
                            <DropdownMenuItem
                              onClick={() => setDeleteConfirm(module)}
                              className="text-red-600"
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Delete
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Module Registration Dialog */}
      <Dialog open={showRegistrationForm} onOpenChange={setShowRegistrationForm}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
          <ModuleRegistrationForm
            module={selectedModule}
            onSuccess={() => {
              setShowRegistrationForm(false);
              setSelectedModule(null);
              loadModules();
            }}
            onCancel={() => {
              setShowRegistrationForm(false);
              setSelectedModule(null);
            }}
          />
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteConfirm} onOpenChange={(open) => !open && setDeleteConfirm(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Module</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete the module "{deleteConfirm?.name}"? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => setDeleteConfirm(null)}>
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              onClick={() => deleteModule(deleteConfirm.id)}
            >
              Delete Module
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ModuleManagementDashboard;